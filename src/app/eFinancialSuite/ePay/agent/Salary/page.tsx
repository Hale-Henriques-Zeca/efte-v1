"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import EdenActivityHistoryPanel from "@/components/edenActivityRegistry/EdenActivityHistoryPanel";
import {
  useEpayAgentPrizePool,
  PRIZE_TOKENS,
  PrizeTokenKey,
} from "@/hooks/ePayAgentSystem/useEpayAgentPrizePool";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  ArrowLeft,
  Coins,
  Award,
  TrendingUp,
  Clock,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Zap,
  History,
  ExternalLink,
  Info,
  Wallet,
  LayoutDashboard,
  ArrowDownToLine,
  Crown,
  Percent,
  Settings,
  Activity,
} from "lucide-react";

type ActiveTab = "vaults" | "activity";

export default function AgentSalaryPage() {
  const {
    address,
    isConnected,
    isContractConfigured,
    isLoading,
    metricsByToken,
    claimingToken,
    pingingToken,
    txError,
    lastTxHash,
    claimSalary,
    pingStream,
    refetch,
  } = useEpayAgentPrizePool();

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
    fiatPerUsd,
  } = useEpayLiveRates("MZN");

  const [selectedToken, setSelectedToken] = useState<PrizeTokenKey>("USDT");
  const [activeTab, setActiveTab] = useState<ActiveTab>("vaults");

  const pricesUsd: Record<PrizeTokenKey, number> = {
    USDT: usdtPriceUsd,
    EUSD: eusdPriceUsd,
    ECOIN: ecoinPriceUsd,
    BNB: bnbPriceUsd,
  };

  // Património total pendente somado nas 4 moedas (em USD e MZN)
  const totals = useMemo(() => {
    let grossUsd = 0;
    let dailyUsd = 0;

    PRIZE_TOKENS.forEach((t) => {
      const m = metricsByToken[t.key];
      if (!m) return;
      grossUsd += m.pendingFormatted * pricesUsd[t.key];
      dailyUsd += m.perDayFormatted * pricesUsd[t.key];
    });

    return {
      grossUsd,
      netUsd: grossUsd * 0.9,
      netMzn: grossUsd * 0.9 * fiatPerUsd,
      dailyUsd,
    };
  }, [metricsByToken, pricesUsd, fiatPerUsd]);

  const activeMetric = metricsByToken[selectedToken];
  const activePriceUsd = pricesUsd[selectedToken];

  const sidebarLinks = [
    {
      label: "Painel Geral ePay",
      href: "/eFinancialSuite/ePay/agent",
      icon: LayoutDashboard,
    },
    {
      label: "Client Deposit",
      href: "/eFinancialSuite/ePay/agent/AgentDeposit",
      icon: ArrowDownToLine,
    },
    {
      label: "Agent Leader Office",
      href: "/eFinancialSuite/ePay/agent/AgentLeaderOffice",
      icon: Crown,
    },
    {
      label: "Comissões",
      href: "/eFinancialSuite/ePay/agent/commissions",
      icon: Percent,
    },
    {
      label: "Configurações",
      href: "/eFinancialSuite/ePay/agent/settings",
      icon: Settings,
    },
  ];

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020617] text-slate-100 flex font-sans relative overflow-x-hidden"
    >
      {/* Ambient Glows */}
      <div className="fixed -top-24 -right-20 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 left-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-24 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* =====================================================================
          SIDEBAR DESKTOP / WINDOWS (FIXA À ESQUERDA EM ECRÃS LG+)
      ===================================================================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:shrink-0 bg-[#050d1a]/95 border-r border-slate-800/90 pt-26 pb-8 px-4 justify-between sticky top-0 h-screen z-30">
        <div className="space-y-6">
          {/* Identidade do Módulo */}
          <div className="px-3 py-3 rounded-2xl bg-gradient-to-br from-purple-950/50 via-slate-900 to-emerald-950/30 border border-purple-500/30">
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-300 block">
              EdenKingDom ePay
            </span>
            <h2 className="text-sm font-black text-white mt-0.5">
              Portal Salarial On-Chain
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              EPayAgentPrizePool • BSC
            </p>
          </div>

          {/* Separadores Internos desta Página */}
          <div className="space-y-1.5">
            <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500 block">
              Área Salarial
            </span>

            <button
              type="button"
              onClick={() => setActiveTab("vaults")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-black transition cursor-pointer ${
                activeTab === "vaults"
                  ? "bg-purple-600/20 border border-purple-500/50 text-purple-200 shadow-md"
                  : "text-slate-400 hover:text-white hover:bg-slate-900/80"
              }`}
            >
              <Coins className="w-4 h-4 text-purple-400" />
              <span>Cofres & Saque Salarial</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("activity")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-black transition cursor-pointer ${
                activeTab === "activity"
                  ? "bg-amber-500/20 border border-amber-500/50 text-amber-200 shadow-md"
                  : "text-slate-400 hover:text-white hover:bg-slate-900/80"
              }`}
            >
              <Activity className="w-4 h-4 text-amber-400" />
              <span>Histórico EdenRegistry</span>
            </button>
          </div>

          {/* Atalhos Rápidos do Ecossistema Agente */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500 block">
              Navegação Rápida
            </span>
            {sidebarLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-emerald-300 hover:bg-slate-900/70 transition"
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Rodapé da Sidebar Desktop */}
        <div className="p-3.5 rounded-2xl bg-[#030812] border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Auditoria Ativa</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Todos os saques gravam <code className="text-amber-300">SALARY_CLAIM</code> automaticamente no EdenActivityRegistry.
          </p>
        </div>
      </aside>

      {/* =====================================================================
          CONTEÚDO PRINCIPAL (DESKTOP & MOBILE)
      ===================================================================== */}
      <main className="flex-1 min-w-0 pt-22 lg:pt-28 pb-32 lg:pb-16 px-4 sm:px-6 lg:px-10 relative z-10">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* HEADER RESPONSIVO */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#07111e]/90 border border-slate-800/90 p-5 sm:p-6 rounded-3xl backdrop-blur-xl">
            <div className="space-y-1">
              <Link
                href="/eFinancialSuite/ePay/agent"
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-purple-400 transition mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Painel ePay</span>
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-purple-500/15 border border-purple-500/40 text-purple-300">
                  EPayAgentPrizePool • On-Chain Salary
                </span>
                {!isContractConfigured && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/15 border border-amber-500/40 text-amber-300">
                    Aguardando Endereço Proxy
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-emerald-400 to-amber-400">
                SALÁRIO & PRÉMIOS POR SCORE
              </h1>
              <p className="text-xs text-slate-400 max-w-2xl">
                Ganhos acumulados automaticamente pelo volume de depósitos e
                levantamentos processados pela sua carteira.{" "}
                <strong className="text-slate-200">
                  90% cai líquido na sua carteira
                </strong>{" "}
                (10% taxa do Collector).
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-center">
              <button
                type="button"
                onClick={() => refetch()}
                className="p-2.5 rounded-xl bg-[#040b14] border border-slate-800 text-slate-300 hover:text-purple-400 transition cursor-pointer"
                title="Sincronizar Saldos On-Chain"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
                />
              </button>
              <ConnectButton showBalance={false} />
            </div>
          </div>

          {/* TABS SUPERIORES RÁPIDAS (VISÍVEIS EM TABLET & DESKTOP) */}
          <div className="hidden sm:flex items-center gap-2 bg-[#07111e]/80 border border-slate-800 p-1.5 rounded-2xl w-fit">
            <button
              type="button"
              onClick={() => setActiveTab("vaults")}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === "vaults"
                  ? "bg-purple-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Cofres & Saque Salarial</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("activity")}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition cursor-pointer ${
                activeTab === "activity"
                  ? "bg-amber-500 text-slate-950 shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Transações On-Chain (EdenRegistry)</span>
            </button>
          </div>

          {activeTab === "vaults" ? (
            <>
              {/* COMO FUNCIONA — EXPLICAÇÃO RÁPIDA */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-[#07111e]/85 border border-slate-800/90 rounded-2xl p-4 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white">
                      1. Opere Depósitos & Saques
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Cada operação aprovada grava automaticamente o seu{" "}
                      <strong className="text-emerald-300">Score</strong> na
                      moeda movimentada.
                    </p>
                  </div>
                </div>

                <div className="bg-[#07111e]/85 border border-slate-800/90 rounded-2xl p-4 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white">
                      2. Acúmulo Instantâneo + 24h Stream
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      O pool distribui prêmios instantâneos e liberta o{" "}
                      <strong className="text-purple-300">rewardBuffer</strong>{" "}
                      a cada hora proporcional ao seu score.
                    </p>
                  </div>
                </div>

                <div className="bg-[#07111e]/85 border border-slate-800/90 rounded-2xl p-4 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white">
                      3. Saque Exclusivo pela Sua Carteira
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Só o endereço titular (
                      <code className="text-amber-300">msg.sender</code>) pode
                      sacar. O recibo{" "}
                      <code className="text-amber-300">SALARY_CLAIM</code> fica
                      auditável.
                    </p>
                  </div>
                </div>
              </div>

              {/* RESUMO GLOBAL CONSOLIDADO */}
              <div className="bg-gradient-to-br from-[#0b1729] via-[#07111e] to-[#110d24] border border-purple-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-center">
                  <div className="sm:col-span-2 space-y-1.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5" />
                      Salário Líquido Disponível (4 Moedas)
                    </span>
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="text-3xl sm:text-4xl font-black text-white font-mono">
                        ${totals.netUsd.toFixed(4)}
                      </span>
                      <span className="text-xs font-black px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                        ≈{" "}
                        {totals.netMzn.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{" "}
                        MZN
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Bruto acumulado: ${totals.grossUsd.toFixed(4)} USD •
                      Rendimento diário estimado: +${totals.dailyUsd.toFixed(4)}
                      /dia
                    </p>
                  </div>

                  <div className="bg-[#040b14]/90 border border-slate-800 rounded-2xl p-4 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Carteira Titular
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400 block truncate">
                      {isConnected && address
                        ? `${address.slice(0, 10)}...${address.slice(-8)}`
                        : "Conecte a carteira"}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Divisão: 90% Beneficiário / 10% Rede
                    </span>
                  </div>
                </div>
              </div>

              {/* ALERTAS DE TRANSAÇÃO */}
              {txError && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{txError}</span>
                </div>
              )}

              {lastTxHash && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Operação confirmada na BNB Smart Chain!</span>
                  </div>
                  <a
                    href={`https://bscscan.com/tx/${lastTxHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:underline shrink-0"
                  >
                    <span>BscScan</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* SELETOR / CARTÕES DAS 4 MOEDAS (2x2 MOBILE, 4 COLUNAS DESKTOP) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {PRIZE_TOKENS.map((token) => {
                  const m = metricsByToken[token.key];
                  const isSelected = selectedToken === token.key;
                  const usdVal =
                    (m?.netAfterFeeFormatted ?? 0) * pricesUsd[token.key];

                  return (
                    <button
                      key={token.key}
                      type="button"
                      onClick={() => setSelectedToken(token.key)}
                      className={`p-4 rounded-3xl border text-left transition-all cursor-pointer space-y-3 ${
                        isSelected
                          ? "bg-[#0b192c] border-purple-400 shadow-lg shadow-purple-950/50 scale-[1.01]"
                          : "bg-[#07111e]/90 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Image
                            src={token.icon}
                            alt={token.symbol}
                            width={28}
                            height={28}
                            className="rounded-full"
                          />
                          <div>
                            <span className="block text-xs font-black text-white">
                              {token.symbol}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Share: {(m?.sharePercent ?? 0).toFixed(2)}%
                            </span>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                        )}
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 block">
                          Disponível Líquido (90%)
                        </span>
                        <span className="text-base sm:text-lg font-black font-mono text-white block truncate">
                          {(m?.netAfterFeeFormatted ?? 0).toFixed(
                            token.key === "ECOIN" ? 2 : 4
                          )}
                        </span>
                        <span className="text-[11px] font-mono text-emerald-400">
                          ≈ ${usdVal.toFixed(2)} USD
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* PAINEL DETALHADO DA MOEDA SELECIONADA */}
              {activeMetric && (
                <motion.div
                  key={selectedToken}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  {/* COLUNA ESQUERDA: SCORE, PROJEÇÕES & AÇÃO DE SAQUE */}
                  <div className="lg:col-span-7 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <Image
                          src={activeMetric.config.icon}
                          alt={activeMetric.config.symbol}
                          width={38}
                          height={38}
                          className="rounded-2xl"
                        />
                        <div>
                          <h2 className="text-base sm:text-lg font-black text-white">
                            Cofre Salarial • {activeMetric.config.name}
                          </h2>
                          <span className="text-xs text-slate-400">
                            Liquidez total no Pool:{" "}
                            <strong className="text-slate-200 font-mono">
                              {activeMetric.poolLiquidityFormatted.toFixed(4)}{" "}
                              {activeMetric.config.symbol}
                            </strong>
                          </span>
                        </div>
                      </div>

                      {activeMetric.canPingStream && (
                        <button
                          type="button"
                          disabled={pingingToken === selectedToken}
                          onClick={() => pingStream(selectedToken)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black transition cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>
                            {pingingToken === selectedToken
                              ? "Libertando..."
                              : "Libertar Stream 1h"}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* MÉTRICAS DE SCORE & PARTICIPAÇÃO */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
                        <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          Meu Score
                        </span>
                        <span className="text-sm sm:text-base font-black font-mono text-white mt-1 block">
                          {activeMetric.userScoreFormatted.toLocaleString(
                            "en-US",
                            {
                              maximumFractionDigits: 2,
                            }
                          )}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Fatia do Pool
                        </span>
                        <span className="text-sm sm:text-base font-black font-mono text-purple-300 mt-1 block">
                          {activeMetric.sharePercent.toFixed(2)}%
                        </span>
                      </div>

                      <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Buffer 24h Stream
                        </span>
                        <span className="text-sm sm:text-base font-black font-mono text-emerald-400 mt-1 block">
                          {activeMetric.rewardBufferFormatted.toFixed(4)}{" "}
                          {activeMetric.config.symbol}
                        </span>
                      </div>
                    </div>

                    {/* PROJEÇÕES DE GANHO (HORA / DIA / 7D / 30D) */}
                    <div className="bg-[#040b14] border border-slate-800 rounded-2xl p-4 space-y-3">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                        Projeção de Rendimento Contínuo (
                        {activeMetric.config.symbol})
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-slate-500 block">Por Hora</span>
                          <span className="font-mono font-bold text-white">
                            {activeMetric.perHourFormatted.toFixed(5)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">24 Horas</span>
                          <span className="font-mono font-bold text-emerald-400">
                            {activeMetric.perDayFormatted.toFixed(4)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">7 Dias</span>
                          <span className="font-mono font-bold text-cyan-300">
                            {activeMetric.next7dFormatted.toFixed(4)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">30 Dias</span>
                          <span className="font-mono font-bold text-purple-300">
                            {activeMetric.next30dFormatted.toFixed(4)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* RESUMO DO SAQUE */}
                    <div className="bg-[#040b14] border border-purple-500/25 rounded-2xl p-4 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>Prémio Bruto Acumulado:</span>
                        <span className="font-mono font-bold text-white">
                          {activeMetric.pendingFormatted.toFixed(6)}{" "}
                          {activeMetric.config.symbol}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Taxa EPayCommissionCollector (10%):</span>
                        <span className="font-mono">
                          -{(activeMetric.pendingFormatted * 0.1).toFixed(6)}{" "}
                          {activeMetric.config.symbol}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-black text-emerald-400">
                        <span>Você Recebe na Carteira (90%):</span>
                        <span className="font-mono">
                          {activeMetric.netAfterFeeFormatted.toFixed(6)}{" "}
                          {activeMetric.config.symbol} (≈ $
                          {(
                            activeMetric.netAfterFeeFormatted * activePriceUsd
                          ).toFixed(2)}
                          )
                        </span>
                      </div>
                    </div>

                    {/* BOTÃO DE SAQUE DESKTOP */}
                    <button
                      type="button"
                      disabled={
                        !isConnected ||
                        activeMetric.pendingRaw === 0n ||
                        claimingToken === selectedToken
                      }
                      onClick={() => claimSalary(selectedToken)}
                      className="hidden lg:flex w-full h-13 rounded-2xl bg-gradient-to-r from-purple-600 via-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-40 text-white font-black text-sm items-center justify-center gap-2 shadow-xl transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Coins className="w-4 h-4" />
                      <span>
                        {claimingToken === selectedToken
                          ? "Processando Saque na BSC..."
                          : `Sacar ${activeMetric.netAfterFeeFormatted.toFixed(
                              4
                            )} ${activeMetric.config.symbol} Líquidos`}
                      </span>
                    </button>
                  </div>

                  {/* COLUNA DIREITA: HISTÓRICO DIRETO DO CONTRATO */}
                  <div className="lg:col-span-5 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                        <History className="w-4 h-4 text-purple-400" />
                        Saques no Pool ({activeMetric.config.symbol})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("activity")}
                        className="text-[10px] font-black text-amber-400 hover:underline cursor-pointer"
                      >
                        Ver Registry Completo →
                      </button>
                    </div>

                    {activeMetric.claimHistory.length === 0 ? (
                      <div className="py-10 text-center space-y-2">
                        <Info className="w-7 h-7 text-slate-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-400">
                          Nenhum saque registado nesta moeda ainda.
                        </p>
                        <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                          Continue operando depósitos e levantamentos para
                          acumular score e desbloquear o seu salário.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                        {activeMetric.claimHistory.map((item, idx) => (
                          <div
                            key={`${item.timestamp}-${idx}`}
                            className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-black text-emerald-400 block">
                                +{(item.amount * 0.9).toFixed(4)}{" "}
                                {activeMetric.config.symbol} líquido
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                Bruto: {item.amount.toFixed(4)} •{" "}
                                {new Date(
                                  item.timestamp * 1000
                                ).toLocaleString()}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[10px] font-black">
                              PAGO
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-400">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        Auditado pelo <strong>EdenActivityRegistry</strong> na
                        BNB Smart Chain.
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            /* =================================================================
               PAINEL COMPLETO DO EDEN ACTIVITY REGISTRY ON-CHAIN
            ================================================================= */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#07111e]/90 border border-amber-500/30 rounded-2xl px-4 py-3">
                <span className="text-xs font-bold text-amber-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  Registo Imutável On-Chain • Inclui recibos{" "}
                  <code className="text-amber-300">SALARY_CLAIM</code>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("vaults")}
                  className="text-xs font-black text-purple-300 hover:text-white transition cursor-pointer"
                >
                  ← Voltar aos Cofres Salariais
                </button>
              </div>

              <EdenActivityHistoryPanel />
            </div>
          )}
        </div>
      </main>

      {/* =====================================================================
          MOBILE BAR INFERIOR FIXA PARA SMARTPHONES (< LG)
      ===================================================================== */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#050c17]/95 backdrop-blur-xl border-t border-slate-800 px-3 py-2.5 shadow-2xl">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          {/* Botão Tab 1: Cofres */}
          <button
            type="button"
            onClick={() => setActiveTab("vaults")}
            className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl text-[10px] font-black transition ${
              activeTab === "vaults"
                ? "bg-purple-600/20 text-purple-300 border border-purple-500/40"
                : "text-slate-400"
            }`}
          >
            <Coins className="w-4 h-4 mb-0.5" />
            <span>Cofres</span>
          </button>

          {/* Botão Tab 2: Histórico Registry */}
          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl text-[10px] font-black transition ${
              activeTab === "activity"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-400"
            }`}
          >
            <Activity className="w-4 h-4 mb-0.5" />
            <span>On-Chain</span>
          </button>

          {/* Ação Rápida de Saque (Thumb-Zone) */}
          {activeMetric && (
            <button
              type="button"
              disabled={
                !isConnected ||
                activeMetric.pendingRaw === 0n ||
                claimingToken === selectedToken
              }
              onClick={() => claimSalary(selectedToken)}
              className="flex-1 h-11 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-emerald-600 disabled:opacity-40 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg"
            >
              <Coins className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {claimingToken === selectedToken
                  ? "Sacando..."
                  : `Sacar ${activeMetric.netAfterFeeFormatted.toFixed(3)} ${
                      activeMetric.config.symbol
                    }`}
              </span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}