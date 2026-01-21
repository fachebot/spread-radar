import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w', '1M': '1M'
};

/**
 * Backpack 使用 USDC 作为报价货币
 * 我们统一转换为 USDT 格式以便与其他交易所做交集
 */

/** Backpack 现货适配器 */
export const backpackSpot: ExchangeAdapter = {
  id: 'backpack-spot',
  name: 'Backpack',
  marketType: 'spot',
  needsProxy: true, // Backpack 需要代理绕过 CORS
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await utils.fetchWithProxy('https://api.backpack.exchange/api/v1/markets');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    // 返回格式: [{ symbol: "SOL_USDC", baseSymbol: "SOL", quoteSymbol: "USDC", ... }, ...]
    return data
      .filter((m: any) => m.quoteSymbol === 'USDC' && !m.symbol.includes('_PERP'))
      .map((m: any) => ({ symbol: m.baseSymbol + 'USDT', name: m.baseSymbol }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    // Backpack 使用 USDC，将 BTCUSDT -> BTC_USDC
    const backpackSymbol = symbol.replace('USDT', '_USDC');
    
    // Backpack 需要 startTime 参数（Unix 秒）
    const start = startTime ? Math.floor(startTime / 1000) : Math.floor((Date.now() - 86400000 * 30) / 1000);
    let url = `https://api.backpack.exchange/api/v1/klines?symbol=${backpackSymbol}&interval=${interval}&startTime=${start}`;
    if (endTime) url += `&endTime=${Math.floor(endTime / 1000)}`;
    
    const res = await utils.fetchWithProxy(url);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    
    if (!Array.isArray(data) || data.length === 0) return [];
    
    // 检测数据格式
    const firstItem = data[0];
    const isObjectFormat = typeof firstItem === 'object' && 'startTime' in firstItem;
    
    const klines = data.map((item: any) => {
      if (isObjectFormat) {
        return {
          time: Math.floor(new Date(item.startTime).getTime() / 1000),
          open: parseFloat(item.open),
          high: parseFloat(item.high),
          low: parseFloat(item.low),
          close: parseFloat(item.close),
          volume: parseFloat(item.volume || '0'),
        };
      } else {
        // 数组格式: [startTime, open, high, low, close, volume, ...]
        return {
          time: Math.floor(parseInt(item[0]) / 1000),
          open: parseFloat(item[1]),
          high: parseFloat(item[2]),
          low: parseFloat(item[3]),
          close: parseFloat(item[4]),
          volume: parseFloat(item[5] || '0'),
        };
      }
    });
    
    return utils.sortByTime(klines);
  },
};

/** Backpack 合约适配器 */
export const backpackFutures: ExchangeAdapter = {
  id: 'backpack-futures',
  name: 'Backpack',
  marketType: 'futures',
  needsProxy: true,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await utils.fetchWithProxy('https://api.backpack.exchange/api/v1/markets');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    // 永续合约格式: SOL_USDC_PERP
    return data
      .filter((m: any) => m.symbol.includes('_PERP') && m.quoteSymbol === 'USDC')
      .map((m: any) => ({ symbol: m.baseSymbol + 'USDT', name: m.baseSymbol }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const interval = TIMEFRAME_MAP[timeframe];
    // Backpack 永续合约使用 USDC，将 BTCUSDT -> BTC_USDC_PERP
    const backpackSymbol = symbol.replace('USDT', '_USDC_PERP');
    
    const start = startTime ? Math.floor(startTime / 1000) : Math.floor((Date.now() - 86400000 * 30) / 1000);
    let url = `https://api.backpack.exchange/api/v1/klines?symbol=${backpackSymbol}&interval=${interval}&startTime=${start}`;
    if (endTime) url += `&endTime=${Math.floor(endTime / 1000)}`;
    
    const res = await utils.fetchWithProxy(url);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    
    if (!Array.isArray(data) || data.length === 0) return [];
    
    const firstItem = data[0];
    const isObjectFormat = typeof firstItem === 'object' && 'startTime' in firstItem;
    
    const klines = data.map((item: any) => {
      if (isObjectFormat) {
        return {
          time: Math.floor(new Date(item.startTime).getTime() / 1000),
          open: parseFloat(item.open),
          high: parseFloat(item.high),
          low: parseFloat(item.low),
          close: parseFloat(item.close),
          volume: parseFloat(item.volume || '0'),
        };
      } else {
        return {
          time: Math.floor(parseInt(item[0]) / 1000),
          open: parseFloat(item[1]),
          high: parseFloat(item[2]),
          low: parseFloat(item[3]),
          close: parseFloat(item[4]),
          volume: parseFloat(item[5] || '0'),
        };
      }
    });
    
    return utils.sortByTime(klines);
  },
};
