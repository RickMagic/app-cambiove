import type { NumberLocale } from '../types/currency';

export function formatAmount(
  value: number,
  locale: NumberLocale = 'es-VE',
  decimals: number = 2,
): string {
  if (!Number.isFinite(value)) return '0,00';

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSpreadPercent(
  baseRate: number,
  compareRate: number,
  locale: NumberLocale = 'es-VE',
): string | null {
  if (
    !Number.isFinite(baseRate) ||
    !Number.isFinite(compareRate) ||
    baseRate <= 0
  ) {
    return null;
  }

  const spread = ((compareRate - baseRate) / baseRate) * 100;
  const sign = spread >= 0 ? '+' : '';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(spread);
  return `${sign}${formatted}%`;
}

export function formatRelativeTime(
  isoDate: string | null | undefined,
  nowMs: number = Date.now(),
): string {
  if (!isoDate) return 'Sin datos';

  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return 'Actualizado';

  const diffSeconds = Math.max(0, Math.floor((nowMs - parsed) / 1000));

  if (diffSeconds < 45) return 'Ahora';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `Hace ${diffMinutes} min`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ayer';
  return `Hace ${diffDays} días`;
}

export function formatShortDateTime(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('es-VE', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
