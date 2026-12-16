"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { formatUnits } from "viem";
import { useDexWallet } from "@/contexts/DexWalletContext";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import {
  Eye,
  EyeOff,
  TrendingUp,
  TrendingDown,
  Minus,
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

interface PriceSnapshot {
  prices: Record<string, number>;
  timestamp: number;
}

const SNAPSHOT_STORAGE_PREFIX = "epay_wallet_price_ref_v1";
const CURRENCY_STORAGE_KEY = "epay_agent_local_currency";

function formatSignedUsd(delta: number): string {
  const abs = Math.abs(delta);
  const sign = delta > 0 ? "+" : delta < 0 ? "-" : "";
  if (abs === 0) return "$0.00";
  if (abs < 0.0001) return `${sign}$${abs.toFixed(6)}`;
  if (abs < 0.01) return `${sign}$${abs.toFixed(6).replace(/0+$/, "")}`;
  return `${sign}$${abs.toFixed(2)}`;
}

function formatSignedPercent(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "-" : "";
  return `${sign}${Math.abs(pct).toFixed(2)}%`;
}

export default function EpayWalletDashboard({
  fiatCurrency: initialFiatCurrency = "MZN",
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

  // Estado e persistência da moeda local escolhida pelo utilizador (igual ao EpayAgentBalanceCheck)
  const [fiatCurrency, setFiatCurrency] = useState<string>(initialFiatCurrency);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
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
      localStorage.setItem(CURRENCY_STORAGE_KEY, newCode);
    } catch {
      // ignora
    }
  }, []);

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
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

  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("7D");
  const [baselinePrices, setBaselinePrices] = useState<Record<string, number>>({});
  const [portfolioHistory, setPortfolioHistory] = useState<number[]>([]);
  const lastRecordedRef = useRef<number>(0);

  // Preços atuais ao vivo vindos do oráculo
  const livePrices = useMemo(
    () => ({
      EUSD: Number(eusdPriceUsd) || 0,
      USDT: Number(usdtPriceUsd) || 0,
      ECOIN: Number(ecoinPriceUsd) || 0,
      BNB: Number(bnbPriceUsd) || 0,
    }),
    [eusdPriceUsd, usdtPriceUsd, ecoinPriceUsd, bnbPriceUsd]
  );

  // Carrega ou inicializa a referência de preço persistida para o timeframe selecionado
  useEffect(() => {
    const hasValidPrices =
      livePrices.ECOIN > 0 ||
      livePrices.USDT > 0 ||
      livePrices.BNB > 0 ||
      livePrices.EUSD > 0;

    if (!hasValidPrices || typeof window === "undefined") return;

    const storageKey = `${SNAPSHOT_STORAGE_PREFIX}:${selectedTimeframe}`;
    const maxAgeMs: Record<Timeframe, number> = {
      "7D": 7 * 24 * 60 * 60 * 1000,
      "1M": 30 * 24 * 60 * 60 * 1000,
      "3M": 90 * 24 * 60 * 60 * 1000,
      "1A": 365 * 24 * 60 * 60 * 1000,
    };

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed: PriceSnapshot = JSON.parse(raw);
        const isExpired =
          Date.now() - parsed.timestamp > maxAgeMs[selectedTimeframe];
        if (!isExpired && parsed.prices) {
          setBaselinePrices(parsed.prices);
          return;
        }
      }

      const freshSnapshot: PriceSnapshot = {
        prices: livePrices,
        timestamp: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(freshSnapshot));
      setBaselinePrices(livePrices);
    } catch {
      setBaselinePrices(livePrices);
    }
  }, [selectedTimeframe, livePrices]);

  // Definição dos 4 tokens oficiais ePay com preços, variações reais e conversão na moeda local
  const tokens = useMemo(() => {
    const rawTokens = [
      {
        name: "eDollar",
        symbol: "EUSD",
        balance: balances.eusd,
        decimals: 18,
        icon: "/crypto/edollar.png",
        price: livePrices.EUSD,
        priceDecimals: 2,
        color: "#10B981", // Verde Esmeralda ePay
      },
      {
        name: "USDT",
        symbol: "USDT",
        balance: balances.usdt,
        decimals: 18,
        icon: "/crypto/usdt2.png",
        price: livePrices.USDT,
        priceDecimals: 4,
        color: "#00E5FF", // Ciano
      },
      {
        name: "eCoin",
        symbol: "ECOIN",
        balance: balances.ecoin,
        decimals: 18,
        icon: "/crypto/ecoin1.png",
        price: livePrices.ECOIN,
        priceDecimals: 6,
        color: "#F59E0B", // Dourado ePay
      },
      {
        name: "BNB",
        symbol: "BNB",
        balance: balances.bnb,
        decimals: 18,
        icon: "/crypto/bnb.png",
        price: livePrices.BNB,
        priceDecimals: 2,
        color: "#EF4444", // Vermelho Rubi ePay
      },
    ];

    return rawTokens.map((t) => {
      const amount = Number(formatUnits(t.balance, t.decimals));
      const valueUsd = amount * t.price;
      const valueLocal = valueUsd * effectiveFiatPerUsd;

      const refPrice =
        baselinePrices[t.symbol] && baselinePrices[t.symbol] > 0
          ? baselinePrices[t.symbol]
          : t.price;

      const priceDiff = t.price - refPrice;
      const pctChange = refPrice > 0 ? (priceDiff / refPrice) * 100 : 0;
      const valueDeltaUsd = amount * priceDiff;

      return {
        ...t,
        amount,
        valueUsd,
        valueLocal,
        pctChange,
        valueDeltaUsd,
      };
    });
  }, [balances, livePrices, baselinePrices, effectiveFiatPerUsd]);

  // Cálculo do total real em USD e variação acumulada da carteira
  const { totalUSD, totalDeltaUSD, totalDeltaPct } = useMemo(() => {
    const currentTotal = tokens.reduce((sum, t) => sum + t.valueUsd, 0);
    const deltaTotal = tokens.reduce((sum, t) => sum + t.valueDeltaUsd, 0);
    const previousTotal = currentTotal - deltaTotal;
    const pctTotal =
      previousTotal > 0 ? (deltaTotal / previousTotal) * 100 : 0;

    return {
      totalUSD: currentTotal,
      totalDeltaUSD: deltaTotal,
      totalDeltaPct: pctTotal,
    };
  }, [tokens]);

  const totalLocal = totalUSD * effectiveFiatPerUsd;

  // Regista pontos reais do património para desenhar a curva SVG dinâmica
  useEffect(() => {
    if (totalUSD <= 0) return;
    if (
      Math.abs(totalUSD - lastRecordedRef.current) < 1e-8 &&
      portfolioHistory.length > 0
    ) {
      return;
    }
    lastRecordedRef.current = totalUSD;
    setPortfolioHistory((prev) => [...prev.slice(-23), totalUSD]);
  }, [totalUSD, portfolioHistory.length]);

  const isUp = totalDeltaUSD > 0.000001;
  const isDown = totalDeltaUSD < -0.000001;
  const trendColor = isDown ? "#F43F5E" : isUp ? "#10B981" : "#94A3B8";

  const { chartLinePath, chartAreaPath, lastPoint } = useMemo(() => {
    const points =
      portfolioHistory.length >= 2
        ? portfolioHistory
        : [totalUSD - totalDeltaUSD, totalUSD];

    const minVal = Math.min(...points);
    const maxVal = Math.max(...points);
    const span = maxVal - minVal;

    const coords = points.map((val, idx) => {
      const x = points.length === 1 ? 380 : (idx / (points.length - 1)) * 380;
      const normalized = span > 0 ? (val - minVal) / span : 0.5;
      const y = 82 - normalized * 64;
      return { x, y };
    });

    const line = coords
      .map(
        (pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
      )
      .join(" ");

    const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)},100 L 0,100 Z`;

    return {
      chartLinePath: line,
      chartAreaPath: area,
      lastPoint: coords[coords.length - 1],
    };
  }, [portfolioHistory, totalUSD, totalDeltaUSD]);

  const handleResetBaseline = () => {
    if (typeof window !== "undefined") {
      const storageKey = `${SNAPSHOT_STORAGE_PREFIX}:${selectedTimeframe}`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({ prices: livePrices, timestamp: Date.now() })
      );
      setBaselinePrices(livePrices);
    }
    refresh();
  };

  return (
    <div
      translate="no"
      data-no-translate="true"
      className="notranslate w-full bg-[#07111e]/95 text-white rounded-3xl border border-emerald-500/25 p-5 md:p-7 shadow-2xl relative overflow-hidden select-none"
    >
      {/* Luzes de Fundo Tricolor ePay */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div
        className="absolute bottom-0 left-0 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-700"
        style={{
          backgroundColor: isDown
            ? "rgba(244, 63, 94, 0.09)"
            : "rgba(245, 158, 11, 0.08)",
        }}
      />

      {/* CABEÇALHO QUICKCHECK + SELETOR DE MOEDA LOCAL */}
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-slate-800/80 mb-6 relative z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-2 h-4 rounded-sm bg-emerald-500" />
            <span className="w-2 h-4 rounded-sm bg-amber-400" />
            <span className="w-2 h-4 rounded-sm bg-red-500" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-black uppercase tracking-wider text-white block truncate">
              QuickCheck de Saldo On-Chain
            </span>
            <span className="text-[10px] font-mono text-slate-400 block truncate">
              {isConnected && address
                ? `${address.slice(0, 8)}...${address.slice(-6)}`
                : "Carteira não conectada"}
              {" • "}
              1 USD = {effectiveFiatPerUsd.toFixed(2)} {fiatCurrency}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <CurrencyDropdown
            value={fiatCurrency}
            onChange={handleCurrencyChange}
          />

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
            <span className="hidden sm:inline">Atualizar</span>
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

      {/* RESUMO DO VALOR TOTAL EM USD, MOEDA LOCAL & VARIAÇÃO AO VIVO */}
      <div className="space-y-2 mb-6 relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-bold tracking-wider uppercase">
            <Wallet className="w-3.5 h-3.5 text-amber-400" />
            <span>
              Património Disponível ({selectedCurrencyMeta?.name || fiatCurrency})
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetBaseline}
            title="Clique para recalibrar ponto de referência"
            className="text-[10px] font-mono text-slate-400 border-b border-dashed border-slate-600 hover:text-white transition cursor-pointer"
          >
            Ref ({selectedTimeframe})
          </button>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            {hideBalance ? "••••••••" : `$${totalUSD.toFixed(2)}`}
          </h2>
          <span className="text-xs text-slate-400 font-mono">USD</span>
          {!hideBalance && (
            <span className="text-xs md:text-sm font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full font-mono">
              {loadingRates
                ? "..."
                : `≈ ${totalLocal.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ${fiatCurrency}`}
            </span>
          )}
        </div>

        {/* Variação Live (Verde quando sobe, Vermelho quando baixa) */}
        <div
          className={`flex items-center gap-2 text-xs font-bold pt-1 transition-colors ${
            isDown
              ? "text-rose-400"
              : isUp
              ? "text-emerald-400"
              : "text-slate-400"
          }`}
        >
          {isDown ? (
            <TrendingDown className="w-4 h-4 shrink-0" />
          ) : isUp ? (
            <TrendingUp className="w-4 h-4 shrink-0" />
          ) : (
            <Minus className="w-4 h-4 shrink-0" />
          )}

          <span className="font-mono">
            {hideBalance ? "••••" : formatSignedUsd(totalDeltaUSD)}
          </span>

          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              isDown
                ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                : isUp
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-slate-800/70 border-slate-700 text-slate-400"
            }`}
          >
            {hideBalance ? "••••" : `(${formatSignedPercent(totalDeltaPct)})`}
          </span>

          <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-full ml-auto">
            BSC • Tempo Real
          </span>
        </div>
      </div>

      {/* GRÁFICO VECTORIAL DINÂMICO DE TENDÊNCIA */}
      <div className="relative w-full h-24 my-4">
        <svg
          className="w-full h-full overflow-visible"
          viewBox="0 0 400 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="epayChartGradDynamic" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={trendColor} stopOpacity="0.32" />
              <stop offset="100%" stopColor={trendColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <path d={chartAreaPath} fill="url(#epayChartGradDynamic)" />

          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            d={chartLinePath}
            fill="none"
            stroke={trendColor}
            strokeWidth="3"
            strokeLinecap="round"
          />

          <g transform={`translate(${lastPoint.x}, ${lastPoint.y})`}>
            <circle
              r="6"
              fill={trendColor}
              className="animate-ping opacity-75"
            />
            <circle
              r="4"
              fill="#F59E0B"
              stroke="#07111e"
              strokeWidth="2"
            />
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
                    const pct =
                      totalUSD > 0 ? (token.valueUsd / totalUSD) * 100 : 0;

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
              const pct =
                totalUSD > 0
                  ? ((token.valueUsd / totalUSD) * 100).toFixed(2)
                  : "0.00";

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

      {/* LISTA DOS 4 ATIVOS COM SALDO REAL EM USD E MOEDA LOCAL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
            Saldos na Carteira (QuickCheck)
          </h3>
          <span className="text-[10px] font-mono font-bold text-amber-400">
            Valores em USD & {fiatCurrency}
          </span>
        </div>

        {tokens.map((token, i) => {
          const pct = totalUSD > 0 ? (token.valueUsd / totalUSD) * 100 : 0;
          const tokenUp =
            token.pctChange > 0.0001 || token.valueDeltaUsd > 0.000001;
          const tokenDown =
            token.pctChange < -0.0001 || token.valueDeltaUsd < -0.000001;

          const changeColorClass = tokenDown
            ? "text-rose-400"
            : tokenUp
            ? "text-emerald-400"
            : "text-slate-400";

          return (
            <motion.div
              key={token.symbol}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-[#040b14] border border-slate-800/90 hover:border-emerald-500/40 rounded-2xl p-4 transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 shrink-0 rounded-xl bg-black/50 p-1 border border-slate-800">
                    <Image
                      src={token.icon}
                      alt={token.symbol}
                      width={32}
                      height={32}
                      className="rounded-lg object-contain"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white truncate">
                        {token.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-white/5 text-slate-400 rounded shrink-0">
                        {token.symbol}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1.5">
                      <span>${token.price.toFixed(token.priceDecimals)}</span>
                      <span className={`text-[10px] font-bold ${changeColorClass}`}>
                        {formatSignedPercent(token.pctChange)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-black text-white font-mono">
                    {hideBalance
                      ? "••••"
                      : `$${token.valueUsd.toFixed(
                          token.valueUsd > 0 && token.valueUsd < 1 ? 4 : 2
                        )}`}
                  </div>

                  {/* Equivalente em Moeda Local (ex: MZN, ZAR, BRL, EUR, etc.) */}
                  <div className="text-[11px] font-black font-mono text-amber-400 mt-0.5">
                    {hideBalance
                      ? "••••"
                      : loadingRates
                      ? "..."
                      : `≈ ${token.valueLocal.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })} ${fiatCurrency}`}
                  </div>

                  <div className="flex items-center justify-end gap-2 text-xs font-mono mt-0.5">
                    <span className="text-slate-400">
                      {hideBalance
                        ? "••••"
                        : `${token.amount.toFixed(
                            token.symbol === "ECOIN" ? 2 : 4
                          )} ${token.symbol}`}
                    </span>
                    <span className={`font-bold ${changeColorClass}`}>
                      {hideBalance
                        ? "••••"
                        : formatSignedUsd(token.valueDeltaUsd)}
                    </span>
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