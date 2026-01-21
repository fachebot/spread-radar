import { create } from 'zustand';
import { KlineData, SpreadData, Timeframe, Exchange, EXCHANGES, TOKENS } from '@/types';

interface ChartState {
  // 选择状态
  selectedToken: string;
  exchangeA: Exchange;
  exchangeB: Exchange;
  timeframe: Timeframe;
  
  // 数据状态
  klineDataA: KlineData[];
  klineDataB: KlineData[];
  spreadData: SpreadData[];
  
  // 加载状态
  isLoading: boolean;
  error: string | null;
  
  // 时间范围
  visibleRange: { from: number; to: number } | null;
  
  // 操作
  setSelectedToken: (token: string) => void;
  setExchangeA: (exchange: Exchange) => void;
  setExchangeB: (exchange: Exchange) => void;
  setTimeframe: (timeframe: Timeframe) => void;
  setKlineDataA: (data: KlineData[]) => void;
  setKlineDataB: (data: KlineData[]) => void;
  setSpreadData: (data: SpreadData[]) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setVisibleRange: (range: { from: number; to: number } | null) => void;
  
  // 计算差价
  calculateSpread: () => void;
}

export const useChartStore = create<ChartState>((set, get) => ({
  // 初始状态
  selectedToken: TOKENS[0].symbol,
  exchangeA: EXCHANGES[0], // Binance 现货
  exchangeB: EXCHANGES[1], // Binance 合约
  timeframe: '1h',
  
  klineDataA: [],
  klineDataB: [],
  spreadData: [],
  
  isLoading: false,
  error: null,
  visibleRange: null,
  
  // 设置函数
  setSelectedToken: (token) => set({ selectedToken: token }),
  setExchangeA: (exchange) => set({ exchangeA: exchange }),
  setExchangeB: (exchange) => set({ exchangeB: exchange }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setKlineDataA: (data) => set({ klineDataA: data }),
  setKlineDataB: (data) => set({ klineDataB: data }),
  setSpreadData: (data) => set({ spreadData: data }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setVisibleRange: (range) => set({ visibleRange: range }),
  
  // 计算差价百分比
  calculateSpread: () => {
    const { klineDataA, klineDataB } = get();

    if (klineDataA.length === 0 || klineDataB.length === 0) {
      set({ spreadData: [] });
      return;
    }

    // 创建时间索引映射
    const dataBMap = new Map<number, KlineData>();
    klineDataB.forEach(item => {
      dataBMap.set(item.time, item);
    });
    
    // 计算差价
    const spreadData: SpreadData[] = [];
    let matchedCount = 0;
    klineDataA.forEach(itemA => {
      const itemB = dataBMap.get(itemA.time);
      if (itemB) {
        matchedCount++;
        // 差价百分比 = (priceB - priceA) / priceB * 100
        const spread = ((itemB.close - itemA.close) / itemB.close) * 100;
        spreadData.push({
          time: itemA.time,
          spread: parseFloat(spread.toFixed(4)),
          priceA: itemA.close,
          priceB: itemB.close,
        });
      }
    });

    set({ spreadData });
  },
}));
