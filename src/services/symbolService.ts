/**
 * 交易对服务
 * 提供交易对列表获取和交集计算的统一接口
 */

import { Token } from '@/types';
import { getAdapter } from './exchanges';

// 交易对缓存
const symbolCache = new Map<string, Token[]>();

/**
 * 获取交易所支持的交易对列表
 * @param exchangeId 交易所 ID
 */
export async function fetchExchangeSymbols(exchangeId: string): Promise<Token[]> {
  // 检查缓存
  if (symbolCache.has(exchangeId)) {
    return symbolCache.get(exchangeId)!;
  }

  try {
    const adapter = getAdapter(exchangeId);
    const symbols = await adapter.fetchSymbols();
    symbolCache.set(exchangeId, symbols);
    return symbols;
  } catch (error) {
    console.error(`Failed to fetch symbols from ${exchangeId}:`, error);
    throw error;
  }
}

/**
 * 获取两个交易所的共同交易对
 * @param exchangeIdA 交易所 A 的 ID
 * @param exchangeIdB 交易所 B 的 ID
 */
export async function getCommonSymbols(
  exchangeIdA: string,
  exchangeIdB: string
): Promise<Token[]> {
  try {
    const [symbolsA, symbolsB] = await Promise.all([
      fetchExchangeSymbols(exchangeIdA),
      fetchExchangeSymbols(exchangeIdB),
    ]);

    // 计算交集
    const symbolSetB = new Set(symbolsB.map(s => s.symbol));
    const commonSymbols = symbolsA.filter(s => symbolSetB.has(s.symbol));

    // 按优先级排序（主流币优先）
    const priorityCoins = ['BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'DOGE', 'ADA', 'AVAX', 'DOT', 'LINK'];
    return commonSymbols.sort((a, b) => {
      const aIdx = priorityCoins.findIndex(c => a.symbol.startsWith(c));
      const bIdx = priorityCoins.findIndex(c => b.symbol.startsWith(c));
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
      if (aIdx !== -1) return -1;
      if (bIdx !== -1) return 1;
      return a.symbol.localeCompare(b.symbol);
    });
  } catch (error) {
    console.error('Failed to get common symbols:', error);
    return [];
  }
}

/**
 * 清除交易对缓存
 */
export function clearSymbolCache(): void {
  symbolCache.clear();
}
