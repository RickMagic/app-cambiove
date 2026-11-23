import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ExchangeRate, InputCurrency, RateKey } from '../types/currency';
import { CURRENCY_META, parseRawInput } from '../utils/converter';

const MAX_INTEGER_DIGITS = 9;
const MAX_DECIMAL_DIGITS = 2;

export type ForeignCurrency = Exclude<InputCurrency, 'VES'>;
export type ConversionDirection = 'FOREIGN_TO_VES' | 'VES_TO_FOREIGN';

function toCanonicalRaw(value: number, maxDecimals: number = 2): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  const rounded = Number(value.toFixed(maxDecimals));
  const raw = rounded.toString();
  const [intPart = '0', decPart] = raw.split('.');
  if (intPart.length > MAX_INTEGER_DIGITS) {
    return intPart.slice(0, MAX_INTEGER_DIGITS);
  }
  return decPart ? `${intPart}.${decPart}` : intPart;
}

function getDefaultRawForCurrency(
  currency: InputCurrency,
  bcvRateVes: number | undefined,
): string {
  if (currency === 'VES') {
    if (bcvRateVes && Number.isFinite(bcvRateVes) && bcvRateVes > 0) {
      return bcvRateVes.toFixed(2);
    }
    return '1';
  }
  return '1';
}

export interface UseConverterOptions {
  rates: Partial<Record<RateKey, ExchangeRate>>;
  maxDecimals?: number;
  keyboardEnabled?: boolean;
}

