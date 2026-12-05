import { useCallback, useEffect, useRef, useState } from 'react';
import {
  consumePendingNotificationAction,
  getNotificationStatus,
  isNativeNotificationsSupported,
  listenNotificationActions,
  loadLocalNotificationPrefs,
  openAndroidNotificationSettings,
  requestNotificationPermission,
  sendTestNotification,
  syncNotificationPreferences,
} from '../services/notificationsService';
import type {
  NotificationPreferences,
  NotificationStatus,
  NotificationTapAction,
} from '../services/notificationsService';

export interface UseNotificationsOptions {
  bcvUsd?: number;
  bcvEur?: number;
  onNotificationTap?: (action: NotificationTapAction) => void;
}

export interface UseNotificationsResult {
  status: NotificationStatus;
  setEnabled: (next: boolean) => Promise<boolean>;
  setMuted: (next: boolean) => Promise<void>;
  setNotifyBcv: (next: boolean) => Promise<void>;
  setNotifyUpdates: (next: boolean) => Promise<void>;
  sendTest: () => Promise<boolean>;
  openSystemSettings: () => Promise<void>;
}

export function useNotifications({
  bcvUsd,
  bcvEur,
  onNotificationTap,
}: UseNotificationsOptions): UseNotificationsResult {
  const [status, setStatus] = useState<NotificationStatus>(() => ({
    ...loadLocalNotificationPrefs(),
    supported: isNativeNotificationsSupported(),
    permission: isNativeNotificationsSupported() ? 'prompt' : 'unsupported',
  }));

  const onTapRef = useRef(onNotificationTap);
  onTapRef.current = onNotificationTap;

  const ratesRef = useRef<{ bcvUsd?: number; bcvEur?: number }>({
    bcvUsd,
    bcvEur,
  });
  ratesRef.current = { bcvUsd, bcvEur };

  const refreshStatus = useCallback(async () => {
    const next = await getNotificationStatus();
    setStatus(next);
  }, []);

  // Cargar estado nativo inicial y refrescar cuando el usuario vuelve de Ajustes de Android
  useEffect(() => {
    void refreshStatus();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshStatus();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshStatus]);

  // Escuchar taps en notificaciones (app fría o en segundo plano)
  useEffect(() => {
    let cleanup: (() => void) | null = null;
    let active = true;

    void (async () => {
      const pending = await consumePendingNotificationAction();
      if (active && pending) {
        onTapRef.current?.(pending);
      }
      const unsub = await listenNotificationActions((action) => {
        if (active) {
          onTapRef.current?.(action);
        }
      });
      if (active) {
        cleanup = unsub;
      } else {
        unsub?.();
      }
    })();

    return () => {
      active = false;
      cleanup?.();
    };
  }, []);

  // Sincronizar silenciosamente las tasas actuales vistas en pantalla como línea base del worker
  useEffect(() => {
    if (!status.supported) return;
    if (!bcvUsd && !bcvEur) return;

    void syncNotificationPreferences(
      {
        enabled: status.enabled,
        muted: status.muted,
        notifyBcv: status.notifyBcv,
        notifyUpdates: status.notifyUpdates,
      },
      { bcvUsd, bcvEur },
    );
  }, [
    bcvUsd,
    bcvEur,
    status.supported,
    status.enabled,
    status.muted,
    status.notifyBcv,
    status.notifyUpdates,
  ]);

  const applyPrefs = useCallback(async (nextPrefs: NotificationPreferences) => {
    setStatus((prev) => ({ ...prev, ...nextPrefs }));
    const synced = await syncNotificationPreferences(
      nextPrefs,
      ratesRef.current,
    );
    setStatus(synced);
    return synced;
  }, []);

  const setEnabled = useCallback(
    async (next: boolean): Promise<boolean> => {
      if (next && status.supported && status.permission !== 'granted') {
        const perm = await requestNotificationPermission();
        if (perm !== 'granted') {
          setStatus((prev) => ({
            ...prev,
            enabled: false,
            permission: perm,
          }));
          return false;
        }
      }

      const nextPrefs: NotificationPreferences = {
        enabled: next,
        muted: status.muted,
        notifyBcv: status.notifyBcv,
        notifyUpdates: status.notifyUpdates,
      };
      const synced = await applyPrefs(nextPrefs);
      return synced.enabled;
    },
    [
      applyPrefs,
      status.muted,
      status.notifyBcv,
      status.notifyUpdates,
      status.permission,
      status.supported,
    ],
  );

  const setMuted = useCallback(
    async (next: boolean): Promise<void> => {
      await applyPrefs({
        enabled: status.enabled,
        muted: next,
        notifyBcv: status.notifyBcv,
        notifyUpdates: status.notifyUpdates,
      });
    },
    [applyPrefs, status.enabled, status.notifyBcv, status.notifyUpdates],
  );

  const setNotifyBcv = useCallback(
    async (next: boolean): Promise<void> => {
      await applyPrefs({
        enabled: status.enabled,
        muted: status.muted,
        notifyBcv: next,
        notifyUpdates: status.notifyUpdates,
      });
    },
    [applyPrefs, status.enabled, status.muted, status.notifyUpdates],
  );

  const setNotifyUpdates = useCallback(
    async (next: boolean): Promise<void> => {
      await applyPrefs({
        enabled: status.enabled,
        muted: status.muted,
        notifyBcv: status.notifyBcv,
        notifyUpdates: next,
      });
    },
    [applyPrefs, status.enabled, status.muted, status.notifyBcv],
  );

  const sendTest = useCallback(async (): Promise<boolean> => {
    if (!status.supported) return false;
    if (status.permission !== 'granted') {
      const perm = await requestNotificationPermission();
      if (perm !== 'granted') {
        setStatus((prev) => ({ ...prev, permission: perm }));
        return false;
      }
    }
    return sendTestNotification(status.muted);
  }, [status.muted, status.permission, status.supported]);

  const openSystemSettings = useCallback(async (): Promise<void> => {
    await openAndroidNotificationSettings();
  }, []);

  return {
    status,
    setEnabled,
    setMuted,
    setNotifyBcv,
    setNotifyUpdates,
    sendTest,
    openSystemSettings,
  };
}
