import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Coins,
  Euro,
  Landmark,
  RefreshCw,
  SlidersHorizontal,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import {
  BentoCard,
  CopyToast,
  GroupedList,
  GroupedListRow,
  IosButton,
  NumericKeypad,
  RateRowSkeleton,
  RatesDetailSheet,
  SegmentedControl,
  SettingsSheet,
  StatusPill,
  ThemeToggleButton,
} from './components';
import type { SegmentOption } from './components';
import { useConverter, useRates, useSettings, useTheme } from './hooks';
import type {
  DisplayRateKey,
  InputCurrency,
  NumberLocale,
  RateKey,
  ThemePreference,
} from './types/currency';
import { copyToClipboard } from './utils/clipboard';
import {
  CURRENCY_META,
  computeRateConversions,
  formatLiveInput,
} from './utils/converter';
import { formatAmount, formatSpreadPercent } from './utils/format';
import {
  hapticMedium,
  hapticSelection,
  hapticSuccess,
  hapticTap,
} from './utils/haptics';

const CURRENCY_SEGMENTS: readonly SegmentOption<InputCurrency>[] = [
  { value: 'VES', label: 'Bolívares' },
  { value: 'USD', label: 'Dólares' },
  { value: 'USDT', label: 'USDT' },
  { value: 'EUR', label: 'Euros' },
];

interface RateRowVisual {
  key: RateKey;
  title: string;
  symbol: string;
  tintBg: string;
  tintColor: string;
  icon: typeof Landmark;
}

const RATE_VISUALS: readonly RateRowVisual[] = [
  {
    key: 'bcv',
    title: 'Dólar BCV',
    symbol: '$',
    tintBg: 'var(--ios-blue-soft)',
    tintColor: 'var(--ios-blue)',
    icon: Landmark,
  },
  {
    key: 'usdt',
    title: 'USDT',
    symbol: 'USDT',
    tintBg: 'var(--ios-green-soft)',
    tintColor: 'var(--ios-green)',
    icon: Coins,
  },
  {
    key: 'paralelo',
    title: 'Dólar Paralelo',
    symbol: '$',
    tintBg: 'var(--ios-orange-soft)',
    tintColor: 'var(--ios-orange)',
    icon: TrendingUp,
  },
  {
    key: 'euro',
    title: 'Euro BCV',
    symbol: '€',
    tintBg: 'var(--ios-indigo-soft)',
    tintColor: 'var(--ios-indigo)',
    icon: Euro,
  },
];

const RATE_KEYS: readonly RateKey[] = RATE_VISUALS.map((r) => r.key);
const RATE_SYMBOLS: Record<RateKey, string> = {
  bcv: '$',
  usdt: 'USDT',
  paralelo: '$',
  euro: '€',
};

function getHeroFontClass(formattedText: string): string {
  const len = formattedText.length;
  if (len <= 9) return 'text-[clamp(1.95rem,9vw,2.45rem)]';
  if (len <= 12) return 'text-[clamp(1.55rem,7.2vw,1.95rem)]';
  return 'text-[clamp(1.3rem,5.8vw,1.6rem)]';
}

