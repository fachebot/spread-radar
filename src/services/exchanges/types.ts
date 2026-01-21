import { KlineData, Timeframe, Token, TIMEFRAME_MS } from '@/types';

/**
 * K 线查询参数
 */
export interface KlineParams {
  /** 交易对，如 "BTCUSDT" */
  symbol: string;
  /** 时间周期 */
  timeframe: Timeframe;
  /** 开始时间（Unix 毫秒时间戳） */
  startTime?: number;
  /** 结束时间（Unix 毫秒时间戳） */
  endTime?: number;
  /** 数据条数限制（默认 500） */
  limit?: number;
}

/**
 * 交易所适配器接口
 * 每个交易所实现此接口以提供统一的数据访问方式
 */
export interface ExchangeAdapter {
  /** 交易所 ID，如 'binance-spot', 'binance-futures' */
  readonly id: string;
  
  /** 交易所名称 */
  readonly name: string;
  
  /** 市场类型：现货或合约 */
  readonly marketType: 'spot' | 'futures';
  
  /** 是否需要代理（用于绕过 CORS） */
  readonly needsProxy: boolean;
  
  /** 获取支持的交易对列表 */
  fetchSymbols(): Promise<Token[]>;
  
  /** 获取 K 线数据 */
  fetchKlines(params: KlineParams): Promise<KlineData[]>;
}

/**
 * 交易所配置
 */
export interface ExchangeConfig {
  /** 基础 URL */
  baseUrl: string;
  
  /** 获取交易对列表的端点 */
  symbolsEndpoint: string;
  
  /** 获取 K 线数据的端点 */
  klinesEndpoint: string;
  
  /** 时间周期参数映射 */
  timeframeMap: Record<Timeframe, string>;
  
  /** 报价货币（默认 USDT） */
  quoteCurrency?: string;
}

/**
 * 标准化的 K 线原始数据格式
 */
export interface RawKlineData {
  time: number;      // 时间戳（毫秒）
  open: string;      // 开盘价
  high: string;      // 最高价
  low: string;       // 最低价
  close: string;     // 收盘价
  volume: string;    // 成交量
}

/**
 * 通用工具函数
 */
export const utils = {
  /** 解析 K 线数据并转换为标准格式 */
  parseKline(raw: RawKlineData): KlineData {
    return {
      time: Math.floor(raw.time / 1000), // 转换为秒
      open: parseFloat(raw.open),
      high: parseFloat(raw.high),
      low: parseFloat(raw.low),
      close: parseFloat(raw.close),
      volume: parseFloat(raw.volume),
    };
  },
  
  /** 确保数据按时间升序排列 */
  sortByTime(data: KlineData[]): KlineData[] {
    return [...data].sort((a, b) => a.time - b.time);
  },
  
  /** 通过代理请求 */
  async fetchWithProxy(url: string): Promise<Response> {
    return fetch(`/api/proxy?url=${encodeURIComponent(url)}`);
  },
  
  /** 获取默认的开始时间（基于 limit 和 timeframe 计算） */
  getDefaultStartTime(timeframe: Timeframe, limit: number = 500): number {
    return Date.now() - TIMEFRAME_MS[timeframe] * limit;
  },
  
  /** 补全 K 线数据中的缺失时间点 */
  fillMissingKlines(data: KlineData[], timeframe: Timeframe, startTime?: number, endTime?: number): KlineData[] {
    if (data.length === 0) return [];
    
    const sorted = utils.sortByTime(data);
    const intervalSec = TIMEFRAME_MS[timeframe] / 1000; // 转换为秒
    
    // 确定起止时间
    const start = startTime ? Math.floor(startTime / 1000) : sorted[0].time;
    const end = endTime ? Math.floor(endTime / 1000) : sorted[sorted.length - 1].time;
    
    // 创建时间到数据的映射
    const dataMap = new Map<number, KlineData>();
    for (const kline of sorted) {
      // 对齐到时间周期
      const alignedTime = Math.floor(kline.time / intervalSec) * intervalSec;
      dataMap.set(alignedTime, kline);
    }
    
    // 填充缺失的数据点
    const result: KlineData[] = [];
    let lastKline: KlineData | null = null;
    
    for (let t = Math.floor(start / intervalSec) * intervalSec; t <= end; t += intervalSec) {
      const existing = dataMap.get(t);
      if (existing) {
        result.push(existing);
        lastKline = existing;
      } else if (lastKline) {
        // 使用前一个 K 线的收盘价填充
        result.push({
          time: t,
          open: lastKline.close,
          high: lastKline.close,
          low: lastKline.close,
          close: lastKline.close,
          volume: 0,
        });
      }
    }
    
    return result;
  },
};

// 类型已在上面声明时导出
