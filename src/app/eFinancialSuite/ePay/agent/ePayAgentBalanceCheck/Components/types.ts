import { EpayAssetSymbol } from "@/hooks/ePayAgentSystem/useEpayAgentSystem";

export interface ResolvedAgentInfo {
  walletAddress: string;
  agentId: string;
  tradingName: string;
  city?: string;
  province?: string;
  isRegisteredAgent: boolean;
}

export interface TokenLiquidityItem {
  symbol: EpayAssetSymbol;
  label: string;
  icon: string;
  contractAddress: string;
  balance: number;
  decimalsDisplay: number;
  priceUsd: number;
  valueUsd: number;
  valueLocal: number;
  isActiveOnChain: boolean;
  hasLiquidity: boolean;
}

export interface AgentBalanceCheckViewProps {
  queryInput: string;
  setQueryInput: (val: string) => void;
  fiatCurrency: string;
  setFiatCurrency: (val: string) => void;
  fiatCurrencyName: string;
  fiatPerUsd: number;
  loadingRates: boolean;
  searching: boolean;
  error: string | null;
  showScanner: boolean;
  setShowScanner: React.Dispatch<React.SetStateAction<boolean>>;
  resolvedAgent: ResolvedAgentInfo | null;
  balances: TokenLiquidityItem[];
  totalLiquidityUsd: number;
  totalLiquidityLocal: number;
  copiedWallet: boolean;
  lastUpdated: string | null;
  handleSearch: (overrideQuery?: string) => Promise<void>;
  handleQrScanned: (scannedValue: string) => Promise<void>;
  handleCopyWallet: () => void;
  handleRefreshBalances: () => Promise<void>;
}