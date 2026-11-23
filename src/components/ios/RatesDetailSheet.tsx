import { useEffect, useState } from 'react';
import {
  Coins,
  Euro,
  Landmark,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type {
  ExchangeRate,
  NumberLocale,
  RateKey,
} from '../../types/currency';
import {
  formatAmount,
  formatShortDateTime,
  formatSpreadPercent,
} from '../../utils/format';
import { BentoCard } from './BentoCard';
import { GroupedList, GroupedListRow } from './GroupedList';
import { IosBottomSheet } from './IosBottomSheet';
import { IosButton } from './IosButton';

export interface RatesDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rates: Partial<Record<RateKey, ExchangeRate>>;
  locale: NumberLocale;
  isRefreshing: boolean;
  customRateVes: number | null;
  onRefresh: () => void;
  onSaveCustomRate: (rateVes: number | null) => void;
}

interface SourceRowSpec {
  key: RateKey;
  title: string;
  provider: string;
  tintBg: string;
  tintColor: string;
  icon: typeof Landmark;
}

const SOURCE_ROWS: readonly SourceRowSpec[] = [
  {
    key: 'bcv',
    title: 'Dólar BCV',
    provider: 've.dolarapi.com',
    tintBg: 'var(--ios-blue-soft)',
    tintColor: 'var(--ios-blue)',
    icon: Landmark,
  },
  {
    key: 'usdt',
    title: 'USDT · P2P',
    provider: 'criptoya.com',
    tintBg: 'var(--ios-green-soft)',
    tintColor: 'var(--ios-green)',
    icon: Coins,
  },
  {
    key: 'paralelo',
    title: 'Dólar Paralelo',
    provider: 've.dolarapi.com',
    tintBg: 'var(--ios-orange-soft)',
    tintColor: 'var(--ios-orange)',
    icon: TrendingUp,
  },
  {
    key: 'euro',
    title: 'Euro BCV',
    provider: 've.dolarapi.com',
    tintBg: 'var(--ios-indigo-soft)',
    tintColor: 'var(--ios-indigo)',
    icon: Euro,
  },
];

