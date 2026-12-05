export type InputCurrency = 'VES' | 'USD' | 'USDT' | 'EUR';

export type RateKey = 'bcv' | 'paralelo' | 'usdt' | 'euro';

export type DisplayRateKey = RateKey | 'custom';

export type RateSource =
  | 'dolarapi-oficial'
  | 'dolarapi-paralelo'
  | 'dolarapi-euro-oficial'
  | 'criptoya-binance-p2p'
  | 'manual';

export interface ExchangeRate {
  key: RateKey;
  label: string;
  shortLabel: string;
  symbol: string;
  /** Bolívares (VES) por 1 unidad de esta divisa */
  vesPerUnit: number;
  source: RateSource;
  sourceLabel: string;
  updatedAt: string;
  /** Precio de compra/venta opcional (USDT Binance P2P) */
  bid?: number;
  ask?: number;
  /** True si esta tasa individual proviene del caché local por fallo temporal */
  stale?: boolean;
}

export interface RatesSnapshot {
  rates: Partial<Record<RateKey, ExchangeRate>>;
  fetchedAt: string;
  fromCache: boolean;
  errors: Partial<Record<RateKey, string>>;
}

export type ThemePreference = 'system' | 'light' | 'dark';
export type NumberLocale = 'es-VE' | 'en-US';

export interface AppSettings {
  locale: NumberLocale;
  decimals: 2 | 4;
  customRateVes: number | null;
  hapticsEnabled: boolean;
  christmasMode: boolean;
}
