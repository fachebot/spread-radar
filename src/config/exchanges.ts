/**
 * 交易所 API 文档和配置信息
 * 
 * 此文件记录所有支持交易所的 API 文档链接、Base URL 和关键端点
 * 便于开发维护和 API 更新时参考
 */

export const EXCHANGE_API_DOCS = {
  // ==================== Binance ====================
  binance: {
    name: 'Binance',
    docs: {
      main: 'https://binance-docs.github.io/apidocs/',
      spot: 'https://binance-docs.github.io/apidocs/spot/en/',
      futures: 'https://binance-docs.github.io/apidocs/futures/en/',
    },
    baseUrl: {
      spot: 'https://api.binance.com',
      futures: 'https://fapi.binance.com',
    },
    endpoints: {
      exchangeInfo: {
        spot: '/api/v3/exchangeInfo',
        futures: '/fapi/v1/exchangeInfo',
      },
      klines: {
        spot: '/api/v3/klines',
        futures: '/fapi/v1/klines',
      },
    },
  },

  // ==================== Bybit ====================
  bybit: {
    name: 'Bybit',
    docs: {
      main: 'https://bybit-exchange.github.io/docs/',
      v5: 'https://bybit-exchange.github.io/docs/v5/intro',
    },
    baseUrl: {
      main: 'https://api.bybit.com',
    },
    endpoints: {
      instruments: '/v5/market/instruments-info',
      klines: '/v5/market/kline',
    },
  },

  // ==================== Bitget ====================
  bitget: {
    name: 'Bitget',
    docs: {
      main: 'https://www.bitget.com/api-doc/',
      spotV2: 'https://www.bitget.com/api-doc/spot/intro',
      futuresV2: 'https://www.bitget.com/api-doc/contract/intro',
    },
    baseUrl: {
      main: 'https://api.bitget.com',
    },
    endpoints: {
      spotSymbols: '/api/v2/spot/public/symbols',
      futuresContracts: '/api/v2/mix/market/contracts',
      spotCandles: '/api/v2/spot/market/candles',
      futuresCandles: '/api/v2/mix/market/candles',
    },
  },

  // ==================== Gate.io ====================
  gate: {
    name: 'Gate.io',
    docs: {
      main: 'https://www.gate.io/docs/developers/apiv4/',
      spot: 'https://www.gate.io/docs/developers/apiv4/en/#spot',
      futures: 'https://www.gate.io/docs/developers/apiv4/en/#futures',
    },
    baseUrl: {
      main: 'https://api.gateio.ws',
    },
    endpoints: {
      spotPairs: '/api/v4/spot/currency_pairs',
      futuresContracts: '/api/v4/futures/usdt/contracts',
      spotCandlesticks: '/api/v4/spot/candlesticks',
      futuresCandlesticks: '/api/v4/futures/usdt/candlesticks',
    },
  },

  // ==================== OKX ====================
  okx: {
    name: 'OKX',
    docs: {
      main: 'https://www.okx.com/docs-v5/en/',
      publicData: 'https://www.okx.com/docs-v5/en/#public-data',
      marketData: 'https://www.okx.com/docs-v5/en/#order-book-trading-market-data',
    },
    baseUrl: {
      main: 'https://www.okx.com',
    },
    endpoints: {
      instruments: '/api/v5/public/instruments',
      candles: '/api/v5/market/candles',
    },
  },

  // ==================== Backpack ====================
  backpack: {
    name: 'Backpack',
    docs: {
      main: 'https://docs.backpack.exchange/',
      markets: 'https://docs.backpack.exchange/#tag/Markets',
      klines: 'https://docs.backpack.exchange/#tag/Markets/paths/~1api~1v1~1klines/get',
    },
    baseUrl: {
      main: 'https://api.backpack.exchange',
    },
    endpoints: {
      markets: '/api/v1/markets',
      klines: '/api/v1/klines',
      assets: '/api/v1/assets',
      ticker: '/api/v1/ticker',
    },
    notes: [
      'Symbol 格式使用下划线: SOL_USDT, BTC_USDT_PERP',
      '公共市场数据不需要签名认证',
      '私有操作需要 ED25519 签名',
    ],
  },

  // ==================== Hyperliquid ====================
  hyperliquid: {
    name: 'Hyperliquid',
    docs: {
      main: 'https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api',
      infoEndpoint: 'https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint',
      websocket: 'https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/websocket',
    },
    baseUrl: {
      main: 'https://api.hyperliquid.xyz',
    },
    endpoints: {
      info: '/info', // POST 请求
    },
    infoTypes: {
      meta: '{ type: "meta" } - 获取市场元数据和币种列表',
      allMids: '{ type: "allMids" } - 获取所有币种中间价',
      candleSnapshot: '{ type: "candleSnapshot", req: { coin, interval, startTime, endTime } } - 获取 K 线数据',
    },
    notes: [
      '所有请求都是 POST 到 /info 端点',
      'coin 参数只用币种名称，不带 USDT 后缀',
      'interval 支持: 1m, 5m, 15m, 1h, 4h, 1d, 1w',
    ],
  },

  // ==================== Aster (AsterDex) ====================
  aster: {
    name: 'Aster (AsterDex)',
    docs: {
      main: 'https://docs.asterdex.com/',
      api: 'https://docs.asterdex.com/product/asterex-pro/api/api-documentation',
      github: 'https://github.com/asterdex/api-docs',
    },
    baseUrl: {
      futures: 'https://fapi.asterdex.com',
    },
    endpoints: {
      exchangeInfo: '/fapi/v1/exchangeInfo',
      klines: '/fapi/v1/klines',
    },
    notes: [
      'API 格式与 Binance Futures 类似',
      '时间戳使用毫秒',
    ],
  },

  // ==================== Lighter ====================
  lighter: {
    name: 'Lighter',
    docs: {
      main: 'https://apidocs.lighter.xyz/',
      getStarted: 'https://apidocs.lighter.xyz/docs/get-started-for-programmers-1',
      candles: 'https://apidocs.lighter.xyz/reference/candles',
      markets: 'https://apidocs.lighter.xyz/reference/get_markets',
    },
    baseUrl: {
      mainnet: 'https://mainnet.zklighter.elliot.ai/api/v1',
      explorer: 'https://explorer.elliot.ai/api',
    },
    endpoints: {
      markets: '/markets',
      candles: '/candles',
      ticker: '/ticker',
      orderbook: '/orderbook',
      trades: '/trades',
    },
    candlesParams: {
      market_name: '市场名称，如 BTC-USD',
      resolution: '时间间隔: 1, 5, 15, 60, 240, 1D, 1W',
      start_time: '开始时间戳（秒）',
      end_time: '结束时间戳（秒）',
      count_back: '向前获取的 K 线数量，最大 500',
    },
    notes: [
      'Symbol 格式: BTC-USD (使用短横线，计价货币为 USD)',
      'K 线最多返回 500 根',
      '零值数据点会被省略',
    ],
  },
} as const;

