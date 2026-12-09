"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useDexWallet } from "@/contexts/DexWalletContext";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Award,
  Clock,
  CheckCircle2,
  ThumbsUp,
  TrendingUp,
  Users,
  MessageSquarePlus,
  Filter,
} from "lucide-react";

interface AgentReview {
  id: string;
  clientName: string;
  clientWallet: string;
  rating: number;
  operationType: "DEPÓSITO" | "LEVANTAMENTO" | "TRANSFERÊNCIA";
  asset: "EUSD" | "USDT" | "ECOIN" | "BNB";
  amountFormatted: string;
  settlementTime: string;
  comment: string;
  date: string;
  verifiedOnChain: boolean;
}

const INITIAL_REVIEWS: AgentReview[] = [
  {
    id: "REV-8821",
    clientName: "Carlos M.",
    clientWallet: "0x91a4...38fC",
    rating: 5,
    operationType: "DEPÓSITO",
    asset: "USDT",
    amountFormatted: "15,000 MZN → 212.50 USDT",
    settlementTime: "1m 18s",
    comment:
      "Atendimento impecável via M-Pesa! Assim que confirmei o envio local, os USDT caíram na minha carteira BSC.",
    date: "Hoje, 11:40",
    verifiedOnChain: true,
  },
  {
    id: "REV-8814",
    clientName: "Anabela S.",
    clientWallet: "0x44d8...19bA",
    rating: 5,
    operationType: "LEVANTAMENTO",
    asset: "EUSD",
    amountFormatted: "350.00 EUSD → 22,365 MZN",
    settlementTime: "2m 05s",
    comment:
      "Troquei meus eDollar por dinheiro na conta e-Mola sem complicações. Agente muito profissional e transparente.",
    date: "Ontem, 17:15",
    verifiedOnChain: true,
  },
  {
    id: "REV-8799",
    clientName: "João P.",
    clientWallet: "0x72c1...80eD",
    rating: 5,
    operationType: "DEPÓSITO",
    asset: "ECOIN",
    amountFormatted: "8,500 MZN → 11,200 ECOIN",
    settlementTime: "1m 35s",
    comment:
      "Liquidez imediata em eCoin e taxa justa. Recomendo a toda a comunidade EdenKingDom!",
    date: "06/12/2026",
    verifiedOnChain: true,
  },
  {
    id: "REV-8780",
    clientName: "Fátima N.",
    clientWallet: "0x18e9...62fB",
    rating: 4,
    operationType: "TRANSFERÊNCIA",
    asset: "BNB",
    amountFormatted: "0.45 BNB",
    settlementTime: "2m 40s",
    comment:
      "Tudo certo com o envio de BNB para gás na minha carteira MetaMask. Rápido e seguro.",
    date: "04/12/2026",
    verifiedOnChain: true,
  },
];

const RATING_BREAKDOWN = [
  { stars: 5, count: 412, pct: 94 },
  { stars: 4, count: 21, pct: 5 },
  { stars: 3, count: 4, pct: 1 },
  { stars: 2, count: 0, pct: 0 },
  { stars: 1, count: 0, pct: 0 },
];

