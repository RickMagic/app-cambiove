import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchAllRates, loadCachedRates } from '../services';
import type { RatesSnapshot } from '../types/currency';
import type { StatusTone } from '../components';
import { formatRelativeTime } from '../utils/format';

const AUTO_REFRESH_STALE_MS = 2 * 60 * 1000; // 2 minutos al volver a primer plano

export interface UseRatesResult {
  snapshot: RatesSnapshot | null;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  isOnline: boolean;
  hasAnyRate: boolean;
  hasPartialError: boolean;
  statusTone: StatusTone;
  statusLabel: string;
  relativeUpdatedLabel: string;
  refresh: () => Promise<void>;
}

export function useRates(): UseRatesResult {
  const [snapshot, setSnapshot] = useState<RatesSnapshot | null>(() =>
    loadCachedRates(),
  );
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(
    () => loadCachedRates() === null,
  );
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const requestIdRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchedMsRef = useRef<number>(
    snapshot?.fetchedAt ? Date.parse(snapshot.fetchedAt) || 0 : 0,
  );

  const refresh = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const reqId = ++requestIdRef.current;
    setIsRefreshing(true);

    try {
      const next = await fetchAllRates(controller.signal);
      if (controller.signal.aborted || requestIdRef.current !== reqId) return;

      setSnapshot(next);
      lastFetchedMsRef.current = Date.parse(next.fetchedAt) || Date.now();
      setNowTick(Date.now());
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    } finally {
      if (requestIdRef.current === reqId) {
        setIsRefreshing(false);
        setIsInitialLoading(false);
      }
    }
  }, []);

  // Carga inicial en vivo (respaldada al instante por caché si ya existe)
  useEffect(() => {
    void refresh();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [refresh]);

  // Refrescar etiqueta relativa cada 30s sin disparar peticiones de red
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowTick(Date.now());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  // Revalidar al reconectar o volver a la app si los datos tienen > 2 min
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void refresh();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      setNowTick(Date.now());
      if (Date.now() - lastFetchedMsRef.current > AUTO_REFRESH_STALE_MS) {
        void refresh();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refresh]);

  const hasAnyRate = useMemo(() => {
    if (!snapshot) return false;
    return Object.keys(snapshot.rates).length > 0;
  }, [snapshot]);

  const hasPartialError = useMemo(() => {
    if (!snapshot) return false;
    return Object.keys(snapshot.errors).length > 0;
  }, [snapshot]);

  const relativeUpdatedLabel = useMemo(
    () => formatRelativeTime(snapshot?.fetchedAt, nowTick),
    [snapshot?.fetchedAt, nowTick],
  );

  const { statusTone, statusLabel } = useMemo<{
    statusTone: StatusTone;
    statusLabel: string;
  }>(() => {
    if (isInitialLoading && !hasAnyRate) {
      return { statusTone: 'preview', statusLabel: 'Actualizando…' };
    }
    if (!hasAnyRate) {
      return { statusTone: 'error', statusLabel: 'Sin conexión' };
    }
    if (!isOnline || snapshot?.fromCache) {
      return {
        statusTone: 'cache',
        statusLabel: `Caché · ${relativeUpdatedLabel}`,
      };
    }
    if (hasPartialError) {
      return {
        statusTone: 'cache',
        statusLabel: `Parcial · ${relativeUpdatedLabel}`,
      };
    }
    return {
      statusTone: 'live',
      statusLabel: `En vivo · ${relativeUpdatedLabel}`,
    };
  }, [
    hasAnyRate,
    hasPartialError,
    isInitialLoading,
    isOnline,
    relativeUpdatedLabel,
    snapshot?.fromCache,
  ]);

  return {
    snapshot,
    isInitialLoading,
    isRefreshing,
    isOnline,
    hasAnyRate,
    hasPartialError,
    statusTone,
    statusLabel,
    relativeUpdatedLabel,
    refresh,
  };
}
