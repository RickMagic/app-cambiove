import { Check, Coins, Landmark, Sparkles } from 'lucide-react';
import type {
  ExchangeRate,
  NumberLocale,
  RateKey,
} from '../../types/currency';
import { formatAmount } from '../../utils/format';
import { BentoCard } from './BentoCard';

export type ComparatorCopyId = 'cmp-bcv' | 'cmp-usdt' | 'cmp-verdict';

export interface ConvenienceComparatorProps {
  direction: 'FOREIGN_TO_VES' | 'VES_TO_FOREIGN';
  useEuro: boolean;
  amount: number;
  rates: Partial<Record<RateKey, ExchangeRate>>;
  locale: NumberLocale;
  decimals: 2 | 4;
  copiedId: string | null;
  onCopy: (id: ComparatorCopyId, displayText: string, plainValue: string) => void;
}

export function ConvenienceComparator({
  direction,
  useEuro,
  amount,
  rates,
  locale,
  decimals,
  copiedId,
  onCopy,
}: ConvenienceComparatorProps) {
  const bcvRate = rates.bcv?.vesPerUnit;
  const usdtRate = rates.usdt?.vesPerUnit;
  const euroRate = rates.euro?.vesPerUnit;

  const isForeignToVes = direction === 'FOREIGN_TO_VES';
  const officialRate = isForeignToVes && useEuro ? euroRate : bcvRate;

  if (!officialRate && !usdtRate) return null;

  const officialTitle = isForeignToVes && useEuro ? 'Euro BCV' : 'BCV Oficial';
  const foreignSymbol = useEuro ? '€' : '$';

  // Cálculos principales
  let officialDisplay = '—';
  let officialPlain = '';
  let officialSub = isForeignToVes
    ? useEuro
      ? 'Tasa oficial Euro'
      : 'Tasa oficial comercios'
    : 'Valor en comercios BCV';

  let usdtDisplay = '—';
  let usdtPlain = '';
  let usdtSub = isForeignToVes ? 'Referencia Binance P2P' : 'Compra real P2P';
  let usdtSubHighlight = false;

  let verdictTitle = '';
  let verdictDetail = '';
  let verdictBadge = '';
  let verdictCopyDisplay = '';
  let verdictCopyPlain = '';

  if (isForeignToVes) {
    const bsOfficial = officialRate ? amount * officialRate : null;
    const bsUsdt = usdtRate ? amount * usdtRate : null;

    if (bsOfficial !== null) {
      officialPlain = formatAmount(bsOfficial, locale, decimals);
      officialDisplay = `Bs ${officialPlain}`;
    }

    if (bsUsdt !== null) {
      usdtPlain = formatAmount(bsUsdt, locale, decimals);
      usdtDisplay = `Bs ${usdtPlain}`;
    }

    if (bsOfficial !== null && bsUsdt !== null && amount > 0) {
      const diffBs = bsUsdt - bsOfficial;
      usdtSub = `${diffBs >= 0 ? '+' : '-'}Bs ${formatAmount(Math.abs(diffBs), locale, 2)} dif.`;
      usdtSubHighlight = diffBs > 0;

      const usdtNeeded = bsOfficial / (usdtRate as number);
      const savedForeign = amount - usdtNeeded;
      const savedPct = amount > 0 ? (savedForeign / amount) * 100 : 0;

      const usdtNeededPlain = formatAmount(usdtNeeded, locale, decimals);
      verdictCopyPlain = usdtNeededPlain;
      verdictCopyDisplay = `${usdtNeededPlain} USDT`;
      verdictBadge = `${formatAmount(usdtNeeded, locale, 2)} USDT`;

      if (savedForeign > 0.005) {
        verdictTitle = useEuro
          ? 'Pagando € BCV con USDT'
          : 'Te conviene pagar BCV con USDT';
        verdictDetail = `Gastas ${formatAmount(usdtNeeded, locale, 2)} USDT · ahorras ${foreignSymbol} ${formatAmount(savedForeign, locale, 2)} (${formatAmount(savedPct, locale, 1)}%)`;
      } else {
        verdictTitle = 'Equivalente en USDT para pagar BCV';
        verdictDetail = `Necesitas ${formatAmount(usdtNeeded, locale, 2)} USDT para cubrir el monto BCV`;
      }
    } else if (amount === 0) {
      verdictTitle = 'Escribe un monto para comparar';
      verdictDetail = 'Verás cuántos USDT necesitas y cuánto ahorras al pagar BCV.';
    }
  } else {
    const usdBcv = bcvRate ? amount / bcvRate : null;
    const usdtReal = usdtRate ? amount / usdtRate : null;

    if (usdBcv !== null) {
      officialPlain = formatAmount(usdBcv, locale, decimals);
      officialDisplay = `$ ${officialPlain}`;
    }

    if (usdtReal !== null) {
      usdtPlain = formatAmount(usdtReal, locale, decimals);
      usdtDisplay = `${usdtPlain} USDT`;
    }

    if (usdBcv !== null && usdtReal !== null && amount > 0) {
      const diffUsd = usdBcv - usdtReal;
      const bcvPlainShort = formatAmount(usdBcv, locale, 2);
      verdictCopyPlain = officialPlain;
      verdictCopyDisplay = `$ ${officialPlain}`;
      verdictBadge = `$ ${bcvPlainShort}`;

      if (diffUsd > 0.005) {
        verdictTitle = 'Rendimiento de tus Bolívares';
        verdictDetail = `Rinden +$ ${formatAmount(diffUsd, locale, 2)} más en comercios BCV que comprando USDT`;
      } else {
        verdictTitle = 'Equivalencia BCV vs USDT';
        verdictDetail = `BCV: $ ${bcvPlainShort} · USDT P2P: ${formatAmount(usdtReal, locale, 2)} USDT`;
      }
    } else if (amount === 0) {
      verdictTitle = 'Escribe tus Bolívares';
      verdictDetail = 'Compararemos su poder en comercios BCV vs compra de USDT.';
    }
  }

  const isBcvCopied = copiedId === 'cmp-bcv';
  const isUsdtCopied = copiedId === 'cmp-usdt';
  const isVerdictCopied = copiedId === 'cmp-verdict';

  return (
    <div className="flex flex-col gap-2">
      {/* Dos Bento Cards cara a cara: BCV vs USDT */}
      <div className="grid grid-cols-2 gap-2">
        <BentoCard
          variant="solid"
          radius="md"
          interactive={Boolean(officialPlain)}
          onClick={
            officialPlain
              ? () => onCopy('cmp-bcv', officialDisplay, officialPlain)
              : undefined
          }
          role="button"
          tabIndex={officialPlain ? 0 : -1}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && officialPlain) {
              e.preventDefault();
              onCopy('cmp-bcv', officialDisplay, officialPlain);
            }
          }}
          aria-label={`Copiar ${officialTitle}: ${officialDisplay}`}
          className="flex flex-col justify-between p-3 text-left"
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className="inline-flex items-center gap-1 rounded-[7px] px-1.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor:
                  isForeignToVes && useEuro
                    ? 'var(--ios-indigo-soft)'
                    : 'var(--ios-blue-soft)',
                color:
                  isForeignToVes && useEuro
                    ? 'var(--ios-indigo)'
                    : 'var(--ios-blue)',
              }}
            >
              <Landmark className="h-3 w-3" strokeWidth={2.2} />
              {officialTitle}
            </span>
            <span
              className="text-[10.5px] font-medium tabular-nums"
              style={{ color: 'var(--ios-label-secondary)' }}
            >
              {officialRate ? formatAmount(officialRate, locale, 2) : '—'}
            </span>
          </div>

          <div
            className="mt-2 flex items-center gap-1 truncate text-[17.5px] leading-tight font-bold tracking-[-0.02em] tabular-nums"
            style={{
              color: isBcvCopied
                ? 'var(--ios-green)'
                : 'var(--ios-label-primary)',
            }}
          >
            {isBcvCopied ? (
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.8} />
            ) : null}
            <span className="truncate">{officialDisplay}</span>
          </div>

          <div
            className="mt-0.5 truncate text-[11px] font-medium"
            style={{ color: 'var(--ios-label-secondary)' }}
          >
            {officialSub}
          </div>
        </BentoCard>

        <BentoCard
          variant="solid"
          radius="md"
          interactive={Boolean(usdtPlain)}
          onClick={
            usdtPlain
              ? () => onCopy('cmp-usdt', usdtDisplay, usdtPlain)
              : undefined
          }
          role="button"
          tabIndex={usdtPlain ? 0 : -1}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && usdtPlain) {
              e.preventDefault();
              onCopy('cmp-usdt', usdtDisplay, usdtPlain);
            }
          }}
          aria-label={`Copiar USDT P2P: ${usdtDisplay}`}
          className="flex flex-col justify-between p-3 text-left"
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className="inline-flex items-center gap-1 rounded-[7px] px-1.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: 'var(--ios-green-soft)',
                color: 'var(--ios-green)',
              }}
            >
              <Coins className="h-3 w-3" strokeWidth={2.2} />
              USDT P2P
            </span>
            <span
              className="text-[10.5px] font-medium tabular-nums"
              style={{ color: 'var(--ios-label-secondary)' }}
            >
              {usdtRate ? formatAmount(usdtRate, locale, 2) : '—'}
            </span>
          </div>

          <div
            className="mt-2 flex items-center gap-1 truncate text-[17.5px] leading-tight font-bold tracking-[-0.02em] tabular-nums"
            style={{
              color: isUsdtCopied
                ? 'var(--ios-green)'
                : 'var(--ios-label-primary)',
            }}
          >
            {isUsdtCopied ? (
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.8} />
            ) : null}
            <span className="truncate">{usdtDisplay}</span>
          </div>

          <div
            className="mt-0.5 truncate text-[11px] font-medium tabular-nums"
            style={{
              color: usdtSubHighlight
                ? 'var(--ios-green)'
                : 'var(--ios-label-secondary)',
            }}
          >
            {usdtSub}
          </div>
        </BentoCard>
      </div>

      {/* Tarjeta Veredicto "¿Qué te conviene?" */}
      {verdictTitle ? (
        <button
          type="button"
          disabled={!verdictCopyPlain}
          onClick={() => {
            if (verdictCopyPlain) {
              onCopy('cmp-verdict', verdictCopyDisplay, verdictCopyPlain);
            }
          }}
          aria-label={
            verdictCopyPlain
              ? `Copiar sugerencia: ${verdictCopyDisplay}`
              : verdictTitle
          }
          className="ios-press flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[16px] px-3.5 py-2.5 text-left disabled:cursor-default"
          style={{
            backgroundColor: 'var(--ios-green-soft)',
            border: '0.5px solid rgba(52, 199, 89, 0.28)',
          }}
        >
          <div className="min-w-0 flex-1">
            <div
              className="flex items-center gap-1.5 text-[12px] font-bold"
              style={{ color: 'var(--ios-green)' }}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              <span className="truncate">{verdictTitle}</span>
            </div>
            <div
              className="mt-0.5 text-[11.5px] leading-snug font-medium tabular-nums"
              style={{ color: 'var(--ios-label-primary)' }}
            >
              {verdictDetail}
            </div>
          </div>

          {verdictBadge ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold tabular-nums"
              style={{
                backgroundColor: 'var(--ios-surface)',
                color: 'var(--ios-green)',
                border: '0.5px solid var(--ios-separator)',
              }}
            >
              {isVerdictCopied ? (
                <Check className="h-3 w-3" strokeWidth={2.8} />
              ) : null}
              {verdictBadge}
            </span>
          ) : null}
        </button>
      ) : null}
    </div>
  );
}
