import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

// Bitget 现货和合约使用不同的时间周期格式
const SPOT_TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1min', '5m': '5min', '15m': '15min', '30m': '30min',
  '1h': '1h', '4h': '4h', '1d': '1day', '1w': '1week', '1M': '1M'
};

const FUTURES_TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1H', '4h': '4H', '1d': '1D', '1w': '1W', '1M': '1M'
};

/** Bitget 现货适配器 */
export const bitgetSpot: ExchangeAdapter = {
  id: 'bitget-spot',
  name: 'Bitget',
  marketType: 'spot',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://api.bitget.com/api/v2/spot/public/symbols');
    const data = await res.json();
    if (data.code !== '00000') throw new Error(data.msg);
    return data.data
      .filter((s: any) => s.quoteCoin === 'USDT' && s.status === 'online')
      .map((s: any) => ({ symbol: s.symbol, name: s.baseCoin }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const granularity = SPOT_TIMEFRAME_MAP[timeframe];
    
    let url = `https://api.bitget.com/api/v2/spot/market/candles?symbol=${symbol}&granularity=${granularity}&limit=${limit}`;
    if (startTime) url += `&startTime=${startTime}`;
    if (endTime) url += `&endTime=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    if (data.code !== '00000') throw new Error(data.msg);
    
    const klines = data.data.map((item: any) => ({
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

/** Bitget 合约适配器 */
export const bitgetFutures: ExchangeAdapter = {
  id: 'bitget-futures',
  name: 'Bitget',
  marketType: 'futures',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://api.bitget.com/api/v2/mix/market/contracts?productType=USDT-FUTURES');
    const data = await res.json();
    if (data.code !== '00000') throw new Error(data.msg);
    return data.data
      .filter((s: any) => s.quoteCoin === 'USDT')
      .map((s: any) => ({ symbol: s.symbol, name: s.baseCoin }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const granularity = FUTURES_TIMEFRAME_MAP[timeframe];
    
    let url = `https://api.bitget.com/api/v2/mix/market/candles?productType=USDT-FUTURES&symbol=${symbol}&granularity=${granularity}&limit=${limit}`;
    if (startTime) url += `&startTime=${startTime}`;
    if (endTime) url += `&endTime=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    if (data.code !== '00000') throw new Error(data.msg);
    
    const klines = data.data.map((item: any) => ({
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
