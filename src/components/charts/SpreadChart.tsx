'use client';

import { useEffect, useRef } from 'react';
import { createChart, IChartApi, ISeriesApi, LineData, Time, DeepPartial, ChartOptions, CrosshairMode, AreaSeries, LineSeries } from 'lightweight-charts';
import { SpreadData, Exchange } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SpreadChartProps {
  data: SpreadData[];
  exchangeA: Exchange;
  exchangeB: Exchange;
  symbol: string;
  onTimeRangeChange?: (range: { from: number; to: number }) => void;
  syncedRange?: { from: number; to: number } | null;
}

export function SpreadChart({ 
  data, 
  exchangeA, 
  exchangeB, 
  symbol,
  onTimeRangeChange,
  syncedRange,
}: SpreadChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const areaSeriesRef = useRef<ISeriesApi<'Area'> | null>(null);
  const lineSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const isUpdatingRef = useRef(false);

  // 使用 ref 存储回调函数，避免依赖变化
  const onTimeRangeChangeRef = useRef(onTimeRangeChange);
  useEffect(() => {
    onTimeRangeChangeRef.current = onTimeRangeChange;
  }, [onTimeRangeChange]);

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
          top: 0.15,
          bottom: 0.15,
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
      height: 240,
    });

    chartRef.current = chart;

    // 添加面积系列（显示正负区域）
    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: 'rgba(99, 102, 241, 0.8)',
      topColor: 'rgba(99, 102, 241, 0.4)',
      bottomColor: 'rgba(99, 102, 241, 0.0)',
      lineWidth: 2,
      priceFormat: {
        type: 'custom',
        formatter: (price: number) => `${price.toFixed(4)}%`,
      },
    });

    areaSeriesRef.current = areaSeries;

    // 添加零线
    const zeroLine = chart.addSeries(LineSeries, {
      color: 'rgba(255, 255, 255, 0.2)',
      lineWidth: 1,
      lineStyle: 2, // Dashed
      crosshairMarkerVisible: false,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    lineSeriesRef.current = zeroLine;

    // 监听时间范围变化
    chart.timeScale().subscribeVisibleTimeRangeChange((range) => {
      if (isUpdatingRef.current) return;
      if (range && onTimeRangeChangeRef.current) {
        onTimeRangeChangeRef.current({
          from: range.from as number,
          to: range.to as number,
        });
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
      areaSeriesRef.current = null;
      lineSeriesRef.current = null;
    };
  }, []);

  // 更新数据
  useEffect(() => {
    if (areaSeriesRef.current && lineSeriesRef.current && data.length > 0) {
      const formattedData: LineData[] = data.map(item => ({
        time: item.time as Time,
        value: item.spread,
      }));
      areaSeriesRef.current.setData(formattedData);
      
      // 设置零线数据
      if (data.length > 0) {
        const zeroLineData: LineData[] = [
          { time: data[0].time as Time, value: 0 },
          { time: data[data.length - 1].time as Time, value: 0 },
        ];
        lineSeriesRef.current.setData(zeroLineData);
      }
      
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
    // 只有在有数据时才设置时间范围
    if (syncedRange && chartRef.current && data.length > 0 && areaSeriesRef.current) {
      const timeScale = chartRef.current.timeScale();
      if (!timeScale) return;
      
      // 使用双重 requestAnimationFrame 确保图表已经完全处理完数据
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!chartRef.current) return;
          const ts = chartRef.current.timeScale();
          if (!ts) return;
          
          // 检查时间范围是否已准备好
          const currentRange = ts.getVisibleRange();
          if (currentRange === null) return;
          
          try {
            isUpdatingRef.current = true;
            ts.setVisibleRange({
              from: syncedRange.from as Time,
              to: syncedRange.to as Time,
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
  }, [syncedRange, data.length]);

  // 计算统计数据
  const stats = data.length > 0 ? {
    current: data[data.length - 1].spread,
    max: Math.max(...data.map(d => d.spread)),
    min: Math.min(...data.map(d => d.spread)),
    avg: data.reduce((sum, d) => sum + d.spread, 0) / data.length,
  } : null;

  return (
    <Card className="border-border/40 bg-gradient-to-br from-indigo-500/10 to-transparent backdrop-blur-sm overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            价差百分比
            <span className="font-mono text-muted-foreground text-sm">
              ({exchangeA.displayName} - {exchangeB.displayName})
            </span>
          </CardTitle>
          {stats && (
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">当前:</span>
                <span className={`font-mono font-semibold ${stats.current >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {stats.current >= 0 ? '+' : ''}{stats.current.toFixed(4)}%
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">最高:</span>
                <span className="font-mono text-emerald-400">{stats.max.toFixed(4)}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">最低:</span>
                <span className="font-mono text-red-400">{stats.min.toFixed(4)}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">平均:</span>
                <span className="font-mono text-indigo-400">{stats.avg.toFixed(4)}%</span>
              </div>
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
