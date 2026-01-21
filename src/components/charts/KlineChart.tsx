'use client';

import { useEffect, useRef } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time, DeepPartial, ChartOptions, CrosshairMode, CandlestickSeries } from 'lightweight-charts';
import { KlineData, Exchange } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface KlineChartProps {
  data: KlineData[];
  exchange: Exchange;
  symbol: string;
  onTimeRangeChange?: (range: { from: number; to: number }) => void;
  onCrosshairMove?: (time: number | null, price: number | null) => void;
  syncedRange?: { from: number; to: number } | null;
  crosshairTime?: number | null;
  color?: 'emerald' | 'amber';
}

export function KlineChart({
  data,
  exchange,
  symbol,
  onTimeRangeChange,
  onCrosshairMove,
  syncedRange,
  color = 'emerald'
}: KlineChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const isUpdatingRef = useRef(false);

  const colors = {
    emerald: {
      up: '#10b981',
      down: '#ef4444',
      border: 'rgba(16, 185, 129, 0.3)',
      gradient: 'from-emerald-500/10',
    },
    amber: {
      up: '#f59e0b',
      down: '#ef4444',
      border: 'rgba(245, 158, 11, 0.3)',
      gradient: 'from-amber-500/10',
    },
  };

  const colorScheme = colors[color];

  // 使用 ref 存储回调函数，避免依赖变化
  const onTimeRangeChangeRef = useRef(onTimeRangeChange);
  const onCrosshairMoveRef = useRef(onCrosshairMove);
  useEffect(() => {
    onTimeRangeChangeRef.current = onTimeRangeChange;
    onCrosshairMoveRef.current = onCrosshairMove;
  }, [onTimeRangeChange, onCrosshairMove]);

  // 初始化图表
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chartOptions: DeepPartial<ChartOptions> = {
      layout: {
        background: { color: 'transparent' },
        textColor: '#9ca3af',
        fontFamily: "'JetBrains Mono', monospace",
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.03)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.03)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: 'rgba(255, 255, 255, 0.2)',
          width: 1,
          style: 2,
          labelBackgroundColor: '#1f2937',
        },
        horzLine: {
          color: 'rgba(255, 255, 255, 0.2)',
          width: 1,
          style: 2,
          labelBackgroundColor: '#1f2937',
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 5,
        barSpacing: 8,
        minBarSpacing: 4,
      },
      localization: {
        timeFormatter: (timestamp: number) => {
          const date = new Date(timestamp * 1000);
          return date.toLocaleString('zh-CN', {
            timeZone: 'Asia/Shanghai',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          });
        },
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    };

    const chart = createChart(chartContainerRef.current, {
      ...chartOptions,
      width: chartContainerRef.current.clientWidth,
      height: 280,
    });

    chartRef.current = chart;

    // 添加K线系列
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: colorScheme.up,
      downColor: colorScheme.down,
      borderUpColor: colorScheme.up,
      borderDownColor: colorScheme.down,
      wickUpColor: colorScheme.up,
      wickDownColor: colorScheme.down,
    });

    seriesRef.current = candlestickSeries;

    // 监听时间范围变化
    const timeScale = chart.timeScale();
    if (timeScale) {
      timeScale.subscribeVisibleTimeRangeChange((range) => {
        if (isUpdatingRef.current) return;
        if (range && onTimeRangeChangeRef.current) {
          onTimeRangeChangeRef.current({
            from: range.from as number,
            to: range.to as number,
          });
        }
      });
    }

    // 监听十字线移动
    chart.subscribeCrosshairMove((param) => {
      if (onCrosshairMoveRef.current) {
        if (param.time) {
          const data = param.seriesData.get(candlestickSeries);
          const price = data ? (data as CandlestickData).close : null;
          onCrosshairMoveRef.current(param.time as number, price);
        } else {
          onCrosshairMoveRef.current(null, null);
        }
      }
    });

    // 响应式调整大小
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [color, colorScheme.down, colorScheme.up]);

  // 更新数据
  useEffect(() => {
    if (seriesRef.current && data.length > 0) {
      // 过滤无效数据并排序
      const validData = data
        .filter(item => !isNaN(item.time) && !isNaN(item.open) && !isNaN(item.high) && !isNaN(item.low) && !isNaN(item.close))
        .sort((a, b) => a.time - b.time);
      
      if (validData.length === 0) {
        console.warn('No valid data to display');
        return;
      }
      
      const formattedData: CandlestickData[] = validData.map(item => ({
        time: item.time as Time,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
      }));
      seriesRef.current.setData(formattedData);

      // 滚动到最新数据
      if (chartRef.current) {
        requestAnimationFrame(() => {
          if (!chartRef.current) return;
          const ts = chartRef.current.timeScale();
          if (ts && ts.getVisibleRange() !== null) {
            ts.scrollToRealTime();
          }
        });
      }
    }
  }, [data]);

  // 同步时间范围
  useEffect(() => {
    // 只有在有数据时才设置时间范围（避免在数据为空时调用 setVisibleRange）
    if (syncedRange && chartRef.current && data.length > 0 && seriesRef.current) {
      const timeScale = chartRef.current.timeScale();
      if (!timeScale) return;

      // 验证时间范围是否在数据范围内，如果不在则使用数据的时间范围
      const dataMinTime = data[0].time;
      const dataMaxTime = data[data.length - 1].time;
      const fromTime = syncedRange.from < dataMinTime ? dataMinTime : syncedRange.from;
      const toTime = syncedRange.to > dataMaxTime ? dataMaxTime : syncedRange.to;

      // 使用双重 requestAnimationFrame 确保图表已经完全处理完数据
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!chartRef.current) return;
          const ts = chartRef.current.timeScale();
          if (!ts) return;

          // 检查时间范围是否已准备好（通过 getVisibleRange 验证）
          const currentRange = ts.getVisibleRange();
          if (currentRange === null) return;

          try {
            isUpdatingRef.current = true;
            ts.setVisibleRange({
              from: fromTime as Time,
              to: toTime as Time,
            });
            setTimeout(() => {
              isUpdatingRef.current = false;
            }, 50);
          } catch {
            isUpdatingRef.current = false;
          }
        });
      });
    }
  }, [syncedRange, data]);

  // 获取最新价格
  const latestPrice = data.length > 0 ? data[data.length - 1].close : null;
  const prevPrice = data.length > 1 ? data[data.length - 2].close : null;
  const priceChange = latestPrice && prevPrice ? ((latestPrice - prevPrice) / prevPrice) * 100 : 0;

  return (
    <Card className={`border-border/40 bg-gradient-to-br ${colorScheme.gradient} to-transparent backdrop-blur-sm overflow-hidden`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${color === 'emerald' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            {exchange.displayName}
            <span className="font-mono text-muted-foreground">{symbol.replace('USDT', '/USDT')}</span>
          </CardTitle>
          {latestPrice && (
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-bold">
                ${latestPrice >= 1 ? latestPrice.toFixed(2) :
                   latestPrice >= 0.01 ? latestPrice.toFixed(4) :
                   latestPrice >= 0.0001 ? latestPrice.toFixed(6) :
                   latestPrice.toFixed(8)}
              </span>
              <span className={`text-sm font-medium ${priceChange >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0 pb-2">
        <div ref={chartContainerRef} className="w-full" />
      </CardContent>
    </Card>
  );
}
