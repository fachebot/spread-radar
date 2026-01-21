# Spread Radar - 跨交易所价差分析工具

一款用于比较同一代币在不同交易所历史差价的分析工具。

![Tech Stack](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwind-css)

## ✨ 功能特性

- **多交易所支持**: 支持 12+ 主流交易所的现货和合约市场
  - Binance、Bybit、Bitget、Gate.io、OKX（现货 + 合约）
  - Backpack、Hyperliquid、Aster、Lighter（合约）
- **现货/合约分离**: 现货市场和合约市场数据分开展示和比较
- **动态代币列表**: 自动从各交易所 API 获取支持的交易对，并计算交集
- **灵活的时间周期**: 1分钟、5分钟、15分钟、30分钟、1小时、4小时、日线、周线、月线
- **时间范围查询**: 支持指定开始时间和结束时间查询 K 线数据
- **K 线数据补全**: 自动补全时间不连续的 K 线数据，确保图表连续性
- **图表同步**: 三个图表（两个K线图和一个差价图）联动同步
- **实时差价计算**: 自动计算两个交易所之间的价格差异百分比
- **美观的界面**: 深色主题，现代化设计，流畅的动画效果

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本

```bash
npm run build
npm start
```

### URL 参数配置

可以通过 URL 参数预设交易所和代币配置：

```
http://localhost:3000/?exchangeA=binance-spot&exchangeB=gate-futures&symbol=BTCUSDT&timeframe=1h
```

#### 支持的参数：

- `exchangeA` 或 `exA`: 交易所A的ID（如 `binance-spot`, `gate-futures`）
- `exchangeB` 或 `exB`: 交易所B的ID（如 `binance-futures`, `okx-spot`）
- `symbol` 或 `token`: 代币符号（如 `BTCUSDT`, `ETHUSDT`）
- `timeframe` 或 `tf`: 时间周期（如 `1m`, `5m`, `1h`, `1d`, `1w`, `1M`）

#### 示例 URL：

- 比较币安现货和Gate合约的BTC: `?exchangeA=binance-spot&exchangeB=gate-futures&symbol=BTCUSDT`
- ETH 4小时图: `?exchangeA=binance-spot&exchangeB=okx-spot&symbol=ETHUSDT&timeframe=4h`
- 合约对比: `?exA=binance-futures&exB=bybit-futures&token=BTCUSDT&tf=1d`

## 📁 项目结构

```
src/
├── app/                          # Next.js App Router
│   ├── api/                      # API 路由
│   │   └── proxy/                # CORS 代理路由
│   ├── globals.css               # 全局样式
│   ├── layout.tsx                # 根布局
│   ├── page.tsx                  # 主页面
│   └── test/                     # 测试页面
│       └── page.tsx               # API 连通性测试
├── components/
│   ├── charts/                   # 图表组件
│   │   ├── KlineChart.tsx        # K线图
│   │   ├── SpreadChart.tsx       # 差价图
│   │   └── ChartSkeleton.tsx     # 加载骨架屏
│   ├── selectors/                # 选择器组件
│   │   ├── ExchangeSelector.tsx
│   │   ├── SymbolSelector.tsx
│   │   └── TimeframeSelector.tsx
│   ├── ui/                       # shadcn/ui 组件
│   └── Dashboard.tsx             # 主仪表盘
├── services/                     # 数据服务
│   ├── exchanges/                # 交易所适配器（适配器模式）
│   │   ├── types.ts              # 适配器接口定义
│   │   ├── index.ts              # 适配器注册中心
│   │   ├── binance.ts            # Binance 适配器
│   │   ├── bybit.ts              # Bybit 适配器
│   │   ├── bitget.ts             # Bitget 适配器
│   │   ├── gate.ts               # Gate.io 适配器
│   │   ├── okx.ts                # OKX 适配器
│   │   ├── backpack.ts           # Backpack 适配器
│   │   ├── hyperliquid.ts        # Hyperliquid 适配器
│   │   ├── aster.ts              # Aster 适配器
│   │   └── lighter.ts            # Lighter 适配器
│   ├── exchangeDataService.ts    # K 线数据服务（统一接口）
│   └── symbolService.ts          # 交易对服务
├── store/                        # 状态管理
│   └── chartStore.ts             # Zustand Store
├── types/                        # TypeScript 类型
│   └── index.ts
└── lib/
    └── utils.ts                  # 工具函数
```

