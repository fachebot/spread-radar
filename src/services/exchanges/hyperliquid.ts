import { KlineData, Timeframe, Token, TIMEFRAME_MS } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

/**
 * Hyperliquid - 只支持合约
 * API 文档: https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api
 */

// Hyperliquid 支持的时间周期
const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w', '1M': '1M'
};

/** Hyperliquid 合约适配器 */
export const hyperliquidFutures: ExchangeAdapter = {
  id: 'hyperliquid-futures',
  name: 'Hyperliquid',
  marketType: 'futures',
  needsProxy: false,
  
  async fetchSymbols(): Promise<Token[]> {
    const res = await fetch('https://api.hyperliquid.xyz/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'meta' }),
    });
    const data = await res.json();
    // 返回格式: { universe: [{ name: "BTC", ... }, ...] }
    return data.universe.map((s: any) => ({ symbol: s.name + 'USDT', name: s.name }));
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    const { symbol, timeframe, startTime, endTime, limit = 500 } = params;
    const coin = symbol.replace('USDT', '');
    const interval = TIMEFRAME_MAP[timeframe];
    
    const end = endTime || Date.now();
    const start = startTime || (end - TIMEFRAME_MS[timeframe] * limit);
    
    const res = await fetch('https://api.hyperliquid.xyz/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'candleSnapshot',
        req: { coin, interval, startTime: start, endTime: end },
      }),
    });
    
    const data = await res.json();
    if (!Array.isArray(data)) {
      throw new Error('Hyperliquid API error: invalid response');
    }
    
    // 返回格式: [{ t: openTimeMs, o, h, l, c, v, ... }, ...]
    const klines = data.map((item: any) => ({
      time: Math.floor(item.t / 1000),
      open: parseFloat(item.o),
      high: parseFloat(item.h),
      low: parseFloat(item.l),
      close: parseFloat(item.c),
      volume: parseFloat(item.v),
    }));
    
    return utils.sortByTime(klines);
  },
};
