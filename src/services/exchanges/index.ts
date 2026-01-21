/**
 * 交易所适配器注册中心
 * 统一管理所有支持的交易所
 */

import { ExchangeAdapter } from './types';
import { binanceSpot, binanceFutures } from './binance';
import { bybitSpot, bybitFutures } from './bybit';
import { bitgetSpot, bitgetFutures } from './bitget';
import { gateSpot, gateFutures } from './gate';
import { okxSpot, okxFutures } from './okx';
import { backpackSpot, backpackFutures } from './backpack';
import { hyperliquidFutures } from './hyperliquid';
import { asterFutures } from './aster';
import { lighterFutures } from './lighter';

// 所有适配器列表
const adapters: ExchangeAdapter[] = [
  // Binance
  binanceSpot,
  binanceFutures,
  // Bybit
  bybitSpot,
  bybitFutures,
  // Bitget
  bitgetSpot,
  bitgetFutures,
  // Gate.io
  gateSpot,
  gateFutures,
  // OKX
  okxSpot,
  okxFutures,
  // Backpack
  backpackSpot,
  backpackFutures,
  // Hyperliquid
  hyperliquidFutures,
  // Aster
  asterFutures,
  // Lighter
  lighterFutures,
];

// 适配器映射表 (exchangeId -> adapter)
const adapterMap = new Map<string, ExchangeAdapter>(
  adapters.map(adapter => [adapter.id, adapter])
);

/**
 * 获取交易所适配器
 */
export function getAdapter(exchangeId: string): ExchangeAdapter {
  const adapter = adapterMap.get(exchangeId);
  if (!adapter) {
    throw new Error(`Unsupported exchange: ${exchangeId}`);
  }
  return adapter;
}

/**
 * 获取所有支持的交易所 ID
 */
export function getAllExchangeIds(): string[] {
  return adapters.map(a => a.id);
}

/**
 * 获取所有适配器
 */
export function getAllAdapters(): ExchangeAdapter[] {
  return [...adapters];
}

// 导出类型
export type { ExchangeAdapter } from './types';
export { utils } from './types';