export default function AgentReputationPage() {
  const { address, isConnected } = useDexWallet();

  const [reviews, setReviews] = useState<AgentReview[]>(INITIAL_REVIEWS);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [newComment, setNewComment] = useState<string>("");
  const [newRating, setNewRating] = useState<number>(5);
  const [newOpType, setNewOpType] =
    useState<AgentReview["operationType"]>("DEPÓSITO");

  const filteredReviews =
    filterType === "ALL"
      ? reviews
      : reviews.filter((r) => r.operationType === filterType);

  const averageScore = (
    reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
  ).toFixed(2);

  const handleAddMockReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const created: AgentReview = {
      id: `REV-${Math.floor(1000 + Math.random() * 9000)}`,
      clientName: "Cliente Verificado",
      clientWallet: address
        ? `${address.slice(0, 6)}...${address.slice(-4)}`
        : "0x6df0...8337",
      rating: newRating,
      operationType: newOpType,
      asset: "USDT",
      amountFormatted: "100.00 USDT",
      settlementTime: "1m 12s",
      comment: newComment.trim(),
      date: "Agora mesmo (Mock)",
      verifiedOnChain: true,
    };

    setReviews((prev) => [created, ...prev]);
    setNewComment("");
  };

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020617] text-slate-100 pt-24 lg:pt-28 pb-16 px-4 sm:px-6 lg:px-10 font-sans relative overflow-x-hidden"
    >
      {/* Glows Ambientais */}
      <div className="fixed -top-24 -right-20 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 -left-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#07111e]/90 border border-slate-800/90 p-5 sm:p-6 rounded-3xl backdrop-blur-xl">
          <div className="space-y-1">
            <Link
              href="/eFinancialSuite/ePay/agent"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 transition mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Painel ePay</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/15 border border-amber-500/40 text-amber-300">
                Trust & Reputation Oracle • Nível Diamond
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400">
              REPUTAÇÃO & AVALIAÇÕES DO AGENTE
            </h1>
            <p className="text-xs text-slate-400">
              Índice de confiança calculado com base nas liquidações reais
              concluídas na BNB Smart Chain e avaliações verificadas dos
              clientes.
            </p>
          </div>

          <ConnectButton showBalance={false} />
        </div>

        {/* KPI CARDS DE CONFIANÇA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#07111e]/95 border border-amber-500/30 rounded-3xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>CLASSIFICAÇÃO GLOBAL</span>
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">
                {averageScore}
              </span>
              <span className="text-xs text-slate-400">/ 5.00</span>
            </div>
            <p className="text-[11px] text-amber-300 font-bold">
              437 avaliações verificadas on-chain
            </p>
          </div>

          <div className="bg-[#07111e]/95 border border-emerald-500/30 rounded-3xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>TAXA DE CONCLUSÃO</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-black text-emerald-400">99.7%</div>
            <p className="text-[11px] text-slate-400">
              0 disputas pendentes nos últimos 90 dias
            </p>
          </div>

          <div className="bg-[#07111e]/95 border border-cyan-500/30 rounded-3xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>TEMPO MÉDIO DE ENVIO</span>
              <Clock className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-3xl font-black text-cyan-300">1m 42s</div>
            <p className="text-[11px] text-slate-400">
              Liquidação rápida Cash-In & Cash-Out
            </p>
          </div>

          <div className="bg-[#07111e]/95 border border-purple-500/30 rounded-3xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>NÍVEL DE CREDENCIAÇÃO</span>
              <Award className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-black text-white">
              DIAMOND AGENT
            </div>
            <p className="text-[11px] text-purple-300 font-bold">
              {isConnected && address
                ? `${address.slice(0, 6)}...${address.slice(-4)}`
                : "Agente Oficial ePay"}
            </p>
          </div>
        </div>

        {/* CONTEÚDO PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* COLUNA ESQUERDA: DISTRIBUIÇÃO DE ESTRELAS + SIMULAR AVALIAÇÃO */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  Distribuição de Avaliações
                </h2>
                <span className="text-[11px] font-bold text-emerald-400">
                  99% Positivas
                </span>
              </div>

              <div className="space-y-2.5">
                {RATING_BREAKDOWN.map((row) => (
                  <div
                    key={row.stars}
                    className="flex items-center gap-3 text-xs"
                  >
                    <span className="w-10 font-mono font-bold text-amber-300 flex items-center gap-1">
                      {row.stars}
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    </span>
                    <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono text-slate-400">
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#040b14] border border-slate-800">
                  <Users className="w-4 h-4 text-emerald-400 mb-1" />
                  <span className="block font-black text-white">
                    318 Clientes
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Recorrentes na rede
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#040b14] border border-slate-800">
                  <ShieldCheck className="w-4 h-4 text-amber-400 mb-1" />
                  <span className="block font-black text-white">
                    KYC & Caução
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Garantia ativa on-chain
                  </span>
                </div>
              </div>
            </div>

            {/* SIMULADOR DE NOVA AVALIAÇÃO (MOCK) */}
            <form
              onSubmit={handleAddMockReview}
              className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                <MessageSquarePlus className="w-4 h-4" />
                <span>Simular Nova Avaliação de Cliente (Mock)</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= newRating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <select
                  value={newOpType}
                  onChange={(e) =>
                    setNewOpType(
                      e.target.value as AgentReview["operationType"]
                    )
                  }
                  className="bg-[#040b14] border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold text-white"
                >
                  <option value="DEPÓSITO">Depósito</option>
                  <option value="LEVANTAMENTO">Levantamento</option>
                  <option value="TRANSFERÊNCIA">Transferência</option>
                </select>
              </div>

              <textarea
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Escreva um comentário simulado sobre o atendimento do Agente..."
                className="w-full bg-[#040b14] border border-slate-800 rounded-2xl p-3.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Publicar Avaliação Mock
              </button>
            </form>
          </div>

          {/* COLUNA DIREITA: LISTA DE AVALIAÇÕES VERIFICADAS */}
          <div className="lg:col-span-7 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
                <Filter className="w-4 h-4 text-amber-400" />
                <span>Histórico de Feedback Verificado</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["ALL", "DEPÓSITO", "LEVANTAMENTO", "TRANSFERÊNCIA"].map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilterType(tab)}
                      className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase transition cursor-pointer ${
                        filterType === tab
                          ? "bg-amber-500 text-slate-950"
                          : "bg-[#040b14] text-slate-400 hover:text-white border border-slate-800"
                      }`}
                    >
                      {tab === "ALL" ? "Todas" : tab}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-3">
              {filteredReviews.map((rev, idx) => (
                <motion.div
                  key={rev.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="p-4 rounded-2xl bg-[#040b14] border border-slate-800/90 hover:border-amber-500/30 transition space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-xs font-black text-amber-300">
                        {rev.clientName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white">
                            {rev.clientName}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {rev.clientWallet}
                          </span>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-bold">
                          {rev.operationType} • {rev.amountFormatted}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-0.5 justify-end">
                        {Array.from({ length: 5 }).map((_, sIdx) => (
                          <Star
                            key={sIdx}
                            className={`w-3.5 h-3.5 ${
                              sIdx < rev.rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-700"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {rev.date} • ⏱ {rev.settlementTime}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    “{rev.comment}”
                  </p>

                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Transação comprovada na BSC ({rev.id})
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <ThumbsUp className="w-3 h-3" />
                      Útil
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}