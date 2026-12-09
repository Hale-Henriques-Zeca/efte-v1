"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { formatUnits } from "viem";
import { useDexWallet } from "@/contexts/DexWalletContext";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  Eye,
  EyeOff,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Repeat,
  PieChart,
  RefreshCw,
  Sparkles,
  Wallet,
  ShieldCheck,
} from "lucide-react";

type Timeframe = "7D" | "1M" | "3M" | "1A";

interface EpayWalletDashboardProps {
  fiatCurrency?: string;
  onSwitchToDeposit?: () => void;
}

export default function EpayWalletDashboard({
  fiatCurrency = "MZN",
  onSwitchToDeposit,
}: EpayWalletDashboardProps) {
  const {
    balances,
    hideBalance,
    toggleHideBalance,
    refresh,
    isLoading,
    address,
    isConnected,
  } = useDexWallet();

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("7D");

  // Definição dos 4 tokens oficiais ePay com preços ao vivo do oráculo
  const tokens = [
    {
      name: "eDollar",
      symbol: "EUSD",
      balance: balances.eusd,
      decimals: 18,
      icon: "/crypto/edollar.png",
      price: eusdPriceUsd,
      priceDecimals: 2,
      color: "#10B981", // Verde Esmeralda ePay
      change24h: "+0.01%",
    },
    {
      name: "USDT",
      symbol: "USDT",
      balance: balances.usdt,
      decimals: 18,
      icon: "/crypto/usdt2.png",
      price: usdtPriceUsd,
      priceDecimals: 4,
      color: "#00E5FF", // Ciano
      change24h: "0.00%",
    },
    {
      name: "eCoin",
      symbol: "ECOIN",
      balance: balances.ecoin,
      decimals: 18,
      icon: "/crypto/ecoin1.png",
      price: ecoinPriceUsd,
      priceDecimals: 6,
      color: "#F59E0B", // Dourado ePay
      change24h: "+5.40%",
    },
    {
      name: "BNB",
      symbol: "BNB",
      balance: balances.bnb,
      decimals: 18,
      icon: "/crypto/bnb.png",
      price: bnbPriceUsd,
      priceDecimals: 2,
      color: "#EF4444", // Vermelho Rubi ePay
      change24h: "+2.10%",
    },
  ];

  // Cálculo do total em USD usando os preços ao vivo
  const totalUSD = tokens.reduce((sum, token) => {
    const amount = Number(formatUnits(token.balance, token.decimals));
    return sum + amount * token.price;
  }, 0);

  const totalLocal = totalUSD * fiatPerUsd;

  const pnlData: Record<
    Timeframe,
    { label: string; badge: string }
  > = {
    "7D": { label: "Liquidação Instantânea", badge: "BSC • 0s Delay" },
    "1M": { label: "Oráculo Sincronizado", badge: "PancakeSwap + Fiat" },
    "3M": { label: "Custódia Própria", badge: "Non-Custodial" },
    "1A": { label: "Rede Global ePay", badge: "Multi-Moeda" },
  };

  const currentInfo = pnlData[selectedTimeframe];

  return (
    <div className="w-full bg-[#07111e]/95 text-white rounded-3xl border border-emerald-500/25 p-5 md:p-7 shadow-2xl relative overflow-hidden select-none">
      {/* Luzes de Fundo Tricolor ePay */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* CABEÇALHO QUICKCHECK */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/80 mb-6 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1">
            <span className="w-2 h-4 rounded-sm bg-emerald-500" />
            <span className="w-2 h-4 rounded-sm bg-amber-400" />
            <span className="w-2 h-4 rounded-sm bg-red-500" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-white block">
              QuickCheck de Saldo On-Chain
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {isConnected && address
                ? `${address.slice(0, 8)}...${address.slice(-6)}`
                : "Carteira não conectada"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-xl transition cursor-pointer"
            title="Atualizar Saldos On-Chain"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                isLoading || loadingRates ? "animate-spin text-amber-400" : ""
              }`}
            />
            <span>Atualizar</span>
          </button>
          <button
            type="button"
            onClick={toggleHideBalance}
            className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl transition cursor-pointer"
            title={hideBalance ? "Mostrar Saldos" : "Ocultar Saldos"}
          >
            {hideBalance ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* RESUMO DO VALOR TOTAL EM USD & MOEDA LOCAL */}
      <div className="space-y-2 mb-6 relative z-10">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-bold tracking-wider uppercase">
          <Wallet className="w-3.5 h-3.5 text-amber-400" />
          <span>Património Disponível na Carteira</span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            {hideBalance ? "••••••••" : `$${totalUSD.toFixed(2)}`}
          </h2>
          <span className="text-xs text-slate-400 font-mono">USD</span>
          {!hideBalance && (
            <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
              ≈{" "}
              {totalLocal.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {fiatCurrency}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 pt-1">
          <TrendingUp className="w-4 h-4" />
          <span>{currentInfo.label}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-full">
            {currentInfo.badge}
          </span>
        </div>
      </div>

      {/* GRÁFICO VECTORIAL DE TENDÊNCIA */}
      <div className="relative w-full h-24 my-4">
        <svg
          className="w-full h-full overflow-visible"
          viewBox="0 0 400 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="epayChartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <path
            d="M 0,72 Q 100,82 200,58 T 380,16 L 380,100 L 0,100 Z"
            fill="url(#epayChartGrad)"
          />

          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            d="M 0,72 Q 100,82 200,58 T 380,16"
            fill="none"
            stroke="#10B981"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <g transform="translate(380, 16)">
            <circle r="6" fill="#10B981" className="animate-ping opacity-75" />
            <circle r="4" fill="#F59E0B" stroke="#07111e" strokeWidth="2" />
          </g>
        </svg>
      </div>

      {/* SELETOR DE JANELA */}
      <div className="grid grid-cols-4 gap-2 bg-[#040b14] p-1 rounded-xl border border-slate-800 mb-6">
        {(["7D", "1M", "3M", "1A"] as Timeframe[]).map((tf) => (
          <button
            key={tf}
            type="button"
            onClick={() => setSelectedTimeframe(tf)}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              selectedTimeframe === tf
                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tf === "7D"
              ? "7 D"
              : tf === "1M"
              ? "1 M"
              : tf === "3M"
              ? "3 M"
              : "1 A"}
          </button>
        ))}
      </div>

      {/* ALOCAÇÃO DE ATIVOS (DONUT CHART) */}
      <div className="space-y-3 mb-6 pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <PieChart className="w-3.5 h-3.5 text-amber-400" />
            Alocação dos 4 Ativos ePay
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-[#040b14] p-4 rounded-2xl border border-slate-800">
          <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
            <svg
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 36 36"
            >
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3.8"
              />
              {
                tokens.reduce(
                  (acc, token) => {
                    const amount = Number(
                      formatUnits(token.balance, token.decimals)
                    );
                    const value = amount * token.price;
                    const pct = totalUSD > 0 ? (value / totalUSD) * 100 : 0;

                    if (pct <= 0) return acc;

                    const strokeDasharray = `${pct} ${100 - pct}`;
                    const strokeDashoffset = acc.offset;

                    acc.rendered.push(
                      <circle
                        key={token.symbol}
                        cx="18"
                        cy="18"
                        r="15.9155"
                        fill="none"
                        stroke={token.color}
                        strokeWidth="3.8"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={-strokeDashoffset}
                        className="transition-all duration-700 ease-out"
                      />
                    );

                    acc.offset += pct;
                    return acc;
                  },
                  { offset: 0, rendered: [] as React.ReactNode[] }
                ).rendered
              }
            </svg>

            <div className="absolute text-center">
              <Sparkles className="w-4 h-4 text-amber-400 mx-auto mb-0.5" />
              <span className="text-[9px] text-slate-400 font-bold block">
                Ativos
              </span>
              <span className="text-xs font-black text-white font-mono">
                {tokens.length}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {tokens.map((token) => {
              const amount = Number(formatUnits(token.balance, token.decimals));
              const value = amount * token.price;
              const pct =
                totalUSD > 0 ? ((value / totalUSD) * 100).toFixed(2) : "0.00";

              return (
                <div
                  key={token.symbol}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: token.color }}
                    />
                    <span className="text-slate-300 font-bold">
                      {token.name}
                    </span>
                  </div>
                  <span className="font-mono font-black text-white">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* LISTA DOS 4 ATIVOS COM SALDO REAL E PREÇO AO VIVO */}
      <div className="space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
          Saldos na Carteira (QuickCheck)
        </h3>

        {tokens.map((token, i) => {
          const amount = Number(formatUnits(token.balance, token.decimals));
          const value = amount * token.price;
          const pct = totalUSD > 0 ? (value / totalUSD) * 100 : 0;

          return (
            <motion.div
              key={token.symbol}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-[#040b14] border border-slate-800/90 hover:border-emerald-500/40 rounded-2xl p-4 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-xl bg-black/50 p-1 border border-slate-800">
                    <Image
                      src={token.icon}
                      alt={token.symbol}
                      width={32}
                      height={32}
                      className="rounded-lg object-contain"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white">
                        {token.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-white/5 text-slate-400 rounded">
                        {token.symbol}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 font-mono mt-0.5">
                      ${token.price.toFixed(token.priceDecimals)}{" "}
                      <span className="text-emerald-400 text-[10px]">
                        {token.change24h}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-black text-white font-mono">
                    {hideBalance
                      ? "••••"
                      : amount.toFixed(token.symbol === "ECOIN" ? 2 : 4)}
                  </div>
                  <div className="text-xs text-emerald-400 font-mono mt-0.5">
                    {hideBalance ? "••••" : `$${value.toFixed(2)}`}
                  </div>
                </div>
              </div>

              <div className="w-full bg-slate-900 h-1.5 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: token.color,
                  }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* BOTÕES DE AÇÃO RÁPIDA EPAY */}
      <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-slate-800/80">
        <Link
          href="/eFinancialSuite/ePay/agent/deposit"
          onClick={onSwitchToDeposit}
          className="flex items-center justify-center gap-1.5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs rounded-xl transition active:scale-95 shadow-lg"
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>Depositar</span>
        </Link>

        <Link
          href="/eFinancialSuite/ePay/agent/withdraw"
          className="flex items-center justify-center gap-1.5 py-3 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold text-xs rounded-xl border border-rose-500/30 transition active:scale-95"
        >
          <ArrowUpRight className="w-4 h-4" />
          <span>Levantar</span>
        </Link>

        <Link
          href="/buyeCoin"
          className="flex items-center justify-center gap-1.5 py-3 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 transition active:scale-95"
        >
          <Repeat className="w-4 h-4" />
          <span>Comprar</span>
        </Link>
      </div>

      <div className="mt-5 text-center text-[10px] text-slate-400 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>
          Saldos lidos diretamente dos contratos oficiais na BNB Smart Chain.
        </span>
      </div>
    </div>
  );
}