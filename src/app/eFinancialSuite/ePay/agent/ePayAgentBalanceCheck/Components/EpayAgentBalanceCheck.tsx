"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  createPublicClient,
  erc20Abi,
  fallback,
  formatUnits,
  http,
  isAddress,
} from "viem";
import { bsc } from "wagmi/chains";
import { createClient } from "@supabase/supabase-js";
import { currencies } from "@/data/currencies";
import { CONTRACTS } from "@/lib/contracts/contracts";
import { referralCodeRegistryAbi } from "@/lib/abis/referralCodeRegistryAbi";
import {
  EpayAssetSymbol,
  useEpayAgentSystem,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import DesktopAgentBalanceCheck from "./Desktop/DesktopAgentBalanceCheck";
import MobileAgentBalanceCheck from "./Mobile/MobileAgentBalanceCheck";
import {
  AgentBalanceCheckViewProps,
  ResolvedAgentInfo,
  TokenLiquidityItem,
} from "./types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const REFERRAL_CODE_REGISTRY_ADDRESS =
  "0xA9C50af92A1deBE4Ba433c63876bC0901cF6cE54" as `0x${string}`;
const STORAGE_KEY = "epay_agent_local_currency";

const bscReader = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc-dataseed1.ninicoin.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

export default function EpayAgentBalanceCheck() {
  const { tokenStatuses, pricesUsd } = useEpayAgentSystem();

  // Mesma persistência de moeda local usada no LocalCurrencyTotals
  const [fiatCurrency, setFiatCurrency] = useState<string>("USD");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && currencies.some((c) => c.code === saved)) {
        setFiatCurrency(saved);
      }
    } catch {
      // ignora em SSR
    }
  }, []);

  const handleCurrencyChange = useCallback((newCode: string) => {
    setFiatCurrency(newCode);
    try {
      localStorage.setItem(STORAGE_KEY, newCode);
    } catch {
      // ignora
    }
  }, []);

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd: liveFiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  const effectiveFiatPerUsd = useMemo(() => {
    if (fiatCurrency === "USD") return 1;
    if (Number.isFinite(liveFiatPerUsd) && liveFiatPerUsd > 0) {
      return liveFiatPerUsd;
    }
    return 1;
  }, [fiatCurrency, liveFiatPerUsd]);

  const selectedCurrencyMeta = useMemo(
    () => currencies.find((c) => c.code === fiatCurrency) || currencies[0],
    [fiatCurrency]
  );

  const [queryInput, setQueryInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [resolvedAgent, setResolvedAgent] =
    useState<ResolvedAgentInfo | null>(null);
  const [rawBalances, setRawBalances] = useState<
    Record<EpayAssetSymbol, number>
  >({
    EUSD: 0,
    USDT: 0,
    ECOIN: 0,
    BNB: 0,
  });
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const queryCodeOnChain = async (codeToLookup: string): Promise<string> => {
    try {
      const owner = await bscReader.readContract({
        address: REFERRAL_CODE_REGISTRY_ADDRESS,
        abi: referralCodeRegistryAbi,
        functionName: "resolveCode",
        args: [codeToLookup],
      });
      return owner as string;
    } catch {
      return ZERO_ADDRESS;
    }
  };

  // Lê os 4 saldos reais na rede BEP20 usando endereços diretos de CONTRACTS
  const fetchWalletBep20Balances = useCallback(
    async (wallet: `0x${string}`) => {
      const ecoinAddr = CONTRACTS.ECOIN as `0x${string}`;
      const eusdAddr = CONTRACTS.EUSD as `0x${string}`;
      const usdtAddr = CONTRACTS.USDT as `0x${string}`;

      const [bnbWei, multicallResults] = await Promise.all([
        bscReader.getBalance({ address: wallet }),
        bscReader.multicall({
          allowFailure: true,
          contracts: [
            {
              address: ecoinAddr,
              abi: erc20Abi,
              functionName: "balanceOf",
              args: [wallet],
            },
            {
              address: ecoinAddr,
              abi: erc20Abi,
              functionName: "decimals",
            },
            {
              address: eusdAddr,
              abi: erc20Abi,
              functionName: "balanceOf",
              args: [wallet],
            },
            {
              address: eusdAddr,
              abi: erc20Abi,
              functionName: "decimals",
            },
            {
              address: usdtAddr,
              abi: erc20Abi,
              functionName: "balanceOf",
              args: [wallet],
            },
            {
              address: usdtAddr,
              abi: erc20Abi,
              functionName: "decimals",
            },
          ],
        }),
      ]);

      const ecoinRaw =
        multicallResults[0].status === "success"
          ? (multicallResults[0].result as bigint)
          : BigInt(0);
      const ecoinDec =
        multicallResults[1].status === "success"
          ? Number(multicallResults[1].result)
          : 18;

      const eusdRaw =
        multicallResults[2].status === "success"
          ? (multicallResults[2].result as bigint)
          : BigInt(0);
      const eusdDec =
        multicallResults[3].status === "success"
          ? Number(multicallResults[3].result)
          : 18;

      const usdtRaw =
        multicallResults[4].status === "success"
          ? (multicallResults[4].result as bigint)
          : BigInt(0);
      const usdtDec =
        multicallResults[5].status === "success"
          ? Number(multicallResults[5].result)
          : 18;

      setRawBalances({
        BNB: Number(formatUnits(bnbWei, 18)),
        ECOIN: Number(formatUnits(ecoinRaw, ecoinDec)),
        EUSD: Number(formatUnits(eusdRaw, eusdDec)),
        USDT: Number(formatUnits(usdtRaw, usdtDec)),
      });

      const now = new Date();
      setLastUpdated(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    },
    []
  );

  // Resolve ID do Agente / Código On-Chain / Endereço 0x + Consulta Supabase + Saldos BEP20
  const handleSearch = useCallback(
    async (overrideQuery?: string) => {
      const raw = (overrideQuery ?? queryInput).trim();
      if (!raw) {
        setError("Introduza o ID do Agente, código on-chain ou endereço 0x...");
        return;
      }

      setError(null);
      setSearching(true);

      try {
        let targetWallet = "";
        let matchedSupabaseRow: {
          agent_id?: string;
          trading_name?: string;
          city?: string;
          province?: string;
          wallet_address?: string;
        } | null = null;

        if (isAddress(raw)) {
          targetWallet = raw;
          const { data } = await supabase
            .from("epay_agents")
            .select("agent_id, trading_name, city, province, wallet_address")
            .ilike("wallet_address", raw)
            .maybeSingle();
          if (data) matchedSupabaseRow = data;
        } else {
          // 1. Consulta on-chain no ReferralCodeRegistry
          let owner = await queryCodeOnChain(raw);
          if (!owner || owner === ZERO_ADDRESS) {
            owner = await queryCodeOnChain(raw.toUpperCase());
          }
          if (!owner || owner === ZERO_ADDRESS) {
            owner = await queryCodeOnChain(raw.toLowerCase());
          }

          if (owner && owner !== ZERO_ADDRESS && isAddress(owner)) {
            targetWallet = owner;
          }

          // 2. Consulta também na tabela epay_agents pelo agent_id ou carteira resolvida
          const { data: agentById } = await supabase
            .from("epay_agents")
            .select("agent_id, trading_name, city, province, wallet_address")
            .ilike("agent_id", raw)
            .maybeSingle();

          if (agentById) {
            matchedSupabaseRow = agentById;
            if (!targetWallet && isAddress(agentById.wallet_address || "")) {
              targetWallet = agentById.wallet_address!;
            }
          } else if (targetWallet) {
            const { data: agentByWallet } = await supabase
              .from("epay_agents")
              .select("agent_id, trading_name, city, province, wallet_address")
              .ilike("wallet_address", targetWallet)
              .maybeSingle();
            if (agentByWallet) matchedSupabaseRow = agentByWallet;
          }
        }

        if (!targetWallet || !isAddress(targetWallet)) {
          setResolvedAgent(null);
          setError(
            "ID de Agente ou endereço não encontrado on-chain nem no diretório ePay."
          );
          return;
        }

        await fetchWalletBep20Balances(targetWallet as `0x${string}`);

        setResolvedAgent({
          walletAddress: targetWallet,
          agentId:
            matchedSupabaseRow?.agent_id ||
            (!isAddress(raw) ? raw.toUpperCase() : "CARTEIRA BEP-20"),
          tradingName:
            matchedSupabaseRow?.trading_name ||
            `Conta ${targetWallet.slice(0, 6)}...${targetWallet.slice(-4)}`,
          city: matchedSupabaseRow?.city,
          province: matchedSupabaseRow?.province,
          isRegisteredAgent: Boolean(matchedSupabaseRow),
        });
      } catch {
        setError(
          "Falha ao consultar saldos na rede BNB Smart Chain. Tente novamente."
        );
      } finally {
        setSearching(false);
      }
    },
    [queryInput, fetchWalletBep20Balances]
  );

  // Leitura do QR Code (compatível com QR da placa do Agente ou link com ?ref= / ?code=)
  const handleQrScanned = async (scannedValue: string) => {
    setShowScanner(false);
    setError(null);
    const clean = scannedValue.trim();

    if (isAddress(clean)) {
      setQueryInput(clean);
      await handleSearch(clean);
      return;
    }

    try {
      const url = new URL(clean);
      const refParam = url.searchParams.get("ref");
      const codeParam = url.searchParams.get("code");
      const agentParam = url.searchParams.get("agent");

      const extracted = refParam || codeParam || agentParam;
      if (extracted) {
        setQueryInput(extracted.toUpperCase());
        await handleSearch(extracted);
        return;
      }
    } catch {
      // Texto simples (código do agente)
    }

    setQueryInput(clean.toUpperCase());
    await handleSearch(clean);
  };

  const handleCopyWallet = () => {
    if (!resolvedAgent?.walletAddress) return;
    navigator.clipboard.writeText(resolvedAgent.walletAddress);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 2000);
  };

  const handleRefreshBalances = async () => {
    if (!resolvedAgent?.walletAddress) return;
    setSearching(true);
    try {
      await fetchWalletBep20Balances(
        resolvedAgent.walletAddress as `0x${string}`
      );
    } finally {
      setSearching(false);
    }
  };

  // Preços USD ao vivo unificando CorporateSwap (eCoin) + Binance/CoinGecko (BNB/USDT) + eDollar ($1)
  const livePricesBySymbol: Record<EpayAssetSymbol, number> = useMemo(
    () => ({
      EUSD: eusdPriceUsd || Number(pricesUsd?.EUSD) || 1.0,
      USDT: usdtPriceUsd || Number(pricesUsd?.USDT) || 1.0,
      ECOIN: ecoinPriceUsd || Number(pricesUsd?.ECOIN) || 0.0000675,
      BNB: bnbPriceUsd || Number(pricesUsd?.BNB) || 620,
    }),
    [eusdPriceUsd, usdtPriceUsd, ecoinPriceUsd, bnbPriceUsd, pricesUsd]
  );

  // Monta os 4 cards das moedas BEP20 com preços USD ao vivo + conversão na moeda local escolhida
  const balances: TokenLiquidityItem[] = useMemo(() => {
    const defs: {
      symbol: EpayAssetSymbol;
      label: string;
      icon: string;
      contractAddress: string;
      decimalsDisplay: number;
    }[] = [
      {
        symbol: "EUSD",
        label: "eDollar",
        icon: "/crypto/edollar.png",
        contractAddress: CONTRACTS.EUSD,
        decimalsDisplay: 2,
      },
      {
        symbol: "USDT",
        label: "USDT",
        icon: "/crypto/usdt2.png",
        contractAddress: CONTRACTS.USDT,
        decimalsDisplay: 2,
      },
      {
        symbol: "ECOIN",
        label: "eCoin",
        icon: "/crypto/ecoin1.png",
        contractAddress: CONTRACTS.ECOIN,
        decimalsDisplay: 4,
      },
      {
        symbol: "BNB",
        label: "BNB",
        icon: "/crypto/bnb.png",
        contractAddress: CONTRACTS.BNB,
        decimalsDisplay: 4,
      },
    ];

    return defs.map((item) => {
      const bal = rawBalances[item.symbol] ?? 0;
      const priceUsd = livePricesBySymbol[item.symbol] ?? 0;
      const valueUsd = bal * priceUsd;
      const valueLocal = valueUsd * effectiveFiatPerUsd;
      const isActiveOnChain = tokenStatuses?.[item.symbol] ?? true;

      return {
        symbol: item.symbol,
        label: item.label,
        icon: item.icon,
        contractAddress: item.contractAddress,
        balance: bal,
        decimalsDisplay: item.decimalsDisplay,
        priceUsd,
        valueUsd,
        valueLocal,
        isActiveOnChain,
        hasLiquidity: bal > 0,
      };
    });
  }, [rawBalances, livePricesBySymbol, effectiveFiatPerUsd, tokenStatuses]);

  const totalLiquidityUsd = useMemo(
    () => balances.reduce((acc, item) => acc + item.valueUsd, 0),
    [balances]
  );

  const totalLiquidityLocal = useMemo(
    () => balances.reduce((acc, item) => acc + item.valueLocal, 0),
    [balances]
  );

  const viewProps: AgentBalanceCheckViewProps = {
    queryInput,
    setQueryInput,
    fiatCurrency,
    setFiatCurrency: handleCurrencyChange,
    fiatCurrencyName: selectedCurrencyMeta?.name || fiatCurrency,
    fiatPerUsd: effectiveFiatPerUsd,
    loadingRates,
    searching,
    error,
    showScanner,
    setShowScanner,
    resolvedAgent,
    balances,
    totalLiquidityUsd,
    totalLiquidityLocal,
    copiedWallet,
    lastUpdated,
    handleSearch,
    handleQrScanned,
    handleCopyWallet,
    handleRefreshBalances,
  };

  return (
    <>
      <div className="hidden lg:block">
        <DesktopAgentBalanceCheck {...viewProps} />
      </div>
      <div className="block lg:hidden">
        <MobileAgentBalanceCheck {...viewProps} />
      </div>
    </>
  );
}