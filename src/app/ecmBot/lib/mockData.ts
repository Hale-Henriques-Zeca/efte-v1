import { BalanceStateMock, BotSetupConfig, MarketPairMock, RunningBotMock } from "../types/ecmBot";

export const BOT_MODE_INFO: Record<
  "MANUAL" | "SEMI_MANUAL" | "AUTO",
  { title: string; badge: string; summary: string; details: string[] }
> = {
  MANUAL: {
    title: "Manual",
    badge: "MODE_MANUAL (0)",
    summary: "Execução direta de compra e venda na carteira com controlo total do trader.",
    details: [
      "Usa ECoinManualTradingEngine com taxa de 0.50% apenas sobre lucro líquido.",
      "Exige saldo de ecGas ativo antes de comprar ou vender.",
      "Lucros acima do Gas Cap ficam retidos em pendingLockedProfit até recarregar gás.",
    ],
  },
  SEMI_MANUAL: {
    title: "Semi-Manual",
    badge: "MODE_SEMI_MANUAL (1)",
    summary: "Capital alocado no motor com ordens limite (buy/sell) e 2 switches de alocação.",
    details: [
      "Usa ECoinSemiManualTradingEngine para ordens limite por alvo de preço.",
      "Suporta Auto-Compound e Auto-Gas Repurchase (10%, 30%, 50%, 75% ou 100%).",
      "Permite mover lucro para capital ou sacar separadamente.",
    ],
  },
  AUTO: {
    title: "Automático",
    badge: "MODE_AUTO (2)",
    summary: "Ciclo atómico com recompra imediata (Opção 3) e suporte a automação.",
    details: [
      "Usa ECoinAutoTradingEngine com disparo automático ao atingir minProfitBP.",
      "Aplica Gas Cap e distribui lucros desbloqueados entre capital, lucro e GasHub.",
      "Pode ser pausado, encerrado ou ter Take Profit realizado a qualquer momento.",
    ],
  },
};

export const MOCK_PAIRS: MarketPairMock[] = [
  {
    id: "usdt-ecoin",
    pair: "USDT/E-Coin",
    quoteAsset: "USDT",
    poolType: "Infinity CL",
    priceUsd: 0.3015,
    change24h: 4.82,
    volume24hUsd: 184200,
    liquidityUsd: 640000,
    series: [0.284, 0.289, 0.286, 0.294, 0.298, 0.3015],
  },
  {
    id: "eusd-ecoin",
    pair: "E-USD/E-Coin",
    quoteAsset: "E-USD",
    poolType: "PancakeSwap V2",
    priceUsd: 0.3008,
    change24h: 3.15,
    volume24hUsd: 92400,
    liquidityUsd: 310000,
    series: [0.291, 0.292, 0.295, 0.294, 0.299, 0.3008],
  },
  {
    id: "bnb-ecoin",
    pair: "BNB/E-Coin",
    quoteAsset: "BNB",
    poolType: "PancakeSwap V2",
    priceUsd: 0.3022,
    change24h: 6.41,
    volume24hUsd: 127800,
    liquidityUsd: 415000,
    series: [0.278, 0.283, 0.291, 0.288, 0.297, 0.3022],
  },
];

export const INITIAL_BALANCE_MOCK: BalanceStateMock = {
  capitalBalance: 1250,
  profitBalance: 84.6,
  lockedProfitBalance: 24.5,
  gasRemainingUsd: 0, // Começa em 0 para testar o bloqueio de lançamento até ter ecGas
  gasCapacityUsd: 130,
};

export const INITIAL_BOT_SETUP: BotSetupConfig = {
  pair: "USDT/E-Coin",
  quoteAsset: "USDT",
  mode: "AUTO",
  amount: 250,
  minProfitPercent: 1.5,
  autoCompoundEnabled: true,
  autoCompoundBP: 3000,
  autoGasRepurchaseEnabled: true,
  autoGasRepurchaseBP: 1000,
};

export const INITIAL_RUNNING_BOTS: RunningBotMock[] = [
  {
    id: "bot-01",
    pair: "USDT/E-Coin",
    quoteAsset: "USDT",
    mode: "AUTO",
    status: "RUNNING",
    ecoinBought: 1658.37,
    quoteAllocated: 500,
    entryPrice: 0.296,
    currentPrice: 0.3015,
    realizedProfit: 18.4,
    unrealizedPnL: 9.12,
    takeProfitTarget: 0.305,
    lockedProfit: 0,
    startedAt: "2026-12-31 09:15",
  },
];