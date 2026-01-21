import { KlineData, Timeframe, Token, TIMEFRAME_MS } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

/**
 * Lighter - 只支持合约
 * API 文档: https://apidocs.lighter.xyz/
 */

const RESOLUTION_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1d', '1M': '1d' // 1w/1M 不支持
};

// Lighter 市场 ID 缓存 (symbol -> market_index)
let marketCache: Map<string, number> | null = null;

/** 获取 Lighter 市场 ID 映射 */
async function getMarketId(symbol: string): Promise<number> {
  if (!marketCache) {
    const res = await fetch('https://explorer.elliot.ai/api/markets');
    const data = await res.json();
    marketCache = new Map();
    const markets = Array.isArray(data) ? data : (data.markets || data.data || []);
    for (const m of markets) {
      if (m.symbol && m.market_index !== undefined) {
        marketCache.set(m.symbol, m.market_index);
      }
    }
  }
  
  // symbol 格式: BTCUSDT -> BTC
  const baseSymbol = symbol.replace('USDT', '');
  const marketId = marketCache.get(baseSymbol);
  if (marketId === undefined) {
    throw new Error(`Lighter market not found for symbol: ${baseSymbol}`);
  }
  return marketId;
}

/** Lighter 合约适配器 */
export const lighterFutures: ExchangeAdapter = {
  id: 'lighter-futures',
  name: 'Lighter',
  marketType: 'futures',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://explorer.elliot.ai/api/markets');
    const data = await res.json();
    const markets = Array.isArray(data) ? data : (data.markets || data.data || []);
    
    return markets
      .filter((m: any) => m.symbol)
      .map((m: any) => ({ symbol: m.symbol + 'USDT', name: m.symbol }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const resolution = RESOLUTION_MAP[timeframe];
    
    const end = endTime || Date.now();
    const start = startTime || (end - TIMEFRAME_MS[timeframe] * limit);
    
    const marketId = await getMarketId(symbol);
    const url = `https://mainnet.zklighter.elliot.ai/api/v1/candles?market_id=${marketId}&resolution=${resolution}&start_timestamp=${start}&end_timestamp=${end}&count_back=${limit}`;
    
    const res = await fetch(url);
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Lighter API error: ${res.status} - ${errorText}`);
    }
    
    const data = await res.json();
    
    // Lighter API 返回格式: { code: 0, r: "1h" (resolution), c: [...] (candles) }
    const candles = data.c || data.candles || data;
    if (!Array.isArray(candles) || candles.length === 0) return [];
    
    const firstItem = candles[0];
    const isArrayFormat = Array.isArray(firstItem);
    
    const klines = candles.map((item: any) => {
      if (isArrayFormat) {
        // 数组格式: [time, open, high, low, close, volume]
        return {
          time: Math.floor(item[0] / 1000),
          open: parseFloat(item[1] || '0'),
          high: parseFloat(item[2] || '0'),
          low: parseFloat(item[3] || '0'),
          close: parseFloat(item[4] || '0'),
          volume: parseFloat(item[5] || '0'),
        };
      } else {
        // 对象格式: { t, o, h, l, c, v }
        return {
          time: Math.floor((item.t || item.time || item.timestamp) / 1000),
          open: parseFloat(item.o || item.open || '0'),
          high: parseFloat(item.h || item.high || '0'),
          low: parseFloat(item.l || item.low || '0'),
          close: parseFloat(item.c || item.close || '0'),
          volume: parseFloat(item.v || item.volume || '0'),
        };
      }
    });
    
    return utils.sortByTime(klines);
  },
};
