'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Token } from '@/types';
import { getCommonSymbols } from '@/services/symbolService';

interface SymbolSelectorProps {
  value: string;
  onChange: (symbol: string) => void;
  exchangeIdA: string;
  exchangeIdB: string;
}

export function SymbolSelector({ value, onChange, exchangeIdA, exchangeIdB }: SymbolSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [symbols, setSymbols] = useState<Token[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef(0); // 用于追踪请求版本，处理竞态条件

  // 加载交集代币列表
  useEffect(() => {
    const currentRequestId = ++requestIdRef.current;
    
    
    const loadSymbols = async () => {
      setIsLoading(true);
      
      try {
        const commonSymbols = await getCommonSymbols(exchangeIdA, exchangeIdB);
        
        
        // 检查是否是最新的请求，避免竞态条件
        if (currentRequestId !== requestIdRef.current) {
          return;
        }
        
        setSymbols(commonSymbols);
        
        // 如果当前选中的代币不在交集中，选择第一个
        if (commonSymbols.length > 0 && !commonSymbols.some(s => s.symbol === value)) {
          onChange(commonSymbols[0].symbol);
        }
      } catch (error) {
        console.error('Failed to load symbols:', error);
        // 检查是否是最新的请求
        if (currentRequestId !== requestIdRef.current) {
          return;
        }
      } finally {
        // 检查是否是最新的请求
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    };
    
    loadSymbols();
  }, [exchangeIdA, exchangeIdB]);

  // 过滤代币列表
  const filteredSymbols = useMemo(() => {
    if (!searchQuery.trim()) return symbols;
    
    const query = searchQuery.toUpperCase().trim();
    return symbols.filter(token => 
      token.symbol.includes(query) || 
      token.name.toUpperCase().includes(query)
    );
  }, [symbols, searchQuery]);

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 打开下拉框时聚焦输入框
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // 获取当前选中代币的显示名称
  const selectedToken = symbols.find(s => s.symbol === value);
  const displayValue = selectedToken ? selectedToken.symbol.replace('USDT', '') : value.replace('USDT', '');

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        代币
      </label>
      <div className="relative" ref={dropdownRef}>
        {/* 触发按钮 */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-9 w-[180px] items-center justify-between whitespace-nowrap rounded-md border border-border/50 bg-card/50 px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 hover:bg-card/80 transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            {isLoading ? (
              <span className="text-muted-foreground">加载中...</span>
            ) : (
              <>
                <span className="font-mono font-semibold text-primary">{displayValue}</span>
                {selectedToken && (
                  <span className="text-muted-foreground text-sm">{selectedToken.name}</span>
                )}
              </>
            )}
          </span>
          <svg
            className={`h-4 w-4 opacity-50 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* 下拉面板 */}
        {isOpen && (
          <div className="absolute z-[9999] mt-1 w-[280px] rounded-md border border-border/50 bg-popover/95 backdrop-blur-sm shadow-lg">
            {/* 搜索框 */}
            <div className="p-2 border-b border-border/30">
              <div className="relative">
                <svg
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="搜索代币..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 pl-8 pr-3 rounded-md bg-background/50 border border-border/30 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>

            {/* 代币列表 */}
            <div className="max-h-[300px] overflow-y-auto p-1">
              {isLoading ? (
                <div className="flex items-center justify-center py-6 text-muted-foreground text-sm">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2"></div>
                  正在加载代币列表...
                </div>
              ) : filteredSymbols.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-muted-foreground text-sm">
                  <svg
                    className="w-8 h-8 mb-2 opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  {searchQuery ? '未找到匹配的代币' : '暂无共同支持的代币'}
                </div>
              ) : (
                filteredSymbols.map((token) => (
                  <button
                    key={token.symbol}
                    type="button"
                    onClick={() => {
                      onChange(token.symbol);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                      token.symbol === value
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-accent/50'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary">
                      {token.name.slice(0, 2)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-mono font-semibold">
                        {token.symbol.replace('USDT', '')}
                        <span className="text-muted-foreground font-normal">/USDT</span>
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {token.name}
                      </div>
                    </div>
                    {token.symbol === value && (
                      <svg
                        className="w-4 h-4 text-primary"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>
                ))
              )}
            </div>

            {/* 底部统计 */}
            {!isLoading && symbols.length > 0 && (
              <div className="px-3 py-2 border-t border-border/30 text-xs text-muted-foreground">
                共 {symbols.length} 个代币
                {searchQuery && filteredSymbols.length !== symbols.length && (
                  <span> · 筛选出 {filteredSymbols.length} 个</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