export function RatesDetailSheet({
  open,
  onOpenChange,
  rates,
  locale,
  isRefreshing,
  customRateVes,
  onRefresh,
  onSaveCustomRate,
}: RatesDetailSheetProps) {
  const [draftRate, setDraftRate] = useState<string>('');
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraftRate(
        customRateVes !== null ? formatAmount(customRateVes, locale, 2) : '',
      );
      setInputError(null);
    }
  }, [customRateVes, locale, open]);

  const bcvVal = rates.bcv?.vesPerUnit;
  const usdtVal = rates.usdt?.vesPerUnit;
  const paraleloVal = rates.paralelo?.vesPerUnit;

  const spreadUsdtPct =
    bcvVal && usdtVal ? formatSpreadPercent(bcvVal, usdtVal, locale) : null;
  const spreadUsdtDiff = bcvVal && usdtVal ? usdtVal - bcvVal : null;

  const spreadParPct =
    bcvVal && paraleloVal
      ? formatSpreadPercent(bcvVal, paraleloVal, locale)
      : null;
  const spreadParDiff = bcvVal && paraleloVal ? paraleloVal - bcvVal : null;

  const handleApplyCustomRate = () => {
    const trimmed = draftRate.trim();
    if (!trimmed) {
      onSaveCustomRate(null);
      setInputError(null);
      return;
    }

    // Aceptar tanto formato "1.050,50" como "1050.50" o "1050,50"
    let normalized = trimmed.replace(/\s/g, '');
    if (normalized.includes(',') && normalized.includes('.')) {
      const lastComma = normalized.lastIndexOf(',');
      const lastDot = normalized.lastIndexOf('.');
      if (lastComma > lastDot) {
        normalized = normalized.replace(/\./g, '').replace(',', '.');
      } else {
        normalized = normalized.replace(/,/g, '');
      }
    } else if (normalized.includes(',')) {
      normalized = normalized.replace(',', '.');
    }

    const parsed = Number.parseFloat(normalized);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setInputError('Ingresa una tasa mayor a 0 en bolívares.');
      return;
    }

    setInputError(null);
    onSaveCustomRate(parsed);
    onOpenChange(false);
  };

  return (
    <IosBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Detalle de tasas"
      description="Cotizaciones en vivo y tasa personalizada"
      headerAction={
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Actualizar cotizaciones"
          className="ios-press flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full border-0"
          style={{
            backgroundColor: 'var(--ios-blue-soft)',
            color: 'var(--ios-blue)',
          }}
        >
          <RefreshCw
            className={['h-3.5 w-3.5', isRefreshing ? 'ios-spin' : '']
              .filter(Boolean)
              .join(' ')}
            strokeWidth={2.3}
          />
        </button>
      }
    >
      {/* Brechas cambiarias */}
      {spreadUsdtPct || spreadParPct ? (
        <div className="grid grid-cols-2 gap-2.5">
          {spreadUsdtPct && spreadUsdtDiff !== null ? (
            <BentoCard variant="solid" radius="md" className="px-3.5 py-3">
              <div
                className="text-[11.5px] font-medium"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                Brecha BCV vs USDT
              </div>
              <div
                className="mt-1 text-[20px] font-bold tracking-tight tabular-nums"
                style={{ color: 'var(--ios-orange)' }}
              >
                {spreadUsdtPct}
              </div>
              <div
                className="mt-0.5 text-[11.5px] font-medium tabular-nums"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                {spreadUsdtDiff >= 0 ? '+' : ''}Bs{' '}
                {formatAmount(spreadUsdtDiff, locale, 2)}
              </div>
            </BentoCard>
          ) : null}

          {spreadParPct && spreadParDiff !== null ? (
            <BentoCard variant="solid" radius="md" className="px-3.5 py-3">
              <div
                className="text-[11.5px] font-medium"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                Brecha BCV vs Paralelo
              </div>
              <div
                className="mt-1 text-[20px] font-bold tracking-tight tabular-nums"
                style={{ color: 'var(--ios-blue)' }}
              >
                {spreadParPct}
              </div>
              <div
                className="mt-0.5 text-[11.5px] font-medium tabular-nums"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                {spreadParDiff >= 0 ? '+' : ''}Bs{' '}
                {formatAmount(spreadParDiff, locale, 2)}
              </div>
            </BentoCard>
          ) : null}
        </div>
      ) : null}

      {/* Desglose por fuente */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Fuentes activas
        </div>

        <GroupedList aria-label="Fuentes de cotización">
          {SOURCE_ROWS.map((item, idx) => {
            const rate = rates[item.key];
            const Icon = item.icon;

            const subtitleParts: string[] = [];
            if (rate?.bid && rate?.ask) {
              subtitleParts.push(
                `C: ${formatAmount(rate.bid, locale, 2)} · V: ${formatAmount(rate.ask, locale, 2)}`,
              );
            } else {
              subtitleParts.push(item.provider);
            }

            return (
              <GroupedListRow
                key={item.key}
                showDivider={idx < SOURCE_ROWS.length - 1}
                leading={
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                    style={{
                      backgroundColor: item.tintBg,
                      color: item.tintColor,
                    }}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
                  </div>
                }
                title={item.title}
                subtitle={subtitleParts.join(' · ')}
                trailing={
                  <div className="flex flex-col items-end">
                    <span className="ios-headline tabular-nums">
                      {rate
                        ? `Bs ${formatAmount(rate.vesPerUnit, locale, 4)}`
                        : '—'}
                    </span>
                    <span
                      className="text-[11px] font-medium tabular-nums"
                      style={{ color: 'var(--ios-label-secondary)' }}
                    >
                      {rate ? formatShortDateTime(rate.updatedAt) : 'Sin datos'}
                    </span>
                  </div>
                }
              />
            );
          })}
        </GroupedList>
      </div>

      {/* Tasa personalizada manual */}
      <div className="space-y-1.5">
        <div
          className="px-1 text-[12px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Tasa personalizada (opcional)
        </div>

        <BentoCard variant="solid" radius="md" className="p-3.5">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
              style={{
                backgroundColor: 'var(--ios-blue-soft)',
                color: 'var(--ios-blue)',
              }}
            >
              <SlidersHorizontal className="h-[17px] w-[17px]" strokeWidth={2.1} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-semibold">
                Fijar tasa manual en Bs
              </div>
              <div
                className="text-[12px]"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                Aparece como fila extra en el conversor
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div
              className="flex flex-1 items-center gap-1.5 rounded-[12px] px-3 py-2"
              style={{
                backgroundColor: 'var(--ios-fill-tertiary)',
              }}
            >
              <span
                className="text-[14px] font-semibold"
                style={{ color: 'var(--ios-label-secondary)' }}
              >
                Bs
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={draftRate}
                onChange={(e) => {
                  setDraftRate(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyCustomRate();
                  }
                }}
                placeholder="Ej. 1050,00"
                aria-label="Tasa manual en bolívares"
                className="w-full border-0 bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                style={{ color: 'var(--ios-label-primary)' }}
              />
            </div>

            <IosButton
              variant="primary"
              size="sm"
              onClick={handleApplyCustomRate}
              className="min-h-[42px] shrink-0 px-4"
            >
              Aplicar
            </IosButton>

            {customRateVes !== null ? (
              <IosButton
                variant="tinted"
                size="icon"
                onClick={() => {
                  onSaveCustomRate(null);
                  setDraftRate('');
                  setInputError(null);
                }}
                aria-label="Quitar tasa personalizada"
                title="Quitar tasa personalizada"
                className="h-[42px] w-[42px] shrink-0 rounded-[12px]"
                style={{
                  backgroundColor: 'var(--ios-red-soft)',
                  color: 'var(--ios-red)',
                }}
              >
                <Trash2 className="h-4 w-4" strokeWidth={2.2} />
              </IosButton>
            ) : null}
          </div>

          {inputError ? (
            <p
              className="mt-2 text-[12px] font-medium"
              style={{ color: 'var(--ios-red)' }}
            >
              {inputError}
            </p>
          ) : null}
        </BentoCard>
      </div>
    </IosBottomSheet>
  );
}
