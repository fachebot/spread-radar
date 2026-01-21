'use client';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Timeframe, TIMEFRAME_OPTIONS } from '@/types';

interface TimeframeSelectorProps {
  value: Timeframe;
  onChange: (timeframe: Timeframe) => void;
}

export function TimeframeSelector({ value, onChange }: TimeframeSelectorProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        周期
      </label>
      <ToggleGroup 
        type="single" 
        value={value} 
        onValueChange={(v) => v && onChange(v as Timeframe)}
        className="justify-start"
      >
        {TIMEFRAME_OPTIONS.map(option => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            aria-label={option.label}
            className="px-3 py-1.5 text-sm font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground hover:bg-accent/50 transition-all duration-200 border border-border/30 data-[state=on]:border-primary/50"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
