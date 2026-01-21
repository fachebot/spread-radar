'use client';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Exchange, EXCHANGES } from '@/types';

interface ExchangeSelectorProps {
  value: Exchange;
  onChange: (exchange: Exchange) => void;
  label?: string;
  excludeId?: string;
}

export function ExchangeSelector({ value, onChange, label, excludeId }: ExchangeSelectorProps) {
  const spotExchanges = EXCHANGES.filter(e => e.marketType === 'spot' && e.id !== excludeId);
  const futuresExchanges = EXCHANGES.filter(e => e.marketType === 'futures' && e.id !== excludeId);
  
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </label>
      )}
      <Select
        value={value.id}
        onValueChange={(id) => {
          const exchange = EXCHANGES.find(e => e.id === id);
          if (exchange) onChange(exchange);
        }}
      >
        <SelectTrigger className="w-[180px] bg-card/50 border-border/50 hover:bg-card/80 transition-colors">
          <SelectValue placeholder="选择交易所" />
        </SelectTrigger>
        <SelectContent 
          className="bg-popover/95 backdrop-blur-sm border-border/50"
          position="popper"
          sideOffset={4}
        >
          <SelectGroup>
            <SelectLabel className="text-xs text-emerald-400 font-semibold">现货</SelectLabel>
            {spotExchanges.map(exchange => (
              <SelectItem 
                key={exchange.id} 
                value={exchange.id}
                className="hover:bg-accent/50"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  {exchange.displayName}
                </span>
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel className="text-xs text-amber-400 font-semibold">合约</SelectLabel>
            {futuresExchanges.map(exchange => (
              <SelectItem 
                key={exchange.id} 
                value={exchange.id}
                className="hover:bg-accent/50"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  {exchange.displayName}
                </span>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
