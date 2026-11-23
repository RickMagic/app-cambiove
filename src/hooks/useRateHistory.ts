import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchRateHistory,
  isHistoryCacheFresh,
  loadCachedHistory,
} from '../services';
import type { RateHistorySnapshot } from '../services';

export function useRateHistory() {
  const [history, setHistory] = useState<RateHistorySnapshot | null>(() =>
    loadCachedHistory(),
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    () => loadCachedHistory() === null,
  );

  const reqIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const refreshHistory = useCallback(async (force: boolean = false) => {
    const cached = loadCachedHistory();
    if (!force && isHistoryCacheFresh(cached)) {
      setHistory(cached);
      setIsLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++reqIdRef.current;

    try {
      const next = await fetchRateHistory(controller.signal);
      if (controller.signal.aborted || reqIdRef.current !== reqId) return;
      if (
        next.oficial.length > 0 ||
        next.usdt.length > 0 ||
        next.paralelo.length > 0
      ) {
        setHistory(next);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    } finally {
      if (reqIdRef.current === reqId) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refreshHistory(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [refreshHistory]);

  return {
    history,
    isLoading,
    refreshHistory,
  };
}
