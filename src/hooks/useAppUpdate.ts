import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchLatestGitHubRelease,
  isNewerVersion,
  isUpdateCacheFresh,
  loadCachedUpdateCheck,
  loadDismissedUpdateVersion,
  saveDismissedUpdateVersion,
} from '../services/updateService';
import type { AppUpdateInfo } from '../services/updateService';

export type UpdateCheckStatus =
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'available'
  | 'error';

export interface UseAppUpdateResult {
  availableUpdate: AppUpdateInfo | null;
  showBanner: boolean;
  status: UpdateCheckStatus;
  checkForUpdates: (force?: boolean) => Promise<AppUpdateInfo | null>;
  dismissBanner: () => void;
  openDownload: () => void;
}

export function useAppUpdate(): UseAppUpdateResult {
  const [availableUpdate, setAvailableUpdate] = useState<AppUpdateInfo | null>(
    () => {
      const cached = loadCachedUpdateCheck();
      if (cached?.latest && isNewerVersion(cached.latest.version)) {
        return cached.latest;
      }
      return null;
    },
  );
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(() =>
    loadDismissedUpdateVersion(),
  );
  const [status, setStatus] = useState<UpdateCheckStatus>(() => {
    const cached = loadCachedUpdateCheck();
    if (cached?.latest && isNewerVersion(cached.latest.version)) {
      return 'available';
    }
    return 'idle';
  });

  const reqIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const checkForUpdates = useCallback(
    async (force: boolean = false): Promise<AppUpdateInfo | null> => {
      const cached = loadCachedUpdateCheck();
      if (!force && isUpdateCacheFresh(cached)) {
        if (cached?.latest && isNewerVersion(cached.latest.version)) {
          setAvailableUpdate(cached.latest);
          setStatus('available');
          return cached.latest;
        }
        setAvailableUpdate(null);
        setStatus('up-to-date');
        return null;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const reqId = ++reqIdRef.current;

      setStatus('checking');

      try {
        const latest = await fetchLatestGitHubRelease(controller.signal);
        if (controller.signal.aborted || reqIdRef.current !== reqId) return null;

        if (latest && isNewerVersion(latest.version)) {
          setAvailableUpdate(latest);
          setStatus('available');
          return latest;
        }
        setAvailableUpdate(null);
        setStatus('up-to-date');
        return null;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return null;
        }
        if (reqIdRef.current === reqId) {
          setStatus(availableUpdate ? 'available' : 'error');
        }
        return availableUpdate;
      }
    },
    [availableUpdate],
  );

  // Verificación silenciosa en segundo plano tras montar (respeta caché de 4 h)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void checkForUpdates(false);
    }, 1500);
    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [checkForUpdates]);

  const dismissBanner = useCallback(() => {
    if (!availableUpdate) return;
    saveDismissedUpdateVersion(availableUpdate.version);
    setDismissedVersion(availableUpdate.version);
  }, [availableUpdate]);

  const openDownload = useCallback(() => {
    if (!availableUpdate) return;
    window.open(availableUpdate.downloadUrl, '_blank', 'noopener,noreferrer');
  }, [availableUpdate]);

  const showBanner =
    availableUpdate !== null && dismissedVersion !== availableUpdate.version;

  return {
    availableUpdate,
    showBanner,
    status,
    checkForUpdates,
    dismissBanner,
    openDownload,
  };
}