export function App() {
  const { preference, isDark, setTheme, toggleLightDark } = useTheme();
  const {
    settings,
    setLocale,
    setDecimals,
    setCustomRateVes,
    setHapticsEnabled,
  } = useSettings();
  const {
    snapshot,
    isInitialLoading,
    isRefreshing,
    hasAnyRate,
    statusTone,
    statusLabel,
    refresh,
  } = useRates();

  const [ratesSheetOpen, setRatesSheetOpen] = useState(false);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);

  const rates = snapshot?.rates ?? {};
  const anySheetOpen = ratesSheetOpen || settingsSheetOpen;

  const converter = useConverter({
    rates,
    maxDecimals: settings.decimals,
    keyboardEnabled: !anySheetOpen,
  });

  const {
    currency,
    lastForeign,
    rawInput,
    numericAmount,
    swapCount,
    appendDigit,
    appendDoubleZero,
    appendDecimal,
    backspace,
    clear,
    selectCurrency,
    swapCurrency,
  } = converter;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedRowKey, setCopiedRowKey] = useState<DisplayRateKey | null>(null);
  const [justCopiedPrimary, setJustCopiedPrimary] = useState<boolean>(false);

  const toastTimerRef = useRef<number | null>(null);
  const copyResetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  const showCopyFeedback = useCallback(
    (
      displayText: string,
      rowKey: DisplayRateKey | null,
      isPrimary: boolean,
    ) => {
      hapticSuccess(settings.hapticsEnabled);
      setToastMessage(`Copiado · ${displayText}`);
      setCopiedRowKey(rowKey);
      setJustCopiedPrimary(isPrimary);

      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }

      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
      }, 1800);

      copyResetTimerRef.current = window.setTimeout(() => {
        setCopiedRowKey(null);
        setJustCopiedPrimary(false);
      }, 1500);
    },
    [settings.hapticsEnabled],
  );

  const activeMeta = CURRENCY_META[currency];
  const formattedInput = useMemo(
    () => formatLiveInput(rawInput, settings.locale),
    [rawInput, settings.locale],
  );

  const spreadBcvUsdt = useMemo(() => {
    const bcv = rates.bcv?.vesPerUnit;
    const usdt = rates.usdt?.vesPerUnit;
    if (!bcv || !usdt) return null;
    return formatSpreadPercent(bcv, usdt, settings.locale);
  }, [rates.bcv?.vesPerUnit, rates.usdt?.vesPerUnit, settings.locale]);

  const conversions = useMemo(
    () =>
      computeRateConversions({
        currency,
        amount: numericAmount,
        rates,
        keys: RATE_KEYS,
        symbols: RATE_SYMBOLS,
        locale: settings.locale,
        decimals: settings.decimals,
      }),
    [currency, numericAmount, rates, settings.decimals, settings.locale],
  );

  const customRow = useMemo(() => {
    const customRate = settings.customRateVes;
    if (!customRate || customRate <= 0) return null;

    let totalVes: number | null;
    if (currency === 'VES') {
      totalVes = numericAmount;
    } else if (currency === 'USD') {
      totalVes = numericAmount * customRate;
    } else {
      const anchor = activeMeta.anchorRate;
      const anchorRate = anchor ? rates[anchor]?.vesPerUnit : undefined;
      totalVes = anchorRate ? numericAmount * anchorRate : null;
    }

    if (totalVes === null) return null;

    const isVesOutput = currency === 'USD';
    const value = isVesOutput ? totalVes : totalVes / customRate;
    const plain = formatAmount(value, settings.locale, settings.decimals);

    return {
      formattedOutput: isVesOutput ? `Bs ${plain}` : `$ ${plain}`,
      copyPlainValue: plain,
      formattedRate: `Bs ${formatAmount(customRate, settings.locale, 2)}`,
    };
  }, [
    activeMeta.anchorRate,
    currency,
    numericAmount,
    rates,
    settings.customRateVes,
    settings.decimals,
    settings.locale,
  ]);

  const primaryRow = useMemo(() => {
    if (currency === 'VES') {
      return conversions.find((c) => c.key === 'bcv' && !c.isUnavailable) ?? null;
    }
    return (
      conversions.find((c) => c.isPrimaryVesRow && !c.isUnavailable) ??
      conversions.find((c) => !c.isUnavailable) ??
      null
    );
  }, [conversions, currency]);

  const handleCopyRow = useCallback(
    async (
      rowKey: DisplayRateKey,
      formattedOutput: string,
      plainValue: string,
    ) => {
      if (!plainValue) return;
      const ok = await copyToClipboard(plainValue);
      if (ok) {
        showCopyFeedback(formattedOutput, rowKey, false);
      }
    },
    [showCopyFeedback],
  );

  const handleCopyPrimary = useCallback(async () => {
    if (!primaryRow || !primaryRow.copyPlainValue) return;
    const ok = await copyToClipboard(primaryRow.copyPlainValue);
    if (ok) {
      showCopyFeedback(primaryRow.formattedOutput, primaryRow.key, true);
    }
  }, [primaryRow, showCopyFeedback]);

  // Handlers con feedback háptico coherente
  const onDigit = useCallback(
    (d: string) => {
      hapticTap(settings.hapticsEnabled);
      appendDigit(d);
    },
    [appendDigit, settings.hapticsEnabled],
  );

  const onDoubleZero = useCallback(() => {
    hapticTap(settings.hapticsEnabled);
    appendDoubleZero();
  }, [appendDoubleZero, settings.hapticsEnabled]);

  const onDecimal = useCallback(() => {
    hapticTap(settings.hapticsEnabled);
    appendDecimal();
  }, [appendDecimal, settings.hapticsEnabled]);

  const onBackspace = useCallback(() => {
    hapticTap(settings.hapticsEnabled);
    backspace();
  }, [backspace, settings.hapticsEnabled]);

  const onClear = useCallback(() => {
    hapticMedium(settings.hapticsEnabled);
    clear();
  }, [clear, settings.hapticsEnabled]);

  const onSelectCurrency = useCallback(
    (next: InputCurrency) => {
      hapticSelection(settings.hapticsEnabled);
      selectCurrency(next);
    },
    [selectCurrency, settings.hapticsEnabled],
  );

  const onSwap = useCallback(() => {
    hapticMedium(settings.hapticsEnabled);
    swapCurrency();
  }, [settings.hapticsEnabled, swapCurrency]);

  const onRefresh = useCallback(() => {
    hapticTap(settings.hapticsEnabled);
    void refresh();
  }, [refresh, settings.hapticsEnabled]);

  const onToggleTheme = useCallback(() => {
    hapticSelection(settings.hapticsEnabled);
    toggleLightDark();
  }, [settings.hapticsEnabled, toggleLightDark]);

  const onOpenRatesSheet = useCallback(() => {
    hapticTap(settings.hapticsEnabled);
    setRatesSheetOpen(true);
  }, [settings.hapticsEnabled]);

  const onOpenSettingsSheet = useCallback(() => {
    hapticTap(settings.hapticsEnabled);
    setSettingsSheetOpen(true);
  }, [settings.hapticsEnabled]);

  const onThemeChange = useCallback(
    (next: ThemePreference) => {
      hapticSelection(settings.hapticsEnabled);
      setTheme(next);
    },
    [setTheme, settings.hapticsEnabled],
  );

  const onLocaleChange = useCallback(
    (next: NumberLocale) => {
      hapticSelection(settings.hapticsEnabled);
      setLocale(next);
    },
    [setLocale, settings.hapticsEnabled],
  );

  const onDecimalsChange = useCallback(
    (next: 2 | 4) => {
      hapticSelection(settings.hapticsEnabled);
      setDecimals(next);
    },
    [setDecimals, settings.hapticsEnabled],
  );

  const onHapticsChange = useCallback(
    (enabled: boolean) => {
      setHapticsEnabled(enabled);
      if (enabled) hapticSelection(true);
    },
    [setHapticsEnabled],
  );

  const onSaveCustomRate = useCallback(
    (rateVes: number | null) => {
      setCustomRateVes(rateVes);
      if (rateVes !== null) {
        hapticSuccess(settings.hapticsEnabled);
      } else {
        hapticTap(settings.hapticsEnabled);
      }
    },
    [setCustomRateVes, settings.hapticsEnabled],
  );

  const swapPairLabel =
    currency === 'VES'
      ? `Bs ↔ ${CURRENCY_META[lastForeign].shortName}`
      : `${activeMeta.shortName} ↔ Bs`;

  return (
    <main className="safe-shell relative mx-auto flex h-full w-full max-w-[430px] flex-col gap-2.5">
      <CopyToast message={toastMessage} />

      {/* Encabezado estilo iOS Large Bold Title */}
      <header className="flex items-center justify-between pt-0.5">
        <h1 className="text-[28px] leading-[1.08] font-bold tracking-[-0.028em]">
          CambioVE
        </h1>
        <div className="flex items-center gap-1.5">
          <IosButton
            variant="glass"
            size="icon"
            onClick={onRefresh}
            aria-label="Actualizar tasas de cambio"
            title="Actualizar tasas"
          >
            <RefreshCw
              className={['h-[17px] w-[17px]', isRefreshing ? 'ios-spin' : '']
                .filter(Boolean)
                .join(' ')}
              strokeWidth={2}
            />
          </IosButton>
          <ThemeToggleButton isDark={isDark} onToggle={onToggleTheme} />
          <IosButton
            variant="glass"
            size="icon"
            onClick={onOpenSettingsSheet}
            aria-label="Abrir ajustes"
            title="Ajustes"
          >
            <SlidersHorizontal className="h-[17px] w-[17px]" strokeWidth={2} />
          </IosButton>
        </div>
      </header>

      {/* iOS Segmented Control con píldora deslizante spring */}
      <SegmentedControl
        options={CURRENCY_SEGMENTS}
        value={currency}
        onChange={onSelectCurrency}
        ariaLabel="Moneda de entrada"
      />

      {/* Área superior flexible (Hero Frosted Glass + Lista Agrupada) */}
      <div className="sheet-scroll flex min-h-0 flex-1 flex-col gap-2.5">
        {/* Hero Frosted Glass Bento Card */}
        <section className="relative overflow-hidden rounded-[22px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[22px] opacity-90 blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 18% 22%, var(--ios-ambient-a), transparent 58%), radial-gradient(circle at 86% 80%, var(--ios-ambient-b), transparent 55%)',
            }}
          />

          <BentoCard
            variant="glass"
            radius="lg"
            className="relative px-4 pt-3 pb-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="ios-footnote truncate"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                {activeMeta.name}
              </span>

              <button
                type="button"
                onClick={onSwap}
                aria-label={`Intercambiar ${swapPairLabel}`}
                className="ios-press inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-0 px-2.5 py-0.5 text-[11.5px] font-semibold tracking-tight tabular-nums"
                style={{
                  backgroundColor: 'var(--ios-blue-soft)',
                  color: 'var(--ios-blue)',
                }}
              >
                <ArrowLeftRight className="h-3 w-3" strokeWidth={2.3} />
                <span>{swapPairLabel}</span>
              </button>
            </div>

            <div className="mt-1.5 flex min-h-[46px] items-baseline gap-2">
              {activeMeta.symbol !== 'USDT' ? (
                <span
                  className="text-[22px] font-semibold tracking-tight"
                  style={{ color: 'var(--ios-label-secondary)' }}
                >
                  {activeMeta.symbol}
                </span>
              ) : null}

              <span
                aria-live="polite"
                className={[
                  'truncate leading-[1.04] font-bold tracking-[-0.034em] tabular-nums',
                  getHeroFontClass(formattedInput),
                ].join(' ')}
                style={{
                  color:
                    rawInput === '0'
                      ? 'var(--ios-label-tertiary)'
                      : 'var(--ios-label-primary)',
                }}
              >
                {formattedInput}
              </span>

              {activeMeta.symbol === 'USDT' ? (
                <span
                  className="text-[15px] font-semibold"
                  style={{ color: 'var(--ios-label-secondary)' }}
                >
                  USDT
                </span>
              ) : null}
            </div>
          </BentoCard>
        </section>

        {/* Estado en vivo + Brecha (abren Bottom Sheet de Detalle) + Lista Agrupada */}
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <StatusPill
              tone={statusTone}
              label={statusLabel}
              onClick={onOpenRatesSheet}
              showChevron
            />
            {spreadBcvUsdt ? (
              <button
                type="button"
                onClick={onOpenRatesSheet}
                aria-label={`Ver detalle de brecha BCV/USDT ${spreadBcvUsdt}`}
                className="ios-press shrink-0 cursor-pointer rounded-full border-0 px-2.5 py-1 text-[11.5px] font-semibold tabular-nums"
                style={{
                  backgroundColor: 'var(--ios-orange-soft)',
                  color: 'var(--ios-orange)',
                }}
              >
                Brecha BCV/USDT {spreadBcvUsdt}
              </button>
            ) : null}
          </div>

          {isInitialLoading && !hasAnyRate ? (
            <RateRowSkeleton count={4} compact />
          ) : !hasAnyRate ? (
            <BentoCard
              variant="solid"
              radius="lg"
              className="flex flex-col items-center px-5 py-6 text-center"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-[14px]"
                style={{
                  backgroundColor: 'var(--ios-red-soft)',
                  color: 'var(--ios-red)',
                }}
              >
                <WifiOff className="h-5 w-5" strokeWidth={2} />
              </div>
              <h2 className="ios-headline mt-2.5">Sin conexión a las tasas</h2>
              <p
                className="ios-footnote mt-1 max-w-[250px]"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                Verifica tu conexión e intenta actualizar nuevamente.
              </p>
              <IosButton
                variant="primary"
                size="sm"
                onClick={onRefresh}
                className="mt-3.5"
              >
                <RefreshCw
                  className={['h-3.5 w-3.5', isRefreshing ? 'ios-spin' : '']
                    .filter(Boolean)
                    .join(' ')}
                />
                Reintentar
              </IosButton>
            </BentoCard>
          ) : (
            <GroupedList aria-label="Equivalentes con tasas reales (toca una fila para copiar)">
              {conversions.map((row, index) => {
                const visual = RATE_VISUALS[index];
                const Icon = visual.icon;
                const isCopied = copiedRowKey === row.key;
                const hasMoreBelow =
                  index < conversions.length - 1 || customRow !== null;

                return (
                  <GroupedListRow
                    key={row.key}
                    compact
                    showDivider={hasMoreBelow}
                    onClick={
                      row.isUnavailable
                        ? undefined
                        : () =>
                            void handleCopyRow(
                              row.key,
                              row.formattedOutput,
                              row.copyPlainValue,
                            )
                    }
                    ariaLabel={
                      row.isUnavailable
                        ? `${visual.title} no disponible`
                        : `Copiar ${visual.title}: ${row.formattedOutput}`
                    }
                    leading={
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-[10px]"
                        style={{
                          backgroundColor: visual.tintBg,
                          color: visual.tintColor,
                        }}
                      >
                        <Icon className="h-[16px] w-[16px]" strokeWidth={2.1} />
                      </div>
                    }
                    title={visual.title}
                    subtitle={row.subtitle}
                    trailing={
                      <div className="flex flex-col items-end">
                        <span
                          className="inline-flex items-center gap-1 text-[15px] leading-[1.2] font-semibold tracking-[-0.014em] tabular-nums"
                          style={{
                            color: row.isUnavailable
                              ? 'var(--ios-label-tertiary)'
                              : isCopied
                                ? 'var(--ios-green)'
                                : 'var(--ios-label-primary)',
                          }}
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                          ) : null}
                          {row.formattedOutput}
                        </span>
                        <span
                          className="text-[11.5px] leading-[1.25] font-medium tabular-nums"
                          style={{ color: 'var(--ios-label-secondary)' }}
                        >
                          {row.formattedRate}
                        </span>
                      </div>
                    }
                  />
                );
              })}

              {customRow ? (
                <GroupedListRow
                  compact
                  showDivider={false}
                  onClick={() =>
                    void handleCopyRow(
                      'custom',
                      customRow.formattedOutput,
                      customRow.copyPlainValue,
                    )
                  }
                  ariaLabel={`Copiar Tasa manual: ${customRow.formattedOutput}`}
                  leading={
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-[10px]"
                      style={{
                        backgroundColor: 'var(--ios-fill-secondary)',
                        color: 'var(--ios-label-primary)',
                      }}
                    >
                      <SlidersHorizontal
                        className="h-[15px] w-[15px]"
                        strokeWidth={2.1}
                      />
                    </div>
                  }
                  title="Tasa manual"
                  subtitle="Personalizada"
                  trailing={
                    <div className="flex flex-col items-end">
                      <span
                        className="inline-flex items-center gap-1 text-[15px] leading-[1.2] font-semibold tracking-[-0.014em] tabular-nums"
                        style={{
                          color:
                            copiedRowKey === 'custom'
                              ? 'var(--ios-green)'
                              : 'var(--ios-label-primary)',
                        }}
                      >
                        {copiedRowKey === 'custom' ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        ) : null}
                        {customRow.formattedOutput}
                      </span>
                      <span
                        className="text-[11.5px] leading-[1.25] font-medium tabular-nums"
                        style={{ color: 'var(--ios-label-secondary)' }}
                      >
                        {customRow.formattedRate}
                      </span>
                    </div>
                  }
                />
              ) : null}
            </GroupedList>
          )}
        </section>
      </div>

      {/* Teclado numérico integrado estilo calculadora iOS */}
      <NumericKeypad
        locale={settings.locale}
        swapCount={swapCount}
        swapLabel={swapPairLabel}
        justCopiedPrimary={justCopiedPrimary}
        canCopyPrimary={primaryRow !== null && numericAmount > 0}
        onDigit={onDigit}
        onDoubleZero={onDoubleZero}
        onDecimal={onDecimal}
        onBackspace={onBackspace}
        onClear={onClear}
        onSwap={onSwap}
        onCopyPrimary={() => void handleCopyPrimary()}
      />

      {/* Bottom Sheets iOS arrastrables con grabber gris */}
      <RatesDetailSheet
        open={ratesSheetOpen}
        onOpenChange={setRatesSheetOpen}
        rates={rates}
        locale={settings.locale}
        isRefreshing={isRefreshing}
        customRateVes={settings.customRateVes}
        onRefresh={onRefresh}
        onSaveCustomRate={onSaveCustomRate}
      />

      <SettingsSheet
        open={settingsSheetOpen}
        onOpenChange={setSettingsSheetOpen}
        themePreference={preference}
        settings={settings}
        onThemeChange={onThemeChange}
        onLocaleChange={onLocaleChange}
        onDecimalsChange={onDecimalsChange}
        onHapticsChange={onHapticsChange}
      />
    </main>
  );
}
