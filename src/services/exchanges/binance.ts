import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w', '1M': '1M'
};

/** Binance 现货适配器 */
export const binanceSpot: ExchangeAdapter = {
  id: 'binance-spot',
  name: 'Binance',
  marketType: 'spot',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://api.binance.com/api/v3/exchangeInfo');
    const data = await res.json();
    return data.symbols
      .filter((s: any) => s.quoteAsset === 'USDT' && s.status === 'TRADING')
      .map((s: any) => ({ symbol: s.symbol, name: s.baseAsset }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    
    let url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
    if (startTime) url += `&startTime=${startTime}`;
    if (endTime) url += `&endTime=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    
    // Binance 格式: [[openTime, open, high, low, close, volume, ...], ...]
    const klines = data.map((item: any) => ({
      time: Math.floor(item[0] / 1000),
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]),
    }));
    
    return utils.sortByTime(klines);
  },
};

/** Binance 合约适配器 */
export const binanceFutures: ExchangeAdapter = {
  id: 'binance-futures',
  name: 'Binance',
  marketType: 'futures',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://fapi.binance.com/fapi/v1/exchangeInfo');
    const data = await res.json();
    return data.symbols
      .filter((s: any) => s.quoteAsset === 'USDT' && s.status === 'TRADING')
      .map((s: any) => ({ symbol: s.symbol, name: s.baseAsset }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    
    let url = `https://fapi.binance.com/fapi/v1/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
    if (startTime) url += `&startTime=${startTime}`;
    if (endTime) url += `&endTime=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    
    const klines = data.map((item: any) => ({
      time: Math.floor(item[0] / 1000),
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]),
    }));
    
    return utils.sortByTime(klines);
  },
};
