"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createPublicClient, fallback, formatUnits, http } from "viem";
import { bsc } from "wagmi/chains";
import { createClient } from "@supabase/supabase-js";
import {
  EPAY_HUB_CONTRACTS,
  EPAY_TOKENS,
} from "@/lib/contracts/ePayHubContracts";
import { epayAgentSystemAbi } from "@/lib/abis/ePayAgentSystem/epayAgentSystemAbi";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Database,
  Globe,
  Layers,
  PauseCircle,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const bscReader = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc-dataseed1.ninicoin.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

const feeCollectorStatsAbi = [
  {
    inputs: [],
    name: "totalFeeVolumeUsd",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalGrossVolumeUsd",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

type RecentEcosystemTx = {
  id: string;
  type: string;
  rail: string;
  asset: string;
  amount: number;
  status: string;
  created_at: string;
};

export default function EpayAnalyticsPage() {
  const [loading, setLoading] = useState(true);

  // Métricas Database ePay Geral
  const [totalAccounts, setTotalAccounts] = useState(0);
  const [totalAgents, setTotalAgents] = useState(0);
  const [verifiedAgents, setVerifiedAgents] = useState(0);
  const [dbTotalTransactions, setDbTotalTransactions] = useState(0);
  const [dbTotalVolumeUsd, setDbTotalVolumeUsd] = useState(0);
  const [recentTxs, setRecentTxs] = useState<RecentEcosystemTx[]>([]);

  // Métricas On-Chain BSC
  const [onChainNonce, setOnChainNonce] = useState<number>(0);
  const [onChainGrossUsd, setOnChainGrossUsd] = useState<number>(0);
  const [onChainFeesUsd, setOnChainFeesUsd] = useState<number>(0);
  const [tokenFlags, setTokenFlags] = useState({
    USDT: true,
    EUSD: true,
    ECOIN: true,
    BNB: true,
  });

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates("MZN");

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Leitura Database ePay (Contas, Agentes & Volume)
      const [accountsRes, agentsRes, txCountRes, txRowsRes] =
        await Promise.all([
          supabase
            .from("epay_accounts")
            .select("id", { count: "exact", head: true }),
          supabase.from("epay_agents").select("id, kyc_verified"),
          supabase
            .from("epay_transactions")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("epay_transactions")
            .select("id, type, rail, asset, amount, status, created_at")
            .order("created_at", { ascending: false })
            .limit(8),
        ]);

      setTotalAccounts(accountsRes.count ?? 0);

      const agentsList = agentsRes.data ?? [];
      setTotalAgents(agentsList.length);
      setVerifiedAgents(
        agentsList.filter((a: { kyc_verified?: boolean }) => a.kyc_verified)
          .length
      );

      setDbTotalTransactions(txCountRes.count ?? 0);

      const txs = (txRowsRes.data ?? []) as RecentEcosystemTx[];
      setRecentTxs(txs);

      // Soma volume das transações recentes da base de dados
      const { data: allAmounts } = await supabase
        .from("epay_transactions")
        .select("amount");
      if (allAmounts && Array.isArray(allAmounts)) {
        const sum = allAmounts.reduce(
          (acc, row: { amount?: number }) => acc + (Number(row.amount) || 0),
          0
        );
        setDbTotalVolumeUsd(sum);
      }

      // 2. Leitura On-Chain BSC (EPayAgentSystem + FeeCollector)
      try {
        const nonce = await bscReader.readContract({
          address: EPAY_HUB_CONTRACTS.EPayAgentSystem,
          abi: epayAgentSystemAbi,
          functionName: "operationNonce",
        });
        setOnChainNonce(Number(nonce));
      } catch {}

      try {
        const [usdtOn, eusdOn, ecoinOn, bnbOn] = await bscReader.readContract({
          address: EPAY_HUB_CONTRACTS.EPayAgentSystem,
          abi: epayAgentSystemAbi,
          functionName: "getEnabledTokens",
        });
        setTokenFlags({
          USDT: Boolean(usdtOn),
          EUSD: Boolean(eusdOn),
          ECOIN: Boolean(ecoinOn),
          BNB: Boolean(bnbOn),
        });
      } catch {}

      try {
        const [grossRaw, feesRaw] = await Promise.all([
          bscReader.readContract({
            address: EPAY_HUB_CONTRACTS.EPayAgentFeeCollector,
            abi: feeCollectorStatsAbi,
            functionName: "totalGrossVolumeUsd",
          }),
          bscReader.readContract({
            address: EPAY_HUB_CONTRACTS.EPayAgentFeeCollector,
            abi: feeCollectorStatsAbi,
            functionName: "totalFeeVolumeUsd",
          }),
        ]);
        setOnChainGrossUsd(Number(formatUnits(grossRaw, 18)));
        setOnChainFeesUsd(Number(formatUnits(feesRaw, 18)));
      } catch {}
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const combinedVolumeUsd = dbTotalVolumeUsd + onChainGrossUsd;
  const combinedOperations = dbTotalTransactions + onChainNonce;

  const assetCards = [
    {
      symbol: "E-USD",
      name: "eDollar Stablecoin",
      price: eusdPriceUsd,
      enabled: tokenFlags.EUSD,
      icon: "/crypto/edollar.png",
      contract: EPAY_TOKENS.EUSD,
    },
    {
      symbol: "USDT",
      name: "Tether USD (BEP-20)",
      price: usdtPriceUsd,
      enabled: tokenFlags.USDT,
      icon: "/crypto/usdt2.png",
      contract: EPAY_TOKENS.USDT,
    },
    {
      symbol: "eCoin",
      name: "EdenKingDom Coin",
      price: ecoinPriceUsd,
      enabled: tokenFlags.ECOIN,
      icon: "/crypto/ecoin1.png",
      contract: EPAY_TOKENS.ECOIN,
    },
    {
      symbol: "BNB",
      name: "BNB Smart Chain",
      price: bnbPriceUsd,
      enabled: tokenFlags.BNB,
      icon: "/crypto/bnb.png",
      contract: "Nativo BSC",
    },
  ];

  // Distribuição visual de liquidez/uso por canal
  const dbSharePct =
    combinedVolumeUsd > 0
      ? Math.round((dbTotalVolumeUsd / combinedVolumeUsd) * 100)
      : 50;
  const onChainSharePct = 100 - dbSharePct;

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      {/* Top Bar */}
      <div className="w-full max-w-6xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-orange-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à ePay Suite</span>
        </Link>

        <button
          type="button"
          onClick={fetchAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#07111e] hover:bg-slate-800 border border-slate-800 text-xs font-black text-amber-400 transition-all cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
          />
          <span>Sincronizar Telemetria</span>
        </button>
      </div>

      {/* Header com Branding Oficial ePay Suite */}
      <div className="w-full max-w-6xl mb-8">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex items-center gap-1">
            <span className="w-2 h-5 rounded-sm bg-red-500" />
            <span className="w-2 h-5 rounded-sm bg-amber-500" />
            <span className="w-2 h-5 rounded-sm bg-emerald-500" />
          </div>
          <span className="text-xs font-black tracking-widest uppercase text-orange-400">
            ePay Telemetry • Base de Dados + BNB Smart Chain
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          ePay <span className="text-orange-400">Analytics</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Estatísticas globais em tempo real do ecossistema ePay: volume
          financeiro híbrido, rede de agentes, contas digitais e liquidez
          on-chain.
        </p>
      </div>

      {/* KPIs Principais (4 Cartões) */}
      <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-5 rounded-3xl bg-[#07111e] border border-slate-800/90 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-amber-400">
            <span>Volume Global ePay</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white mt-2">
            ${combinedVolumeUsd.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            ≈{" "}
            {(combinedVolumeUsd * fiatPerUsd).toLocaleString("en-US", {
              maximumFractionDigits: 0,
            })}{" "}
            MZN movimentados
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#07111e] border border-slate-800/90 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-emerald-400">
            <span>Operações Totais</span>
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white mt-2">
            {combinedOperations.toLocaleString("en-US")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {dbTotalTransactions} Database • {onChainNonce} On-Chain
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#07111e] border border-slate-800/90 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-orange-400">
            <span>Rede de Agentes ePay</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white mt-2">
            {totalAgents}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {verifiedAgents} com KYC verificado ativo
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#07111e] border border-slate-800/90 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-red-400">
            <span>Contas Digitais ePay</span>
            <Database className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white mt-2">
            {totalAccounts + totalAgents}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Receita protocolo on-chain: ${onChainFeesUsd.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Distribuição de Infraestrutura (Database vs Blockchain) + Cotações ao Vivo */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Canal Híbrido */}
        <div className="lg:col-span-5 rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 shadow-xl flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
              <Layers className="w-4 h-4" />
              <span>Arquitetura Híbrida ePay</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Proporção de liquidação entre a camada instantânea Database (Fiat
              & P2P) e a camada pública BNB Smart Chain.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-black">
              <span className="text-amber-400">
                Database ePay ({dbSharePct}%)
              </span>
              <span className="text-emerald-400">
                BSC On-Chain ({onChainSharePct}%)
              </span>
            </div>

            <div className="w-full h-3.5 rounded-full bg-[#040b14] overflow-hidden flex border border-slate-800">
              <div
                style={{ width: `${dbSharePct}%` }}
                className="bg-amber-500 h-full transition-all duration-500"
              />
              <div
                style={{ width: `${onChainSharePct}%` }}
                className="bg-emerald-500 h-full transition-all duration-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-[#040b14] border border-slate-800/80">
                <div className="text-[10px] font-black uppercase text-amber-400">
                  Camada Database
                </div>
                <div className="text-sm font-black text-white mt-0.5">
                  ${dbTotalVolumeUsd.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Latência &lt; 100ms • 0% gás
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#040b14] border border-slate-800/80">
                <div className="text-[10px] font-black uppercase text-emerald-400">
                  Camada Blockchain
                </div>
                <div className="text-sm font-black text-white mt-0.5">
                  ${onChainGrossUsd.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Auditável 24/7 na BSC
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              Taxa de Câmbio Referência:
            </span>
            <span className="font-black text-white">
              {loadingRates ? "..." : `1 USD = ${fiatPerUsd.toFixed(2)} MZN`}
            </span>
          </div>
        </div>

        {/* Estado & Cotações dos 4 Ativos Suportados */}
        <div className="lg:col-span-7 rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
              <BarChart3 className="w-4 h-4" />
              <span>Ativos & Oráculos em Tempo Real</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Status On-Chain EPayAgentSystem
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {assetCards.map((asset) => (
              <div
                key={asset.symbol}
                className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/90 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={asset.icon}
                    alt={asset.name}
                    className="w-9 h-9 rounded-full object-contain bg-black/50 p-1 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">
                      {asset.symbol}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {asset.name}
                    </div>
                    <div className="mt-1">
                      {asset.enabled ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-400">
                          <PauseCircle className="w-3 h-3" />
                          Pausado
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-black text-amber-400">
                    ${asset.price < 0.01 ? asset.price.toFixed(6) : asset.price.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {(asset.price * fiatPerUsd).toFixed(2)} MZN
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feed Público de Atividade Recente do Ecossistema */}
      <div className="w-full max-w-6xl rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Fluxo Recente da Rede ePay (Auditoria Pública)</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Contrato Proxy:{" "}
            <code className="text-emerald-300">
              {EPAY_HUB_CONTRACTS.EPayAgentSystem.slice(0, 8)}...
              {EPAY_HUB_CONTRACTS.EPayAgentSystem.slice(-6)}
            </code>
          </span>
        </div>

        {recentTxs.length === 0 ? (
          <div className="py-8 text-center rounded-2xl bg-[#040b14] border border-dashed border-slate-800">
            <p className="text-xs font-bold text-slate-400">
              Aguardando novas transações na base de dados ePay.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {recentTxs.map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                      tx.rail === "ONCHAIN"
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {tx.rail}
                  </span>
                  <span className="font-black text-white">{tx.type}</span>
                  <span className="text-[11px] text-slate-500">
                    {new Date(tx.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-black text-emerald-400">
                    {Number(tx.amount).toFixed(2)} {tx.asset}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}