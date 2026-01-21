/**
 * 交易所数据服务
 * 提供 K 线数据获取的统一接口
 */

import { KlineData, Timeframe } from '@/types';
import { getAdapter, utils } from './exchanges';
import { KlineParams } from './exchanges/types';

export interface FetchKlineOptions {
  /** 开始时间（Unix 毫秒时间戳） */
  startTime?: number;
  /** 结束时间（Unix 毫秒时间戳） */
  endTime?: number;
  /** 数据条数限制（默认 500） */
  limit?: number;
  /** 是否自动补全缺失的 K 线数据（默认 false） */
  fillMissing?: boolean;
}

/**
 * 获取 K 线数据
 * @param symbol 交易对，如 "BTCUSDT"
 * @param exchangeId 交易所 ID，如 "binance-spot"
 * @param timeframe 时间周期
 * @param options 可选参数
 */
export async function fetchKlineData(
  symbol: string,
  exchangeId: string,
  timeframe: Timeframe,
  options: FetchKlineOptions = {}
): Promise<KlineData[]> {
  const { startTime, endTime, limit = 500, fillMissing = false } = options;
  
  const adapter = getAdapter(exchangeId);
  const params: KlineParams = {
    symbol,
    timeframe,
    startTime,
    endTime,
    limit,
  };

  let data = await adapter.fetchKlines(params);
  
  // 验证和清理数据：确保所有字段都是有效数字
  data = data
    .map(item => ({
      time: typeof item.time === 'string' ? parseInt(item.time, 10) : Number(item.time),
      open: Number(item.open) || 0,
      high: Number(item.high) || 0,
      low: Number(item.low) || 0,
      close: Number(item.close) || 0,
      volume: Number(item.volume) || 0,
    }))
    .filter(item => 
      !isNaN(item.time) && 
      item.time > 0 && 
      !isNaN(item.open) && 
      !isNaN(item.high) && 
      !isNaN(item.low) && 
      !isNaN(item.close)
    )
    .sort((a, b) => a.time - b.time); // 确保按时间升序排列

  // 如果需要补全缺失的 K 线数据
  if (fillMissing && data.length > 0) {
    data = utils.fillMissingKlines(data, timeframe, startTime, endTime);
  }
  
  return data;
}

// 重新导出工具函数
export { utils } from './exchanges';
