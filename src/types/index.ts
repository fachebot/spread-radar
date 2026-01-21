// K线数据类型
export interface KlineData {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 差价数据类型
export interface SpreadData {
  time: number;
  spread: number; // 百分比差价
  priceA: number;
  priceB: number;
}

// 交易所类型
export type MarketType = 'spot' | 'futures';

export interface Exchange {
  id: string;
  name: string;
  marketType: MarketType;
  displayName: string;
}

// 代币类型
export interface Token {
  symbol: string;
  name: string;
}

// 时间周期
export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' | '1w' | '1M';

export interface TimeframeOption {
  value: Timeframe;
  label: string;
}

// 交易所列表
export const EXCHANGES: Exchange[] = [
  // Binance
  { id: 'binance-spot', name: 'Binance', marketType: 'spot', displayName: 'Binance 现货' },
  { id: 'binance-futures', name: 'Binance', marketType: 'futures', displayName: 'Binance 合约' },
  // Bybit
  { id: 'bybit-spot', name: 'Bybit', marketType: 'spot', displayName: 'Bybit 现货' },
  { id: 'bybit-futures', name: 'Bybit', marketType: 'futures', displayName: 'Bybit 合约' },
  // Bitget
  { id: 'bitget-spot', name: 'Bitget', marketType: 'spot', displayName: 'Bitget 现货' },
  { id: 'bitget-futures', name: 'Bitget', marketType: 'futures', displayName: 'Bitget 合约' },
  // Gate.io
  { id: 'gate-spot', name: 'Gate.io', marketType: 'spot', displayName: 'Gate 现货' },
  { id: 'gate-futures', name: 'Gate.io', marketType: 'futures', displayName: 'Gate 合约' },
  // OKX
  { id: 'okx-spot', name: 'OKX', marketType: 'spot', displayName: 'OKX 现货' },
  { id: 'okx-futures', name: 'OKX', marketType: 'futures', displayName: 'OKX 合约' },
  // Backpack - https://docs.backpack.exchange/
  { id: 'backpack-spot', name: 'Backpack', marketType: 'spot', displayName: 'Backpack 现货' },
  { id: 'backpack-futures', name: 'Backpack', marketType: 'futures', displayName: 'Backpack 合约' },
  // Hyperliquid - https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api
  { id: 'hyperliquid-futures', name: 'Hyperliquid', marketType: 'futures', displayName: 'Hyperliquid 合约' },
  // Aster (AsterDex) - https://docs.asterdex.com/
  { id: 'aster-futures', name: 'Aster', marketType: 'futures', displayName: 'Aster 合约' },
  // Lighter - https://apidocs.lighter.xyz/reference/candles
  { id: 'lighter-futures', name: 'Lighter', marketType: 'futures', displayName: 'Lighter 合约' },
];

// 常用代币列表
export const TOKENS: Token[] = [
  { symbol: 'BTCUSDT', name: 'Bitcoin' },
  { symbol: 'ETHUSDT', name: 'Ethereum' },
  { symbol: 'BNBUSDT', name: 'BNB' },
  { symbol: 'SOLUSDT', name: 'Solana' },
  { symbol: 'XRPUSDT', name: 'XRP' },
  { symbol: 'ADAUSDT', name: 'Cardano' },
  { symbol: 'DOGEUSDT', name: 'Dogecoin' },
  { symbol: 'DOTUSDT', name: 'Polkadot' },
  { symbol: 'LINKUSDT', name: 'Chainlink' },
  { symbol: 'AVAXUSDT', name: 'Avalanche' },
  { symbol: 'LTCUSDT', name: 'Litecoin' },
  { symbol: 'UNIUSDT', name: 'Uniswap' },
];

// 时间周期选项
export const TIMEFRAME_OPTIONS: TimeframeOption[] = [
  { value: '1m', label: '1分' },
  { value: '5m', label: '5分' },
  { value: '15m', label: '15分' },
  { value: '30m', label: '30分' },
  { value: '1h', label: '1时' },
  { value: '4h', label: '4时' },
  { value: '1d', label: '1日' },
  { value: '1w', label: '1周' },
  { value: '1M', label: '1月' },
];

// 时间周期对应的毫秒数
export const TIMEFRAME_MS: Record<Timeframe, number> = {
  '1m': 60 * 1000,
  '5m': 5 * 60 * 1000,
  '15m': 15 * 60 * 1000,
  '30m': 30 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
  '1w': 7 * 24 * 60 * 60 * 1000,
  '1M': 30 * 24 * 60 * 60 * 1000, // 约 30 天
};
