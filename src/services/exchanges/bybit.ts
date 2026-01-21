import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1', '5m': '5', '15m': '15', '30m': '30',
  '1h': '60', '4h': '240', '1d': 'D', '1w': 'W', '1M': 'M'
};

/** Bybit 现货适配器 */
export const bybitSpot: ExchangeAdapter = {
  id: 'bybit-spot',
  name: 'Bybit',
  marketType: 'spot',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://api.bybit.com/v5/market/instruments-info?category=spot');
    const data = await res.json();
    if (data.retCode !== 0) throw new Error(data.retMsg);
    return data.result.list
      .filter((s: any) => s.quoteCoin === 'USDT' && s.status === 'Trading')
      .map((s: any) => ({ symbol: s.symbol, name: s.baseCoin }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    
    let url = `https://api.bybit.com/v5/market/kline?category=spot&symbol=${symbol}&interval=${interval}&limit=${limit}`;
    if (startTime) url += `&start=${startTime}`;
    if (endTime) url += `&end=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    if (data.retCode !== 0) throw new Error(data.retMsg);
    
    const klines = data.result.list.map((item: any) => ({
      time: Math.floor(parseInt(item[0]) / 1000),
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]),
    }));
    
    return utils.sortByTime(klines);
  },
};

/** Bybit 合约适配器 */
export const bybitFutures: ExchangeAdapter = {
  id: 'bybit-futures',
  name: 'Bybit',
  marketType: 'futures',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://api.bybit.com/v5/market/instruments-info?category=linear');
    const data = await res.json();
    if (data.retCode !== 0) throw new Error(data.retMsg);
    return data.result.list
      .filter((s: any) => s.quoteCoin === 'USDT' && s.status === 'Trading')
      .map((s: any) => ({ symbol: s.symbol, name: s.baseCoin }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    
    let url = `https://api.bybit.com/v5/market/kline?category=linear&symbol=${symbol}&interval=${interval}&limit=${limit}`;
    if (startTime) url += `&start=${startTime}`;
    if (endTime) url += `&end=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    if (data.retCode !== 0) throw new Error(data.retMsg);
    
    const klines = data.result.list.map((item: any) => ({
      time: Math.floor(parseInt(item[0]) / 1000),
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]),
    }));
    
    return utils.sortByTime(klines);
  },
};
