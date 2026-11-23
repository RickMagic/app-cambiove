import type { ExchangeRate, RateKey, RatesSnapshot } from '../types/currency';
import { fetchUsdtRate } from './criptoYaApi';
import { fetchDolarApiRates } from './dolarApi';
import { loadCachedRates, saveCachedRates } from './ratesCache';

const ALL_KEYS: readonly RateKey[] = ['bcv', 'usdt', 'paralelo', 'euro'];

export async function fetchAllRates(
  signal?: AbortSignal,
): Promise<RatesSnapshot> {
  const cached = loadCachedRates();
  const [dolarResult, usdtResult] = await Promise.allSettled([
    fetchDolarApiRates(signal),
    fetchUsdtRate(signal),
  ]);

  const freshRates: Partial<Record<RateKey, ExchangeRate>> = {};
  const errors: Partial<Record<RateKey, string>> = {};

  if (dolarResult.status === 'fulfilled') {
    Object.assign(freshRates, dolarResult.value.rates);
    Object.assign(errors, dolarResult.value.errors);
  } else {
    const msg =
      dolarResult.reason instanceof Error
        ? dolarResult.reason.message
        : 'Error al consultar DolarApi';
    errors.bcv = msg;
    errors.paralelo = msg;
    errors.euro = msg;
  }

  if (usdtResult.status === 'fulfilled') {
    freshRates.usdt = usdtResult.value;
  } else {
    errors.usdt =
      usdtResult.reason instanceof Error
        ? usdtResult.reason.message
        : 'Error al consultar USDT P2P';
  }

  const freshCount = Object.keys(freshRates).length;

  // Si todo falló, conservar el caché previo si existe
  if (freshCount === 0 && cached) {
    return {
      rates: cached.rates,
      fetchedAt: cached.fetchedAt,
      fromCache: true,
      errors,
    };
  }

  // Combinar tasas frescas con caché individual por si falló solo una fuente
  const mergedRates: Partial<Record<RateKey, ExchangeRate>> = {};
  for (const key of ALL_KEYS) {
    if (freshRates[key]) {
      mergedRates[key] = { ...freshRates[key], stale: false };
    } else if (cached?.rates[key]) {
      mergedRates[key] = { ...cached.rates[key], stale: true };
    }
  }

  const snapshot: RatesSnapshot = {
    rates: mergedRates,
    fetchedAt: new Date().toISOString(),
    fromCache: freshCount === 0,
    errors,
  };

  if (freshCount > 0) {
    saveCachedRates(snapshot);
  }

  return snapshot;
}
