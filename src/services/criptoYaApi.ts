import type { ExchangeRate } from '../types/currency';
import { fetchJsonWithTimeout } from './http';

const CRIPTOYA_USDT_VES_URL =
  'https://criptoya.com/api/binancep2p/USDT/VES/100';

interface CriptoYaResponse {
  ask?: number;
  totalAsk?: number;
  bid?: number;
  totalBid?: number;
  time?: number;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export async function fetchUsdtRate(
  signal?: AbortSignal,
): Promise<ExchangeRate> {
  const data = await fetchJsonWithTimeout<CriptoYaResponse>(
    CRIPTOYA_USDT_VES_URL,
    8500,
    signal,
  );

  const ask = isPositiveNumber(data.ask)
    ? data.ask
    : isPositiveNumber(data.totalAsk)
      ? data.totalAsk
      : undefined;

  const bid = isPositiveNumber(data.bid)
    ? data.bid
    : isPositiveNumber(data.totalBid)
      ? data.totalBid
      : undefined;

  let vesPerUnit: number | null = null;
  if (ask !== undefined && bid !== undefined) {
    vesPerUnit = (ask + bid) / 2;
  } else if (ask !== undefined) {
    vesPerUnit = ask;
  } else if (bid !== undefined) {
    vesPerUnit = bid;
  }

  if (vesPerUnit === null) {
    throw new Error('Cotización USDT inválida');
  }

  const updatedAt =
    isPositiveNumber(data.time)
      ? new Date(data.time * 1000).toISOString()
      : new Date().toISOString();

  return {
    key: 'usdt',
    label: 'USDT',
    shortLabel: 'USDT',
    symbol: 'USDT',
    vesPerUnit,
    source: 'criptoya-binance-p2p',
    sourceLabel: 'Binance P2P · CriptoYa',
    updatedAt,
    ask,
    bid,
  };
}
