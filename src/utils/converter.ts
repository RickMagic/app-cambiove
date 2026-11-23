import type {
  ExchangeRate,
  InputCurrency,
  NumberLocale,
  RateKey,
} from '../types/currency';
import { formatAmount } from './format';

export const CURRENCY_META: Record<
  InputCurrency,
  {
    name: string;
    shortName: string;
    code: string;
    symbol: string;
    anchorRate?: RateKey;
  }
> = {
  VES: {
    name: 'Bolívares',
    shortName: 'Bs',
    code: 'VES',
    symbol: 'Bs',
  },
  USD: {
    name: 'Dólares · Tasa BCV',
    shortName: 'BCV',
    code: 'USD',
    symbol: '$',
    anchorRate: 'bcv',
  },
  USDT: {
    name: 'USDT · Binance P2P',
    shortName: 'USDT',
    code: 'USDT',
    symbol: 'USDT',
    anchorRate: 'usdt',
  },
  EUR: {
    name: 'Euros · Tasa BCV',
    shortName: 'Euro',
    code: 'EUR',
    symbol: '€',
    anchorRate: 'euro',
  },
};

export function getSeparators(locale: NumberLocale): {
  group: string;
  decimal: string;
} {
  return locale === 'en-US'
    ? { group: ',', decimal: '.' }
    : { group: '.', decimal: ',' };
}

/**
 * Formatea el texto crudo mientras el usuario escribe en el teclado numérico,
 * preservando la coma/punto decimal y ceros decimales en curso (ej. "1250.0" -> "1.250,0").
 */
export function formatLiveInput(
  rawInput: string,
  locale: NumberLocale = 'es-VE',
): string {
  const { group, decimal } = getSeparators(locale);
  const cleaned = rawInput.replace(/[^\d.]/g, '');
  if (!cleaned) return '0';

  const hasDot = cleaned.includes('.');
  const [intRaw = '0', decRaw = ''] = cleaned.split('.');

  const normalizedInt = intRaw.replace(/^0+(?=\d)/, '') || '0';
  const groupedInt = normalizedInt.replace(/\B(?=(\d{3})+(?!\d))/g, group);

  if (hasDot) {
    return `${groupedInt}${decimal}${decRaw}`;
  }
  return groupedInt;
}

export function parseRawInput(rawInput: string): number {
  const numeric = Number.parseFloat(rawInput);
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : 0;
}

export interface ComputedConversion {
  key: RateKey;
  rate: ExchangeRate | undefined;
  convertedValue: number | null;
  formattedOutput: string;
  copyPlainValue: string;
  formattedRate: string;
  subtitle: string;
  isUnavailable: boolean;
  isPrimaryVesRow: boolean;
}

export function computeRateConversions(params: {
  currency: InputCurrency;
  amount: number;
  rates: Partial<Record<RateKey, ExchangeRate>>;
  keys: readonly RateKey[];
  symbols: Record<RateKey, string>;
  locale?: NumberLocale;
  decimals?: number;
}): ComputedConversion[] {
  const {
    currency,
    amount,
    rates,
    keys,
    symbols,
    locale = 'es-VE',
    decimals = 2,
  } = params;

  const activeMeta = CURRENCY_META[currency];
  const anchorRateVes =
    currency === 'VES'
      ? 1
      : activeMeta.anchorRate
        ? rates[activeMeta.anchorRate]?.vesPerUnit
        : undefined;

  const totalVes = anchorRateVes !== undefined ? amount * anchorRateVes : null;

  return keys.map((key) => {
    const rate = rates[key];
    const rateVes = rate?.vesPerUnit;

    const subtitle = !rate
      ? 'No disponible'
      : rate.stale
        ? `${rate.sourceLabel} · caché`
        : rate.sourceLabel;

    if (!rateVes || totalVes === null) {
      return {
        key,
        rate,
        convertedValue: null,
        formattedOutput: '—',
        copyPlainValue: '',
        formattedRate: rateVes ? `Bs ${formatAmount(rateVes, locale, 2)}` : '—',
        subtitle,
        isUnavailable: true,
        isPrimaryVesRow: false,
      };
    }

    const isPrimaryVesRow = activeMeta.anchorRate === key;
    const convertedValue = isPrimaryVesRow ? totalVes : totalVes / rateVes;
    const formattedNumber = formatAmount(convertedValue, locale, decimals);

    let formattedOutput: string;
    if (isPrimaryVesRow) {
      formattedOutput = `Bs ${formattedNumber}`;
    } else if (symbols[key] === 'USDT') {
      formattedOutput = `${formattedNumber} USDT`;
    } else {
      formattedOutput = `${symbols[key]} ${formattedNumber}`;
    }

    return {
      key,
      rate,
      convertedValue,
      formattedOutput,
      copyPlainValue: formattedNumber,
      formattedRate: `Bs ${formatAmount(rateVes, locale, 2)}`,
      subtitle,
      isUnavailable: false,
      isPrimaryVesRow,
    };
  });
}
