import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w', '1M': '30d'
};

/** Gate.io 现货适配器 */
export const gateSpot: ExchangeAdapter = {
  id: 'gate-spot',
  name: 'Gate.io',
  marketType: 'spot',
  needsProxy: true, // Gate.io 需要代理绕过 CORS
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await utils.fetchWithProxy('https://api.gateio.ws/api/v4/spot/currency_pairs');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data
      .filter((s: any) => s.quote === 'USDT' && s.trade_status === 'tradable')
      .map((s: any) => ({ symbol: s.base + 'USDT', name: s.base }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    const currencyPair = symbol.replace('USDT', '_USDT');
    
    let url = `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${currencyPair}&interval=${interval}&limit=${limit}`;
    if (startTime) url += `&from=${Math.floor(startTime / 1000)}`;
    if (endTime) url += `&to=${Math.floor(endTime / 1000)}`;
    
    const res = await utils.fetchWithProxy(url);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    
    // Gate.io 格式: [timestamp, volume, close, high, low, open, ...]
    const klines = data
      .map((item: any) => {
        const time = typeof item[0] === 'string' ? parseInt(item[0], 10) : Number(item[0]);
        return {
          time: isNaN(time) ? 0 : time,
          open: parseFloat(item[5]) || 0,
          high: parseFloat(item[3]) || 0,
          low: parseFloat(item[4]) || 0,
          close: parseFloat(item[2]) || 0,
          volume: parseFloat(item[1]) || 0,
        };
      })
      .filter((item: any) => item.time > 0); // 过滤掉无效时间

    return utils.sortByTime(klines);
  },
};

/** Gate.io 合约适配器 */
export const gateFutures: ExchangeAdapter = {
  id: 'gate-futures',
  name: 'Gate.io',
  marketType: 'futures',
  needsProxy: true,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await utils.fetchWithProxy('https://api.gateio.ws/api/v4/futures/usdt/contracts');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data
      .filter((s: any) => !s.in_delisting)
      .map((s: any) => ({ symbol: s.name.replace('_USDT', 'USDT'), name: s.name.replace('_USDT', '') }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    const contract = symbol.replace('USDT', '_USDT');

    let url = `https://api.gateio.ws/api/v4/futures/usdt/candlesticks?contract=${contract}&interval=${interval}&limit=${limit}`;
    if (startTime) url += `&from=${Math.floor(startTime / 1000)}`;
    if (endTime) url += `&to=${Math.floor(endTime / 1000)}`;
    
    let res: Response;
    let data: any;
    try {
      res = await utils.fetchWithProxy(url);
      data = await res.json();


      if (data.error) throw new Error(data.error);
    } catch (error: any) {
      throw error;
    }

    const klines = data
      .map((item: any) => {
        // Gate.io 合约API使用对象格式: {t: timestamp, o: open, h: high, l: low, c: close, v: volume}
        if (typeof item === 'object' && item !== null && !Array.isArray(item)) {
          const time = typeof item.t === 'string' ? parseInt(item.t, 10) : Number(item.t);
          return {
            time: isNaN(time) ? 0 : time,
            open: parseFloat(item.o) || 0,
            high: parseFloat(item.h) || 0,
            low: parseFloat(item.l) || 0,
            close: parseFloat(item.c) || 0,
            volume: parseFloat(item.v) || 0,
          };
        }
        // 兼容旧的数组格式（现货API）
        else if (Array.isArray(item)) {
          const time = typeof item[0] === 'string' ? parseInt(item[0], 10) : Number(item[0]);
          return {
            time: isNaN(time) ? 0 : time,
            open: parseFloat(item[5]) || 0,
            high: parseFloat(item[3]) || 0,
            low: parseFloat(item[4]) || 0,
            close: parseFloat(item[2]) || 0,
            volume: parseFloat(item[1]) || 0,
          };
        }
        // 无效格式
        else {
          return {
            time: 0,
            open: 0,
            high: 0,
            low: 0,
            close: 0,
            volume: 0,
          };
        }
      })
      .filter((item: any) => item.time > 0); // 过滤掉无效时间

    const sorted = utils.sortByTime(klines);
    
    return sorted;
  },
};
