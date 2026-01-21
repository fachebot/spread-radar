import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1H', '4h': '4H', '1d': '1D', '1w': '1W', '1M': '1M'
};

/** OKX 现货适配器 */
export const okxSpot: ExchangeAdapter = {
  id: 'okx-spot',
  name: 'OKX',
  marketType: 'spot',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://www.okx.com/api/v5/public/instruments?instType=SPOT');
    const data = await res.json();
    if (data.code !== '0') throw new Error(data.msg);
    return data.data
      .filter((s: any) => s.quoteCcy === 'USDT' && s.state === 'live')
      .map((s: any) => ({ symbol: s.baseCcy + 'USDT', name: s.baseCcy }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const bar = TIMEFRAME_MAP[timeframe];
    const instId = symbol.replace('USDT', '-USDT');
    
    let url = `https://www.okx.com/api/v5/market/candles?instId=${instId}&bar=${bar}&limit=${limit}`;
    if (startTime) url += `&before=${startTime}`;
    if (endTime) url += `&after=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    if (data.code !== '0') throw new Error(data.msg);
    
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

/** OKX 合约适配器 */
export const okxFutures: ExchangeAdapter = {
  id: 'okx-futures',
  name: 'OKX',
  marketType: 'futures',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://www.okx.com/api/v5/public/instruments?instType=SWAP');
    const data = await res.json();
    if (data.code !== '0') throw new Error(data.msg);
    return data.data
      .filter((s: any) => s.settleCcy === 'USDT' && s.state === 'live')
      .map((s: any) => ({ symbol: s.ctValCcy + 'USDT', name: s.ctValCcy }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const bar = TIMEFRAME_MAP[timeframe];
    const instId = symbol.replace('USDT', '-USDT-SWAP');
    
    let url = `https://www.okx.com/api/v5/market/candles?instId=${instId}&bar=${bar}&limit=${limit}`;
    if (startTime) url += `&before=${startTime}`;
    if (endTime) url += `&after=${endTime}`;
    
    const res = await fetch(url);
    const data = await res.json();
    if (data.code !== '0') throw new Error(data.msg);
    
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
