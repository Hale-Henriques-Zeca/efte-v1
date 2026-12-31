export type PairSymbol = "USDT/E-Coin" | "E-USD/E-Coin" | "BNB/E-Coin";
export type QuoteAsset = "USDT" | "E-USD" | "BNB";
export type BotMode = "MANUAL" | "SEMI_MANUAL" | "AUTO";

export interface MarketPairMock {
  id: string;
  pair: PairSymbol;
  quoteAsset: QuoteAsset;
  poolType: "Infinity CL" | "PancakeSwap V2";
  priceUsd: number;
  change24h: number;
  volume24hUsd: number;
  liquidityUsd: number;
  series: number[];
}

export interface BotSetupConfig {
  pair: PairSymbol;
  quoteAsset: QuoteAsset;
  mode: BotMode;
  amount: number;
  minProfitPercent: number;
  autoCompoundEnabled: boolean;
  autoCompoundBP: number;
  autoGasRepurchaseEnabled: boolean;
  autoGasRepurchaseBP: number;
}

export interface RunningBotMock {
  id: string;
  pair: PairSymbol;
  quoteAsset: QuoteAsset;
  mode: BotMode;
  status: "RUNNING" | "STOPPED";
  ecoinBought: number;
  quoteAllocated: number;
  entryPrice: number;
  currentPrice: number;
  realizedProfit: number;
  unrealizedPnL: number;
  takeProfitTarget: number;
  lockedProfit: number;
  startedAt: string;
}

export interface BalanceStateMock {
  capitalBalance: number;
  profitBalance: number;
  lockedProfitBalance: number;
  gasRemainingUsd: number;
  gasCapacityUsd: number;
}