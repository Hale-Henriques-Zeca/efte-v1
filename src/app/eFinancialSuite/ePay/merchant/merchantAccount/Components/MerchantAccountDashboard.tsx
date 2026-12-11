"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Store,
  UserCheck,
  Trophy,
  Coins,
  Building2,
  Crown,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { formatUnits } from "viem";
import { useEpayMerchant, MerchantTokenSymbol } from "@/hooks/ePayMerchant/useEpayMerchant";

const SYMBOLS: MerchantTokenSymbol[] = ["USDT", "EUSD", "ECOIN", "BNB"];

export default function MerchantAccountDashboard() {
  const {
    isMerchant,
    businessName,
    boundLeader,
    hasBoundLeader,
    prizePending,
    userScores,
    commissionBalances,
    registerMerchantAccount,
    bindLeader,
    claimMerchantPrize,
    claimMerchantCommission,
    txPending,
  } = useEpayMerchant();

  const [newBusinessName, setNewBusinessName] = useState("");
  const [leaderInput, setLeaderInput] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await registerMerchantAccount(newBusinessName.trim(), leaderInput.trim());
      setMsg({ ok: true, text: "Conta Comercial registada com sucesso na blockchain!" });
    } catch (err: any) {
      setMsg({ ok: false, text: err?.shortMessage || err?.message || "Erro ao registar." });
    }
  };

  const handleBindLeader = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await bindLeader(leaderInput.trim());
      setMsg({ ok: true, text: "Merchant Leader vinculado com sucesso!" });
      setLeaderInput("");
    } catch (err: any) {
      setMsg({ ok: false, text: err?.shortMessage || err?.message || "Erro ao vincular Leader." });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay/merchant"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao ePay Merchant
        </Link>

        {/* Navegação rápida para as subpastas de PayMerchant */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/eFinancialSuite/ePay/merchant/PayMerchant/MerchantOffice"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-[#D4AF37] text-slate-200 flex items-center gap-1.5"
          >
            <Building2 className="w-3.5 h-3.5 text-[#D4AF37]" /> Merchant Office
          </Link>
          <Link
            href="/eFinancialSuite/ePay/merchant/PayMerchant/MerchantLeaderOffice"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-[#D4AF37] text-slate-200 flex items-center gap-1.5"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" /> Leader Office
          </Link>
          <Link
            href="/eFinancialSuite/ePay/merchant/PayMerchant/MerchantCommissions"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-emerald-400 text-slate-200 flex items-center gap-1.5"
          >
            <Coins className="w-3.5 h-3.5 text-emerald-400" /> Comissões (10%)
          </Link>
          <Link
            href="/eFinancialSuite/ePay/merchant/PayMerchant/MerchantSalary"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-cyan-400 text-slate-200 flex items-center gap-1.5"
          >
            <Trophy className="w-3.5 h-3.5 text-cyan-400" /> Prize Pool
          </Link>
        </div>
      </div>

      {msg && (
        <div
          className={`p-3.5 rounded-xl text-xs border flex items-center gap-2 ${
            msg.ok
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Bloco 1: Registo Comercial & Vinculação de Merchant Leader */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="text-lg font-bold text-white">Perfil do Comerciante</h2>
          </div>

          {isMerchant ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <p className="text-xs text-emerald-400 font-semibold uppercase">
                Estabelecimento Ativo
              </p>
              <p className="text-lg font-bold text-white">{businessName}</p>
              <p className="text-xs text-slate-400">
                Recebe 99.9999% direto na carteira em cada pagamento recebido.
              </p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Nome da Loja / Empresa"
                value={newBusinessName}
                onChange={(e) => setNewBusinessName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
              <input
                type="text"
                placeholder="Endereço do Merchant Leader (Opcional: 0x...)"
                value={leaderInput}
                onChange={(e) => setLeaderInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono outline-none"
              />
              <button
                type="submit"
                disabled={txPending}
                className="w-full py-2.5 rounded-xl bg-[#D4AF37] text-slate-950 font-bold text-sm hover:opacity-95 disabled:opacity-50"
              >
                {txPending ? "Processando..." : "Registar Conta Comercial"}
              </button>
            </form>
          )}
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Vinculação de Merchant Leader</h2>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            20% de todas as taxas geradas nas suas operações são destinadas ao seu{" "}
            <strong className="text-white">Merchant Leader</strong> vinculado. Caso nenhum Leader
            esteja vinculado, essa parcela vai automaticamente para o{" "}
            <strong className="text-emerald-400">Pool de Referências do Ecossistema</strong>.
          </p>

          {hasBoundLeader ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <p className="text-xs text-slate-400">Merchant Leader Vinculado:</p>
              <p className="text-sm font-mono text-[#D4AF37] break-all mt-1">{boundLeader}</p>
            </div>
          ) : (
            <form onSubmit={handleBindLeader} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Endereço 0x do Merchant Leader"
                value={leaderInput}
                onChange={(e) => setLeaderInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono outline-none"
              />
              <button
                type="submit"
                disabled={txPending}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 disabled:opacity-50"
              >
                Vincular
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Bloco 2: Comissões Acumuladas (10% das Taxas -> Saque com 10% Taxa) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Coins className="w-5 h-5 text-emerald-400" /> Comissões Acumuladas (10% das Taxas)
            </h2>
            <p className="text-xs text-slate-400">
              Ao sacar, 90% líquido cai direto na sua carteira e 10% alimenta o coletor do
              ecossistema.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SYMBOLS.map((sym) => {
            const val = commissionBalances[sym] ?? 0n;
            return (
              <div
                key={sym}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-slate-400">{sym}</span>
                  <p className="text-lg font-bold text-white mt-1">
                    {Number(formatUnits(val, 18)).toFixed(6)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={val === 0n || txPending}
                  onClick={() => claimMerchantCommission(sym)}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500 hover:text-slate-950 disabled:opacity-30 transition-all"
                >
                  {txPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" /> : "Sacar (90% Líq.)"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bloco 3: Prize Pool Multi-Moeda (Quem mais transaciona ganha mais pelo Score) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#D4AF37]" /> Prize Pool por Volume Transacionado
          </h2>
          <p className="text-xs text-slate-400">
            Quanto maior o seu volume transacionado em cada moeda, maior o seu Score e a sua fatia
            dos prémios distribuídos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SYMBOLS.map((sym) => {
            const pending = prizePending[sym] ?? 0n;
            const score = userScores[sym] ?? 0n;
            return (
              <div
                key={sym}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#D4AF37]">{sym}</span>
                    <span className="text-[11px] text-slate-400">
                      Score: {Number(formatUnits(score, 18)).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-lg font-bold text-white mt-1.5">
                    {Number(formatUnits(pending, 18)).toFixed(6)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={pending === 0n || txPending}
                  onClick={() => claimMerchantPrize(sym)}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30 hover:bg-[#D4AF37] hover:text-slate-950 disabled:opacity-30 transition-all"
                >
                  Resgatar Prémio
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}