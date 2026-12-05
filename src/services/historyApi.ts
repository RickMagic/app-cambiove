import { fetchJsonWithTimeout } from './http';

const DOLAR_HISTORY_BASE = 'https://ve.dolarapi.com/v1/historicos/dolares';
const YADIO_VES_HISTORY_URL = 'https://api.yadio.io/hist/30/VES';
const HISTORY_CACHE_KEY = 'cuantove.history.v2';
const HISTORY_TTL_MS = 30 * 60 * 1000; // 30 minutos
const MAX_POINTS_STORED = 35;

export type HistorySeriesKey = 'oficial' | 'usdt' | 'paralelo';

export interface HistoryPoint {
  date: string; // YYYY-MM-DD
  value: number;
}

export interface RateHistorySnapshot {
  oficial: HistoryPoint[];
  usdt: HistoryPoint[];
  paralelo: HistoryPoint[];
  fetchedAt: string;
}

interface RawDolarApiHistoryItem {
  promedio?: number | null;
  compra?: number | null;
  venta?: number | null;
  fecha?: string;
}

interface RawYadioHistoryItem {
  date?: string; // MM/DD/YYYY
  rate?: number | null;
}

function normalizeDolarApiPoints(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw)) return [];

  const byDate = new Map<string, number>();

  for (const item of raw as RawDolarApiHistoryItem[]) {
    if (!item || typeof item.fecha !== 'string') continue;
    const val =
      typeof item.promedio === 'number' &&
      Number.isFinite(item.promedio) &&
      item.promedio > 0
        ? item.promedio
        : typeof item.venta === 'number' &&
            Number.isFinite(item.venta) &&
            item.venta > 0
          ? item.venta
          : null;
    if (val === null) continue;
    byDate.set(item.fecha.slice(0, 10), val);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-MAX_POINTS_STORED)
    .map(([date, value]) => ({ date, value }));
}

function parseYadioDateToIso(rawDate: string): string | null {
  // Formato de Yadio: "MM/DD/YYYY" -> "YYYY-MM-DD"
  const parts = rawDate.trim().split('/');
  if (parts.length !== 3) return null;
  const [mm, dd, yyyy] = parts;
  if (!yyyy || yyyy.length !== 4) return null;
  const month = mm.padStart(2, '0');
  const day = dd.padStart(2, '0');
  return `${yyyy}-${month}-${day}`;
}

function normalizeYadioPoints(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw)) return [];

  const byDate = new Map<string, number>();

  for (const item of raw as RawYadioHistoryItem[]) {
    if (!item || typeof item.date !== 'string') continue;
    if (
      typeof item.rate !== 'number' ||
      !Number.isFinite(item.rate) ||
      item.rate <= 0
    ) {
      continue;
    }
    const iso = parseYadioDateToIso(item.date);
    if (!iso) continue;
    byDate.set(iso, item.rate);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-MAX_POINTS_STORED)
    .map(([date, value]) => ({ date, value }));
}

function filterValidPoints(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (p): p is HistoryPoint =>
      Boolean(p) &&
      typeof p.date === 'string' &&
      typeof p.value === 'number' &&
      Number.isFinite(p.value) &&
      p.value > 0,
  );
}

export function loadCachedHistory(): RateHistorySnapshot | null {
  try {
    const raw = localStorage.getItem(HISTORY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RateHistorySnapshot>;
    if (!parsed || typeof parsed !== 'object') return null;

    const oficial = filterValidPoints(parsed.oficial);
    const usdt = filterValidPoints(parsed.usdt);
    const paralelo = filterValidPoints(parsed.paralelo);

    if (oficial.length === 0 && usdt.length === 0 && paralelo.length === 0) {
      return null;
    }

    return {
      oficial,
      usdt,
      paralelo,
      fetchedAt:
        typeof parsed.fetchedAt === 'string'
          ? parsed.fetchedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function isHistoryCacheFresh(
  snapshot: RateHistorySnapshot | null,
): boolean {
  if (!snapshot) return false;
  const ts = Date.parse(snapshot.fetchedAt);
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts < HISTORY_TTL_MS;
}

function saveCachedHistory(snapshot: RateHistorySnapshot): void {
  try {
    localStorage.setItem(HISTORY_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchRateHistory(
  signal?: AbortSignal,
): Promise<RateHistorySnapshot> {
  const cached = loadCachedHistory();

  const [oficialRes, usdtRes, paraleloRes] = await Promise.allSettled([
    fetchJsonWithTimeout<RawDolarApiHistoryItem[]>(
      `${DOLAR_HISTORY_BASE}/oficial`,
      10_000,
      signal,
    ),
    fetchJsonWithTimeout<RawYadioHistoryItem[]>(
      YADIO_VES_HISTORY_URL,
      10_000,
      signal,
    ),
    fetchJsonWithTimeout<RawDolarApiHistoryItem[]>(
      `${DOLAR_HISTORY_BASE}/paralelo`,
      10_000,
      signal,
    ),
  ]);

  const oficial =
    oficialRes.status === 'fulfilled'
      ? normalizeDolarApiPoints(oficialRes.value)
      : (cached?.oficial ?? []);

  const usdt =
    usdtRes.status === 'fulfilled'
      ? normalizeYadioPoints(usdtRes.value)
      : (cached?.usdt ?? []);

  const paralelo =
    paraleloRes.status === 'fulfilled'
      ? normalizeDolarApiPoints(paraleloRes.value)
      : (cached?.paralelo ?? []);

  const snapshot: RateHistorySnapshot = {
    oficial,
    usdt,
    paralelo,
    fetchedAt: new Date().toISOString(),
  };

  if (oficial.length > 0 || usdt.length > 0 || paralelo.length > 0) {
    saveCachedHistory(snapshot);
  }

  return snapshot;
}
