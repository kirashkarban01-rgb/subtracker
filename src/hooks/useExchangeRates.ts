import { useEffect, useState } from 'react';
import { fetchExchangeRates, type ExchangeRates } from '../utils/exchangeRates';

const refreshInterval = 60 * 60 * 1000;

interface Cache {
  snapshot: ExchangeRates;
  loadedAt: number;
}

export interface ExchangeRateState {
  snapshot: ExchangeRates | null;
  failed: boolean;
}

let cache: Cache | null = null;

export function useExchangeRates(needed: boolean): ExchangeRateState {
  const [state, setState] = useState<ExchangeRateState>(() => ({
    snapshot: cache?.snapshot ?? null,
    failed: false,
  }));

  useEffect(() => {
    if (!needed) return;
    let active = true;
    let controller: AbortController | null = null;

    const refresh = async () => {
      if (document.hidden || controller) return;
      if (cache && Date.now() - cache.loadedAt < refreshInterval) {
        setState({ snapshot: cache.snapshot, failed: false });
        return;
      }

      controller = new AbortController();
      const request = controller;
      const timeout = window.setTimeout(() => request.abort(), 8000);
      try {
        const snapshot = await fetchExchangeRates(request.signal);
        if (!active) return;
        cache = { snapshot, loadedAt: Date.now() };
        setState({ snapshot, failed: false });
      } catch {
        if (active) setState({ snapshot: cache?.snapshot ?? null, failed: true });
      } finally {
        window.clearTimeout(timeout);
        controller = null;
      }
    };

    void refresh();
    const timer = window.setInterval(refresh, refreshInterval);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [needed]);

  return state;
}