export function useConverter({
  rates,
  maxDecimals = MAX_DECIMAL_DIGITS,
  keyboardEnabled = true,
}: UseConverterOptions) {
  const [currency, setCurrency] = useState<InputCurrency>('USD');
  const [lastForeign, setLastForeign] = useState<ForeignCurrency>('USD');
  const [rawInput, setRawInput] = useState<string>('1');
  const [isPristine, setIsPristine] = useState<boolean>(true);
  const [isAutoDefault, setIsAutoDefault] = useState<boolean>(true);
  const [swapCount, setSwapCount] = useState<number>(0);

  const bcvRateVes = rates.bcv?.vesPerUnit;
  const direction: ConversionDirection =
    currency === 'VES' ? 'VES_TO_FOREIGN' : 'FOREIGN_TO_VES';
  const useEuro = currency === 'EUR' || (currency === 'VES' && lastForeign === 'EUR');

  // Mantener sincronizada la tasa BCV cuando está en Bolívares en modo por defecto
  useEffect(() => {
    if (currency === 'VES' && isAutoDefault && bcvRateVes && bcvRateVes > 0) {
      setRawInput(bcvRateVes.toFixed(2));
    }
  }, [bcvRateVes, currency, isAutoDefault]);

  const numericAmount = useMemo(() => parseRawInput(rawInput), [rawInput]);

  const appendDigit = useCallback(
    (digit: string) => {
      if (!/^[0-9]$/.test(digit)) return;

      setRawInput((prev) => {
        if (isPristine) {
          return digit;
        }
        if (prev === '0') {
          return digit;
        }
        if (prev.includes('.')) {
          const [, decPart = ''] = prev.split('.');
          if (decPart.length >= maxDecimals) return prev;
          return `${prev}${digit}`;
        }
        if (prev.length >= MAX_INTEGER_DIGITS) return prev;
        return `${prev}${digit}`;
      });
      setIsPristine(false);
      setIsAutoDefault(false);
    },
    [isPristine, maxDecimals],
  );

  const appendDoubleZero = useCallback(() => {
    setRawInput((prev) => {
      if (isPristine || prev === '0') {
        return '0';
      }
      if (prev.includes('.')) {
        const [, decPart = ''] = prev.split('.');
        const remaining = maxDecimals - decPart.length;
        if (remaining <= 0) return prev;
        return `${prev}${'0'.repeat(Math.min(2, remaining))}`;
      }
      const remaining = MAX_INTEGER_DIGITS - prev.length;
      if (remaining <= 0) return prev;
      return `${prev}${'0'.repeat(Math.min(2, remaining))}`;
    });
    setIsPristine(false);
    setIsAutoDefault(false);
  }, [isPristine, maxDecimals]);

  const appendDecimal = useCallback(() => {
    setRawInput((prev) => {
      if (isPristine) {
        return '0.';
      }
      if (prev.includes('.')) return prev;
      return `${prev}.`;
    });
    setIsPristine(false);
    setIsAutoDefault(false);
  }, [isPristine]);

  const backspace = useCallback(() => {
    setRawInput((prev) => {
      if (prev.length <= 1) return '0';
      const next = prev.slice(0, -1);
      return next === '' ? '0' : next;
    });
    setIsPristine(false);
    setIsAutoDefault(false);
  }, []);

  const clear = useCallback(() => {
    setRawInput('0');
    setIsPristine(false);
    setIsAutoDefault(false);
  }, []);

  const setPresetAmount = useCallback(
    (nextRaw: string, markAutoDefault: boolean = false) => {
      setRawInput(nextRaw);
      setIsPristine(true);
      setIsAutoDefault(markAutoDefault);
    },
    [],
  );

  const selectCurrency = useCallback(
    (next: InputCurrency) => {
      setCurrency(next);
      if (next !== 'VES') {
        setLastForeign(next);
      }
      setRawInput(getDefaultRawForCurrency(next, bcvRateVes));
      setIsPristine(true);
      setIsAutoDefault(true);
    },
    [bcvRateVes],
  );

  const setDirection = useCallback(
    (nextDirection: ConversionDirection) => {
      if (nextDirection === 'VES_TO_FOREIGN') {
        selectCurrency('VES');
      } else {
        selectCurrency(lastForeign === 'EUR' ? 'EUR' : 'USD');
      }
    },
    [lastForeign, selectCurrency],
  );

  const toggleEuroMode = useCallback(() => {
    const nextForeign: ForeignCurrency = currency === 'EUR' ? 'USD' : 'EUR';
    setLastForeign(nextForeign);
    if (currency !== 'VES') {
      setCurrency(nextForeign);
      if (isAutoDefault) {
        setRawInput('1');
        setIsPristine(true);
      }
    }
  }, [currency, isAutoDefault]);

  const swapCurrency = useCallback(() => {
    const targetForeign: ForeignCurrency = lastForeign === 'EUR' ? 'EUR' : 'USD';
    const nextCurrency: InputCurrency =
      currency === 'VES' ? targetForeign : 'VES';

    const currentAmount = parseRawInput(rawInput);

    if (currentAmount > 0) {
      if (currency === 'VES') {
        const targetAnchor = CURRENCY_META[targetForeign].anchorRate;
        const targetRate = targetAnchor
          ? rates[targetAnchor]?.vesPerUnit
          : undefined;
        if (targetRate && targetRate > 0) {
          setRawInput(toCanonicalRaw(currentAmount / targetRate, maxDecimals));
        }
      } else {
        const sourceAnchor = CURRENCY_META[currency].anchorRate;
        const sourceRate = sourceAnchor
          ? rates[sourceAnchor]?.vesPerUnit
          : undefined;
        if (sourceRate && sourceRate > 0) {
          setRawInput(toCanonicalRaw(currentAmount * sourceRate, maxDecimals));
        }
      }
    }

    setCurrency(nextCurrency);
    setIsPristine(true);
    setIsAutoDefault(false);
    setSwapCount((c) => c + 1);
  }, [currency, lastForeign, maxDecimals, rates, rawInput]);

  // Soporte de teclado físico (sin interceptar cuando hay un input activo)
  useEffect(() => {
    if (!keyboardEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        appendDigit(event.key);
      } else if (event.key === ',' || event.key === '.') {
        event.preventDefault();
        appendDecimal();
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
      } else if (event.key === 'Escape' || event.key === 'Delete') {
        event.preventDefault();
        clear();
      } else if (event.key === 's' || event.key === 'S') {
        event.preventDefault();
        swapCurrency();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    appendDecimal,
    appendDigit,
    backspace,
    clear,
    keyboardEnabled,
    swapCurrency,
  ]);

  return {
    currency,
    direction,
    useEuro,
    lastForeign,
    rawInput,
    numericAmount,
    isPristine,
    swapCount,
    appendDigit,
    appendDoubleZero,
    appendDecimal,
    backspace,
    clear,
    setPresetAmount,
    selectCurrency,
    setDirection,
    toggleEuroMode,
    swapCurrency,
  };
}