/**
 * 快速参考：各交易所 K 线时间周期参数对照表
 */
export const TIMEFRAME_MAPPING = {
  //           1m      5m      15m     1h      4h      1d      1w
  binance:  ['1m',   '5m',   '15m',  '1h',   '4h',   '1d',   '1w'],
  bybit:    ['1',    '5',    '15',   '60',   '240',  'D',    'W'],
  bitgetSpot:   ['1min', '5min', '15min','1h',   '4h',   '1day', '1week'],
  bitgetFutures:['1m',   '5m',   '15m',  '1H',   '4H',   '1D',   '1W'],
  gate:     ['1m',   '5m',   '15m',  '1h',   '4h',   '1d',   '1w'],
  okx:      ['1m',   '5m',   '15m',  '1H',   '4H',   '1D',   '1W'],
  backpack: ['1m',   '5m',   '15m',  '1h',   '4h',   '1d',   '1w'],
  hyperliquid: ['1m', '5m', '15m',  '1h',   '4h',   '1d',   '1w'],
  aster:    ['1m',   '5m',   '15m',  '1h',   '4h',   '1d',   '1w'],
  lighter:  ['1m',   '5m',   '15m',  '1h',   '4h',   '1d',   '1d'], // 1w 不支持
} as const;

/**
 * 各交易所 Symbol 格式说明
 */
export const SYMBOL_FORMAT = {
  binance: {
    spot: 'BTCUSDT',
    futures: 'BTCUSDT',
    description: '直接拼接，无分隔符',
  },
  bybit: {
    spot: 'BTCUSDT',
    futures: 'BTCUSDT',
    description: '直接拼接，无分隔符',
  },
  bitget: {
    spot: 'BTCUSDT',
    futures: 'BTCUSDT',
    description: '直接拼接，无分隔符',
  },
  gate: {
    spot: 'BTC_USDT',
    futures: 'BTC_USDT',
    description: '下划线分隔',
  },
  okx: {
    spot: 'BTC-USDT',
    futures: 'BTC-USDT-SWAP',
    description: '短横线分隔，合约需加 -SWAP 后缀',
  },
  backpack: {
    spot: 'BTC_USDT',
    futures: 'BTC_USDT_PERP',
    description: '下划线分隔，合约需加 _PERP 后缀',
  },
  hyperliquid: {
    futures: 'BTC',
    description: '只用币种名称，不带计价货币',
  },
  aster: {
    futures: 'BTCUSDT',
    description: '直接拼接，无分隔符（同 Binance）',
  },
  lighter: {
    futures: 'BTC-USD',
    description: '短横线分隔，计价货币为 USD',
  },
} as const;
