'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useChartStore } from '@/store/chartStore';
import { EXCHANGES, TOKENS, TIMEFRAME_OPTIONS } from '@/types';
import { fetchKlineData } from '@/services/exchangeDataService';
import { ExchangeSelector } from '@/components/selectors/ExchangeSelector';
import { SymbolSelector } from '@/components/selectors/SymbolSelector';
import { TimeframeSelector } from '@/components/selectors/TimeframeSelector';
import { KlineChart } from '@/components/charts/KlineChart';
import { SpreadChart } from '@/components/charts/SpreadChart';
import { ChartSkeleton } from '@/components/charts/ChartSkeleton';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  const {
    selectedToken,
    exchangeA,
    exchangeB,
    timeframe,
    klineDataA,
    klineDataB,
    spreadData,
    isLoading,
    setSelectedToken,
    setExchangeA,
    setExchangeB,
    setTimeframe,
    setKlineDataA,
    setKlineDataB,
    setIsLoading,
    calculateSpread,
  } = useChartStore();

  const [crosshairTime, setCrosshairTime] = useState<number | null>(null);
  const [syncedRange, setSyncedRange] = useState<{ from: number; to: number } | null>(null);
  const lastUpdateSourceRef = useRef<string | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 从URL参数初始化配置
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);

    // 解析交易所A参数
    const exchangeAId = urlParams.get('exchangeA') || urlParams.get('exA');
    if (exchangeAId) {
      const exchangeA = EXCHANGES.find(ex => ex.id === exchangeAId);
      if (exchangeA) {
        setExchangeA(exchangeA);
      }
    }

    // 解析交易所B参数
    const exchangeBId = urlParams.get('exchangeB') || urlParams.get('exB');
    if (exchangeBId) {
      const exchangeB = EXCHANGES.find(ex => ex.id === exchangeBId);
      if (exchangeB) {
        setExchangeB(exchangeB);
      }
    }

    // 解析代币参数
    const symbol = urlParams.get('symbol') || urlParams.get('token');
    if (symbol) {
      const token = TOKENS.find(t => t.symbol === symbol.toUpperCase());
      if (token) {
        setSelectedToken(token.symbol);
      }
    }

    // 解析时间周期参数
    const timeframe = urlParams.get('timeframe') || urlParams.get('tf');
    if (timeframe) {
      const validTimeframe = TIMEFRAME_OPTIONS.find(tf => tf.value === timeframe);
      if (validTimeframe) {
        setTimeframe(validTimeframe.value);
      }
    }
  }, [setExchangeA, setExchangeB, setSelectedToken, setTimeframe]);

  // 加载数据
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [dataA, dataB] = await Promise.all([
        fetchKlineData(selectedToken, exchangeA.id, timeframe),
        fetchKlineData(selectedToken, exchangeB.id, timeframe),
      ]);

      setKlineDataA(dataA);
      setKlineDataB(dataB);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedToken, exchangeA.id, exchangeB.id, timeframe, setIsLoading, setKlineDataA, setKlineDataB]);

  // 初始加载和参数变化时重新加载
  useEffect(() => {
    loadData();
  }, [loadData]);

  // 计算差价
  useEffect(() => {
    calculateSpread();
  }, [klineDataA, klineDataB, calculateSpread]);

  // 处理时间范围变化（用于图表同步）
  const createTimeRangeHandler = useCallback((sourceId: string) => {
    return (range: { from: number; to: number }) => {
      // 防止循环更新
      if (lastUpdateSourceRef.current === sourceId) {
        return;
      }

      // 清除之前的超时
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      // 设置新的来源
      lastUpdateSourceRef.current = sourceId;
      setSyncedRange(range);

      // 延迟重置来源标记
      updateTimeoutRef.current = setTimeout(() => {
        lastUpdateSourceRef.current = null;
      }, 100);
    };
  }, []);

  // 处理十字线移动
  const handleCrosshairMove = useCallback((time: number | null, price: number | null) => {
    setCrosshairTime(time);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部标题栏 */}
      <header className="border-b border-border/40 bg-card/30 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  Spread Radar
                </h1>
                <p className="text-xs text-muted-foreground">
                  跨交易所价差分析工具
                </p>
              </div>
            </div>
            
            {/* 加载状态指示器 */}
            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">加载中...</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 控制面板 */}
      <div className="border-b border-border/40 bg-card/20 backdrop-blur-sm relative z-[100]">
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-wrap items-end gap-6 relative">
            <ExchangeSelector
              value={exchangeA}
              onChange={setExchangeA}
              label="交易所 A"
              excludeId={exchangeB.id}
            />
            <ExchangeSelector
              value={exchangeB}
              onChange={setExchangeB}
              label="交易所 B"
              excludeId={exchangeA.id}
            />
            <SymbolSelector
              value={selectedToken}
              onChange={setSelectedToken}
              exchangeIdA={exchangeA.id}
              exchangeIdB={exchangeB.id}
            />
            <TimeframeSelector
              value={timeframe}
              onChange={setTimeframe}
            />
            <Button
              onClick={loadData}
              disabled={isLoading}
              variant="outline"
              size="default"
              className="shrink-0"
            >
              <svg
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {isLoading ? '刷新中...' : '刷新'}
            </Button>
          </div>
        </div>
      </div>

      {/* 图表区域 */}
      <main className="container mx-auto px-6 py-6">
        <div className="space-y-4">
          {/* K线图网格 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {isLoading && klineDataA.length === 0 ? (
              <ChartSkeleton color="emerald" />
            ) : (
              <div className="animate-fade-in">
                <KlineChart
                  data={klineDataA}
                  exchange={exchangeA}
                  symbol={selectedToken}
                  onTimeRangeChange={createTimeRangeHandler('chartA')}
                  onCrosshairMove={handleCrosshairMove}
                  syncedRange={syncedRange}
                  crosshairTime={crosshairTime}
                  color="emerald"
                />
              </div>
            )}
            {isLoading && klineDataB.length === 0 ? (
              <ChartSkeleton color="amber" />
            ) : (
              <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
                <KlineChart
                  data={klineDataB}
                  exchange={exchangeB}
                  symbol={selectedToken}
                  onTimeRangeChange={createTimeRangeHandler('chartB')}
                  onCrosshairMove={handleCrosshairMove}
                  syncedRange={syncedRange}
                  crosshairTime={crosshairTime}
                  color="amber"
                />
              </div>
            )}
          </div>

          {/* 差价图 */}
          {isLoading && spreadData.length === 0 ? (
            <ChartSkeleton color="indigo" height={240} />
          ) : (
            <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
              <SpreadChart
                data={spreadData}
                exchangeA={exchangeA}
                exchangeB={exchangeB}
                symbol={selectedToken}
                onTimeRangeChange={createTimeRangeHandler('spreadChart')}
                syncedRange={syncedRange}
              />
            </div>
          )}
        </div>
      </main>

      {/* 底部信息 */}
      <footer className="border-t border-border/40 bg-card/20 mt-8">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>数据仅供参考，不构成投资建议</span>
            <span>© 2026 Spread Radar</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
