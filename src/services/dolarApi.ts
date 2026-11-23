import type { ExchangeRate, RateKey } from '../types/currency';
import { fetchJsonWithTimeout } from './http';

const DOLAR_API_BASE = 'https://ve.dolarapi.com/v1';

interface DolarApiQuote {
  moneda?: string;
  fuente?: string;
  nombre?: string;
  compra?: number | null;
  venta?: number | null;
  promedio?: number | null;
  fechaActualizacion?: string;
}

export interface DolarApiResult {
  rates: Partial<Record<Extract<RateKey, 'bcv' | 'paralelo' | 'euro'>, ExchangeRate>>;
  errors: Partial<Record<Extract<RateKey, 'bcv' | 'paralelo' | 'euro'>, string>>;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function parseQuoteValue(quote: DolarApiQuote): number | null {
  if (isPositiveNumber(quote.promedio)) return quote.promedio;
  if (isPositiveNumber(quote.venta) && isPositiveNumber(quote.compra)) {
    return (quote.venta + quote.compra) / 2;
  }
  if (isPositiveNumber(quote.venta)) return quote.venta;
  if (isPositiveNumber(quote.compra)) return quote.compra;
  return null;
}

function errorMessage(reason: unknown): string {
  if (reason instanceof Error) return reason.message;
  return 'Error al consultar DolarApi';
}

export async function fetchDolarApiRates(
  signal?: AbortSignal,
): Promise<DolarApiResult> {
  const [dolaresRes, eurosRes] = await Promise.allSettled([
    fetchJsonWithTimeout<DolarApiQuote[]>(
      `${DOLAR_API_BASE}/dolares`,
      8500,
      signal,
    ),
    fetchJsonWithTimeout<DolarApiQuote[]>(
      `${DOLAR_API_BASE}/euros`,
      8500,
      signal,
    ),
  ]);

  const rates: DolarApiResult['rates'] = {};
  const errors: DolarApiResult['errors'] = {};
  const fallbackIso = new Date().toISOString();

  if (dolaresRes.status === 'fulfilled' && Array.isArray(dolaresRes.value)) {
    const oficial = dolaresRes.value.find((q) => q.fuente === 'oficial');
    const paralelo = dolaresRes.value.find((q) => q.fuente === 'paralelo');

    const bcvValue = oficial ? parseQuoteValue(oficial) : null;
    if (bcvValue !== null) {
      rates.bcv = {
        key: 'bcv',
        label: 'Dólar BCV',
        shortLabel: 'BCV',
        symbol: '$',
        vesPerUnit: bcvValue,
        source: 'dolarapi-oficial',
        sourceLabel: 'Oficial · BCV',
        updatedAt: oficial?.fechaActualizacion || fallbackIso,
      };
    } else {
      errors.bcv = 'Tasa BCV no disponible';
    }

    const paraleloValue = paralelo ? parseQuoteValue(paralelo) : null;
    if (paraleloValue !== null) {
      rates.paralelo = {
        key: 'paralelo',
        label: 'Dólar Paralelo',
        shortLabel: 'Paralelo',
        symbol: '$',
        vesPerUnit: paraleloValue,
        source: 'dolarapi-paralelo',
        sourceLabel: 'Promedio · DolarApi',
        updatedAt: paralelo?.fechaActualizacion || fallbackIso,
      };
    } else {
      errors.paralelo = 'Tasa paralela no disponible';
    }
  } else if (dolaresRes.status === 'rejected') {
    const msg = errorMessage(dolaresRes.reason);
    errors.bcv = msg;
    errors.paralelo = msg;
  } else {
    errors.bcv = 'Respuesta inválida de DolarApi';
    errors.paralelo = 'Respuesta inválida de DolarApi';
  }

  if (eurosRes.status === 'fulfilled' && Array.isArray(eurosRes.value)) {
    const euroOficial = eurosRes.value.find((q) => q.fuente === 'oficial');
    const euroValue = euroOficial ? parseQuoteValue(euroOficial) : null;

    if (euroValue !== null) {
      rates.euro = {
        key: 'euro',
        label: 'Euro BCV',
        shortLabel: 'Euro',
        symbol: '€',
        vesPerUnit: euroValue,
        source: 'dolarapi-euro-oficial',
        sourceLabel: 'Oficial · BCV',
        updatedAt: euroOficial?.fechaActualizacion || fallbackIso,
      };
    } else {
      errors.euro = 'Tasa Euro BCV no disponible';
    }
  } else if (eurosRes.status === 'rejected') {
    errors.euro = errorMessage(eurosRes.reason);
  } else {
    errors.euro = 'Respuesta inválida de DolarApi';
  }

  return { rates, errors };
}
