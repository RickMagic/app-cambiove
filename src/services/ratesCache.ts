import type { ExchangeRate, RateKey, RatesSnapshot } from '../types/currency';

const CACHE_STORAGE_KEY = 'cuantove.rates.v1';
const VALID_KEYS: readonly RateKey[] = ['bcv', 'paralelo', 'usdt', 'euro'];

function isValidExchangeRate(value: unknown): value is ExchangeRate {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ExchangeRate>;
  return (
    typeof candidate.key === 'string' &&
    VALID_KEYS.includes(candidate.key as RateKey) &&
    typeof candidate.vesPerUnit === 'number' &&
    Number.isFinite(candidate.vesPerUnit) &&
    candidate.vesPerUnit > 0 &&
    typeof candidate.updatedAt === 'string'
  );
}

export function loadCachedRates(): RatesSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<RatesSnapshot>;
    if (!parsed || typeof parsed !== 'object' || !parsed.rates) return null;

    const cleanRates: Partial<Record<RateKey, ExchangeRate>> = {};
    let count = 0;

    for (const key of VALID_KEYS) {
      const rate = parsed.rates[key];
      if (isValidExchangeRate(rate)) {
        cleanRates[key] = { ...rate, stale: true };
        count += 1;
      }
    }

    if (count === 0) return null;

    return {
      rates: cleanRates,
      fetchedAt:
        typeof parsed.fetchedAt === 'string'
          ? parsed.fetchedAt
          : new Date().toISOString(),
      fromCache: true,
      errors: {},
    };
  } catch {
    return null;
  }
}

export function saveCachedRates(snapshot: RatesSnapshot): void {
  try {
    const cleanRates: Partial<Record<RateKey, ExchangeRate>> = {};
    let count = 0;

    for (const key of VALID_KEYS) {
      const rate = snapshot.rates[key];
      if (isValidExchangeRate(rate)) {
        const { stale: _discard, ...persisted } = rate;
        cleanRates[key] = persisted;
        count += 1;
      }
    }

    if (count === 0) return;

    const payload: RatesSnapshot = {
      rates: cleanRates,
      fetchedAt: snapshot.fetchedAt,
      fromCache: false,
      errors: {},
    };

    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or WebView storage restrictions
  }
}