## 🛠️ 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **UI组件**: shadcn/ui
- **图表**: Lightweight Charts (TradingView) v5.1.0
- **状态管理**: Zustand
- **日期处理**: date-fns

## 📊 图表说明

### K线图
- 支持标准 OHLC 蜡烛图显示
- 支持缩放和拖拽
- 十字线联动
- 显示当前价格和涨跌幅

### 差价图
- 显示两个交易所之间的价格差异（百分比）
- 零线参考
- 统计信息（当前值、最高、最低、平均）

## 🔧 API 使用

### 获取 K 线数据

```typescript
import { fetchKlineData } from '@/services/exchangeDataService';

// 基本用法
const data = await fetchKlineData('BTCUSDT', 'binance-spot', '1h');

// 指定时间范围
const data = await fetchKlineData('BTCUSDT', 'binance-spot', '1h', {
  startTime: Date.now() - 7 * 24 * 60 * 60 * 1000, // 7 天前
  endTime: Date.now(),
  limit: 168,
});

// 自动补全缺失的 K 线数据
const data = await fetchKlineData('BTCUSDT', 'binance-spot', '1h', {
  startTime: Date.now() - 7 * 24 * 60 * 60 * 1000,
  fillMissing: true,  // 补全时间不连续的 K 线
});
```

### 获取交易对列表

```typescript
import { fetchExchangeSymbols, getCommonSymbols } from '@/services/symbolService';

// 获取单个交易所的交易对
const symbols = await fetchExchangeSymbols('binance-spot');

// 获取两个交易所的共同交易对
const commonSymbols = await getCommonSymbols('binance-spot', 'okx-spot');
```

## 🔧 配置

### 添加新交易所

采用适配器模式，只需创建新的适配器文件：

1. 在 `src/services/exchanges/` 目录下创建新文件，如 `newexchange.ts`：

```typescript
import { KlineData, Timeframe, Token } from '@/types';
import { ExchangeAdapter, KlineParams, utils } from './types';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w', '1M': '1M'
};

export const newExchangeSpot: ExchangeAdapter = {
  id: 'newexchange-spot',
  name: 'NewExchange',
  marketType: 'spot',
  needsProxy: false, // 或 true（如果需要代理）
  
  async fetchSymbols(): Promise<Token[]> {
    // 实现获取交易对列表的逻辑
  },
  
  async fetchKlines(params: KlineParams): Promise<KlineData[]> {
    // 实现获取 K 线数据的逻辑
  },
};
```

2. 在 `src/services/exchanges/index.ts` 中注册适配器：

```typescript
import { newExchangeSpot } from './newexchange';

const adapters: ExchangeAdapter[] = [
  // ... 现有适配器
  newExchangeSpot,
];
```

3. 在 `src/types/index.ts` 中添加交易所定义：

```typescript
export const EXCHANGES: Exchange[] = [
  // ... 现有交易所
  { id: 'newexchange-spot', name: 'NewExchange', marketType: 'spot', displayName: 'New 现货' },
];
```

### 时间周期映射

每个交易所适配器需要实现 `TIMEFRAME_MAP`，将标准时间周期映射到交易所 API 所需的格式。例如：

- Binance: `'1h'` → `'1h'`
- Bybit: `'1h'` → `'60'`
- Bitget 现货: `'1h'` → `'1h'`
- Bitget 合约: `'1h'` → `'1H'`（大写）

## 📝 已实现功能

- ✅ 接入真实交易所 API（12+ 交易所）
- ✅ 动态获取交易对列表
- ✅ 支持时间范围查询（startTime/endTime）
- ✅ K 线数据自动补全
- ✅ 支持 30m 和 1M 时间周期
- ✅ CORS 代理支持（Gate.io、Backpack）
- ✅ API 连通性测试页面

## 📝 待办事项

- [ ] 添加 WebSocket 实时数据
- [ ] 添加价差预警功能
- [ ] 添加历史数据导出
- [ ] 添加更多技术指标
- [ ] 支持自定义时间范围选择器
- [ ] 添加数据缓存机制
- [ ] 优化大数据量渲染性能

## 🧪 测试

访问 `/test` 页面可以测试所有交易所的 API 连通性：

- 测试交易对列表 API
- 测试 K 线数据 API
- 显示请求耗时和错误信息

## 📄 许可证

MIT License

---

⚠️ **免责声明**: 本工具仅供学习和研究使用，不构成任何投资建议。加密货币交易存在高风险，请谨慎操作。
