'use client';

import { useState } from 'react';
import { EXCHANGES } from '@/types';
import { fetchExchangeSymbols } from '@/services/symbolService';
import { fetchKlineData } from '@/services/exchangeDataService';

interface TestResult {
  exchangeId: string;
  symbolsStatus: 'pending' | 'success' | 'error';
  symbolsCount?: number;
  symbolsError?: string;
  symbolsTime?: number;
  klineStatus: 'pending' | 'success' | 'error';
  klineCount?: number;
  klineError?: string;
  klineTime?: number;
}

export default function TestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [testing, setTesting] = useState(false);

  const testExchange = async (exchangeId: string): Promise<TestResult> => {
    const result: TestResult = {
      exchangeId,
      symbolsStatus: 'pending',
      klineStatus: 'pending',
    };

    // 测试代币列表 API
    try {
      const startTime = Date.now();
      const symbols = await fetchExchangeSymbols(exchangeId);
      result.symbolsTime = Date.now() - startTime;
      result.symbolsStatus = 'success';
      result.symbolsCount = symbols.length;
    } catch (error: any) {
      result.symbolsStatus = 'error';
      result.symbolsError = error.message || 'Unknown error';
    }

    // 测试 K线 API
    try {
      const startTime = Date.now();
      const klines = await fetchKlineData('BTCUSDT', exchangeId, '1h');
      result.klineTime = Date.now() - startTime;
      result.klineStatus = 'success';
      result.klineCount = klines.length;
    } catch (error: any) {
      result.klineStatus = 'error';
      result.klineError = error.message || 'Unknown error';
    }

    return result;
  };

  const runAllTests = async () => {
    setTesting(true);
    setResults([]);

    const newResults: TestResult[] = [];
    
    for (const exchange of EXCHANGES) {
      const result = await testExchange(exchange.id);
      newResults.push(result);
      setResults([...newResults]);
    }

    setTesting(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-500';
      case 'error': return 'text-red-500';
      default: return 'text-yellow-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      default: return '⏳';
    }
  };

  const successCount = results.filter(r => r.symbolsStatus === 'success' && r.klineStatus === 'success').length;
  const errorCount = results.filter(r => r.symbolsStatus === 'error' || r.klineStatus === 'error').length;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-2">交易所 API 连通性测试</h1>
      <p className="text-gray-400 mb-6">直接调用交易所原生 API 测试</p>
      
      <div className="flex gap-4 mb-6">
        <button
          onClick={runAllTests}
          disabled={testing}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-semibold transition-colors"
        >
          {testing ? '测试中...' : '开始测试所有交易所'}
        </button>
        
        {results.length > 0 && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-500">✅ 成功: {successCount}</span>
            <span className="text-red-500">❌ 失败: {errorCount}</span>
            <span className="text-gray-400">总计: {results.length}/{EXCHANGES.length}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800">
              <th className="p-3 text-left border border-gray-700">交易所</th>
              <th className="p-3 text-left border border-gray-700">代币列表 API</th>
              <th className="p-3 text-left border border-gray-700">代币数量</th>
              <th className="p-3 text-left border border-gray-700">耗时</th>
              <th className="p-3 text-left border border-gray-700">K线 API</th>
              <th className="p-3 text-left border border-gray-700">K线数量</th>
              <th className="p-3 text-left border border-gray-700">耗时</th>
            </tr>
          </thead>
          <tbody>
            {EXCHANGES.map((exchange) => {
              const result = results.find(r => r.exchangeId === exchange.id);
              return (
                <tr key={exchange.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="p-3 border border-gray-700 font-medium">
                    {exchange.displayName}
                    <div className="text-xs text-gray-500">{exchange.id}</div>
                  </td>
                  <td className={`p-3 border border-gray-700 ${getStatusColor(result?.symbolsStatus || 'pending')}`}>
                    {result ? (
                      <>
                        {getStatusIcon(result.symbolsStatus)} {result.symbolsStatus}
                        {result.symbolsError && <div className="text-xs text-red-400 mt-1">{result.symbolsError}</div>}
                      </>
                    ) : '-'}
                  </td>
                  <td className="p-3 border border-gray-700">
                    {result?.symbolsCount ?? '-'}
                  </td>
                  <td className="p-3 border border-gray-700 text-gray-400 text-sm">
                    {result?.symbolsTime ? `${result.symbolsTime}ms` : '-'}
                  </td>
                  <td className={`p-3 border border-gray-700 ${getStatusColor(result?.klineStatus || 'pending')}`}>
                    {result ? (
                      <>
                        {getStatusIcon(result.klineStatus)} {result.klineStatus}
                        {result.klineError && <div className="text-xs text-red-400 mt-1">{result.klineError}</div>}
                      </>
                    ) : '-'}
                  </td>
                  <td className="p-3 border border-gray-700">
                    {result?.klineCount ?? '-'}
                  </td>
                  <td className="p-3 border border-gray-700 text-gray-400 text-sm">
                    {result?.klineTime ? `${result.klineTime}ms` : '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 bg-gray-800 rounded-lg">
        <h2 className="text-xl font-semibold mb-2">说明</h2>
        <ul className="list-disc list-inside text-gray-300 space-y-1">
          <li>✅ success - API 调用成功</li>
          <li>❌ error - API 调用失败</li>
          <li>⏳ pending - 等待测试</li>
          <li>所有交易所均使用原生 API，不使用预设数据</li>
          <li>部分交易所可能因 CORS 限制导致浏览器无法直接访问</li>
          <li>Lighter、Astar 暂不支持（无公开 API）</li>
        </ul>
      </div>
    </div>
  );
}
