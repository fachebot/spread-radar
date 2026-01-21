import { useState, useCallback, useRef } from 'react';

interface TimeRange {
  from: number;
  to: number;
}

export function useSyncedCharts() {
  const [syncedRange, setSyncedRange] = useState<TimeRange | null>(null);
  const lastUpdateSource = useRef<string | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleTimeRangeChange = useCallback((range: TimeRange, sourceId: string) => {
    // 防止循环更新
    if (lastUpdateSource.current === sourceId) {
      return;
    }

    // 清除之前的超时
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    // 设置新的来源
    lastUpdateSource.current = sourceId;

    // 更新同步范围
    setSyncedRange(range);

    // 延迟重置来源标记
    updateTimeoutRef.current = setTimeout(() => {
      lastUpdateSource.current = null;
    }, 100);
  }, []);

  return {
    syncedRange,
    handleTimeRangeChange,
  };
}
