import { useId, useMemo, useRef, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type {
  HistoryPoint,
  HistorySeriesKey,
  RateHistorySnapshot,
} from '../../services';
import type { NumberLocale } from '../../types/currency';
import { formatAmount } from '../../utils/format';
import { BentoCard } from './BentoCard';

export interface RateTrendCardProps {
  history: RateHistorySnapshot | null;
  isLoading: boolean;
  locale: NumberLocale;
  liveUsdtRate?: number;
  onScrubStep?: () => void;
}

type RangeDays = 7 | 30;

const CHART_W = 320;
const CHART_H = 74;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 8;

const SERIES_META: Record<
  HistorySeriesKey,
  { label: string; ariaName: string; color: string; sourceText: string }
> = {
  oficial: {
    label: 'BCV',
    ariaName: 'Dólar BCV',
    color: 'var(--ios-blue)',
    sourceText: 'dolarapi.com',
  },
  usdt: {
    label: 'USDT',
    ariaName: 'USDT P2P',
    color: 'var(--ios-green)',
    sourceText: 'yadio.io · P2P',
  },
  paralelo: {
    label: 'Paralelo',
    ariaName: 'Dólar Paralelo',
    color: 'var(--ios-orange)',
    sourceText: 'dolarapi.com',
  },
};

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('es-VE', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${midX} ${p0.y.toFixed(2)}, ${midX} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function RateTrendCard({
  history,
  isLoading,
  locale,
  liveUsdtRate,
  onScrubStep,
}: RateTrendCardProps) {
  const gradientId = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [series, setSeries] = useState<HistorySeriesKey>('oficial');
  const [range, setRange] = useState<RangeDays>(7);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lastIndexRef = useRef<number | null>(null);

  const points: HistoryPoint[] = useMemo(() => {
    const raw =
      series === 'oficial'
        ? (history?.oficial ?? [])
        : series === 'usdt'
          ? (history?.usdt ?? [])
          : (history?.paralelo ?? []);

    if (raw.length === 0) return [];
    const sliced = raw.slice(-range);

    // En la serie USDT, reflejar la cotización P2P más reciente en el punto final
    if (
      series === 'usdt' &&
      liveUsdtRate &&
      Number.isFinite(liveUsdtRate) &&
      liveUsdtRate > 0 &&
      sliced.length > 0
    ) {
      const copy = [...sliced];
      copy[copy.length - 1] = {
        ...copy[copy.length - 1],
        value: liveUsdtRate,
      };
      return copy;
    }

    return sliced;
  }, [history, liveUsdtRate, range, series]);

  const metrics = useMemo(() => {
    if (points.length < 2) return null;

    const values = points.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const first = values[0];
    const last = values[values.length - 1];
    const deltaPct = first > 0 ? ((last - first) / first) * 100 : 0;

    const span = max - min || max * 0.01 || 1;
    const usableW = CHART_W - PAD_X * 2;
    const usableH = CHART_H - PAD_TOP - PAD_BOTTOM;

    const coords = points.map((pt, idx) => {
      const x = PAD_X + (idx / (points.length - 1)) * usableW;
      const y = PAD_TOP + (1 - (pt.value - min) / span) * usableH;
      return { x, y, point: pt };
    });

    const linePath = buildSmoothPath(coords);
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${CHART_H} L ${coords[0].x.toFixed(2)} ${CHART_H} Z`;

    return { min, max, first, last, deltaPct, coords, linePath, areaPath };
  }, [points]);

  if (isLoading && !metrics) {
    return (
      <BentoCard variant="solid" radius="lg" className="p-3.5">
        <div className="flex items-center justify-between">
          <div className="ios-skeleton h-5 w-36 rounded-full" />
          <div className="ios-skeleton h-5 w-16 rounded-full" />
        </div>
        <div className="ios-skeleton mt-3 h-[74px] w-full rounded-[12px]" />
        <div className="mt-2.5 flex justify-between">
          <div className="ios-skeleton h-3 w-20 rounded-full" />
          <div className="ios-skeleton h-3 w-20 rounded-full" />
        </div>
      </BentoCard>
    );
  }

  if (!metrics) return null;

  const meta = SERIES_META[series];
  const strokeColor = meta.color;
  const isUp = metrics.deltaPct >= 0;

  const inspected =
    activeIndex !== null && metrics.coords[activeIndex]
      ? metrics.coords[activeIndex]
      : metrics.coords[metrics.coords.length - 1];

  const updateScrubFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || metrics.coords.length === 0) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (metrics.coords.length - 1));
    if (idx !== lastIndexRef.current) {
      lastIndexRef.current = idx;
      setActiveIndex(idx);
      onScrubStep?.();
    }
  };

  const clearScrub = () => {
    lastIndexRef.current = null;
    setActiveIndex(null);
  };

  const formattedDelta = `${isUp ? '+' : ''}${formatAmount(metrics.deltaPct, locale, 2)}%`;

  return (
    <section className="flex flex-col gap-1.5 pt-0.5">
      <div className="flex items-center justify-between px-1">
        <span
          className="text-[11.5px] font-semibold tracking-wide uppercase"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          Tendencia
        </span>
        <span
          className="text-[11px] font-medium"
          style={{ color: 'var(--ios-label-tertiary)' }}
        >
          Desliza para ver días
        </span>
      </div>

      <BentoCard variant="solid" radius="lg" className="px-3.5 pt-3 pb-2.5">
        {/* Cabecera: selector BCV / USDT / Paralelo + rango 7D / 30D */}
        <div className="flex items-center justify-between gap-1.5">
          <div
            className="inline-flex rounded-[9px] p-[2px]"
            style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
          >
            {(['oficial', 'usdt', 'paralelo'] as const).map((key) => {
              const active = series === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSeries(key);
                    clearScrub();
                    onScrubStep?.();
                  }}
                  className="ios-press cursor-pointer rounded-[7px] border-0 px-2 py-0.5 text-[11px] font-semibold"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--ios-segmented-thumb)',
                          color: 'var(--ios-label-primary)',
                          boxShadow: 'var(--ios-segmented-thumb-shadow)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--ios-label-secondary)',
                        }
                  }
                >
                  {SERIES_META[key].label}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums"
              style={{
                backgroundColor: isUp
                  ? 'var(--ios-orange-soft)'
                  : 'var(--ios-green-soft)',
                color: isUp ? 'var(--ios-orange)' : 'var(--ios-green)',
              }}
            >
              {isUp ? (
                <TrendingUp className="h-3 w-3" strokeWidth={2.4} />
              ) : (
                <TrendingDown className="h-3 w-3" strokeWidth={2.4} />
              )}
              {formattedDelta}
            </span>

            <div
              className="inline-flex rounded-[9px] p-[2px]"
              style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
            >
              {([7, 30] as const).map((days) => {
                const active = range === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => {
                      setRange(days);
                      clearScrub();
                      onScrubStep?.();
                    }}
                    className="ios-press cursor-pointer rounded-[7px] border-0 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--ios-segmented-thumb)',
                            color: 'var(--ios-label-primary)',
                            boxShadow: 'var(--ios-segmented-thumb-shadow)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            color: 'var(--ios-label-secondary)',
                          }
                    }
                  >
                    {days}D
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Valor actual o punto inspeccionado */}
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[19px] font-bold tracking-tight tabular-nums">
              Bs {formatAmount(inspected.point.value, locale, 2)}
            </span>
            <span
              className="text-[11.5px] font-medium"
              style={{ color: 'var(--ios-label-secondary)' }}
            >
              · {formatShortDate(inspected.point.date)}
            </span>
          </div>
          <span
            className="text-[11px] font-medium"
            style={{ color: 'var(--ios-label-tertiary)' }}
          >
            {meta.sourceText}
          </span>
        </div>

        {/* Gráfica SVG interactiva estilo Apple Stocks */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`Tendencia ${meta.ariaName} últimos ${range} días`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            updateScrubFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'mouse') {
              updateScrubFromClientX(e.clientX);
            }
          }}
          onPointerUp={clearScrub}
          onPointerCancel={clearScrub}
          onPointerLeave={clearScrub}
          className="mt-1 h-[70px] w-full cursor-crosshair overflow-visible select-none"
          style={{ touchAction: 'pan-y' }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          <path d={metrics.areaPath} fill={`url(#${gradientId})`} />

          <path
            d={metrics.linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />

          {/* Línea guía vertical al inspeccionar */}
          {activeIndex !== null ? (
            <line
              x1={inspected.x}
              y1={PAD_TOP - 2}
              x2={inspected.x}
              y2={CHART_H}
              stroke={strokeColor}
              strokeWidth="1"
              strokeDasharray="2.5 2.5"
              strokeOpacity="0.55"
              vectorEffect="non-scaling-stroke"
            />
          ) : null}

          <circle
            cx={inspected.x}
            cy={inspected.y}
            r="4"
            fill={strokeColor}
            stroke="var(--ios-surface)"
            strokeWidth="2"
          />
        </svg>

        {/* Mínimo y máximo del periodo */}
        <div
          className="mt-1 flex items-center justify-between text-[11px] font-medium tabular-nums"
          style={{ color: 'var(--ios-label-secondary)' }}
        >
          <span>Mín Bs {formatAmount(metrics.min, locale, 2)}</span>
          <span>Máx Bs {formatAmount(metrics.max, locale, 2)}</span>
        </div>
      </BentoCard>
    </section>
  );
}
