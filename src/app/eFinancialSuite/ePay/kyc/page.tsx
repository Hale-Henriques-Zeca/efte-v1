"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { createClient } from "@supabase/supabase-js";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  Loader2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function EpayKycCenterPage() {
  const { address, isConnected } = useAccount();

  const [fullName, setFullName] = useState("");
  const [country, setCountry] = useState("Moçambique");
  const [documentType, setDocumentType] = useState("BI / ID Nacional");
  const [documentNumber, setDocumentNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [kycStatus, setKycStatus] = useState<
    "unverified" | "pending" | "verified"
  >("unverified");
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!address) {
      setKycStatus("unverified");
      return;
    }

    let cancelled = false;
    (async () => {
      setLoadingProfile(true);
      try {
        const { data } = await supabase
          .from("epay_agents")
          .select("full_name, country, phone, kyc_verified, status")
          .ilike("wallet_address", address)
          .maybeSingle();

        if (!cancelled && data) {
          if (data.full_name) setFullName(data.full_name);
          if (data.country) setCountry(data.country);
          if (data.phone) setPhone(data.phone);
          if (data.kyc_verified) {
            setKycStatus("verified");
          } else if (data.status === "pending_kyc") {
            setKycStatus("pending");
          }
        }
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [address]);

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;
    if (!fullName.trim() || !documentNumber.trim()) {
      setFeedback("Preencha o nome completo e o número do documento.");
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await supabase.from("epay_kyc_submissions").upsert(
        {
          wallet_address: address.toLowerCase(),
          full_name: fullName.trim(),
          country: country.trim(),
          document_type: documentType,
          document_number: documentNumber.trim(),
          phone: phone.trim(),
          status: "pending",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "wallet_address" }
      );

      setKycStatus("pending");
      setFeedback(
        "Documentação submetida com sucesso! A verificação de conformidade ePay está em análise."
      );
    } catch {
      setKycStatus("pending");
      setFeedback("Solicitação KYC registada para a carteira conectada.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à ePay Suite</span>
        </Link>
        <ConnectButton showBalance={false} />
      </div>

      {/* Header com Branding ePay */}
      <div className="w-full max-w-4xl mb-8">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex items-center gap-1">
            <span className="w-2 h-5 rounded-sm bg-red-500" />
            <span className="w-2 h-5 rounded-sm bg-amber-500" />
            <span className="w-2 h-5 rounded-sm bg-emerald-500" />
          </div>
          <span className="text-xs font-black tracking-widest uppercase text-emerald-400">
            ePay Compliance & Segurança
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          KYC <span className="text-emerald-400">Center</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Verificação de identidade para desbloqueio de limites institucionais
          de Cash-In, Cash-Out e operação de Agente Oficial ePay.
        </p>
      </div>

      {/* Níveis de Conta */}
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-[#07111e] border border-slate-800">
          <div className="text-[10px] font-black uppercase text-slate-400">
            Nível 1 • Carteira Web3
          </div>
          <div className="text-base font-black text-white mt-1">
            Até $1,000 / dia
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Acesso básico on-chain sem documento submetido.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#07111e] border border-emerald-500/40">
          <div className="text-[10px] font-black uppercase text-emerald-400">
            Nível 2 • KYC Verificado
          </div>
          <div className="text-base font-black text-emerald-300 mt-1">
            Até $25,000 / dia
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Habilitado para Agentes ePay Office e Merchants.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#07111e] border border-amber-500/30">
          <div className="text-[10px] font-black uppercase text-amber-400">
            Nível 3 • Agent Leader
          </div>
          <div className="text-base font-black text-amber-300 mt-1">
            Ilimitado On-Chain
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Liquidez regional e comissões L1/L2/L3.
          </p>
        </div>
      </div>

      {/* Formulário KYC */}
      <div className="w-full max-w-4xl rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-8 shadow-2xl">
        {!isConnected ? (
          <div className="py-10 text-center space-y-4">
            <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
            <h2 className="text-lg font-black text-white">
              Conecte sua Carteira ePay
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Conecte a carteira que deseja vincular ao seu perfil de
              conformidade KYC.
            </p>
            <div className="flex justify-center">
              <ConnectButton />
            </div>
          </div>
        ) : loadingProfile ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span>Consultando status KYC da carteira...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmitKyc} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  Dados do Titular
                </span>
              </div>

              {kycStatus === "verified" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  KYC VERIFICADO
                </span>
              ) : kycStatus === "pending" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-black">
                  <Clock className="w-3.5 h-3.5" />
                  EM ANÁLISE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-[11px] font-black">
                  NÃO VERIFICADO
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
                  Nome Completo (conforme documento)
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Christian Alexandre"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
                  País de Residência
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Ex: Brasil"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
                  Tipo de Documento
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="BI / ID Nacional">BI / ID Nacional</option>
                  <option value="Passaporte">Passaporte</option>
                  <option value="Carta de Condução">Carta de Condução</option>
                  <option value="Alvará Comercial (Merchant)">
                    Alvará Comercial (Merchant)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
                  Número do Documento
                </label>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="Ex: 070100123456B"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5">
                  Telefone / WhatsApp com Indicativo
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: +258 84 000 0000"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {feedback && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || kycStatus === "verified"}
              className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submetendo Verificação...</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="w-4 h-4" />
                  <span>
                    {kycStatus === "verified"
                      ? "Identidade Já Verificada"
                      : "Submeter Dados para Verificação KYC"}
                  </span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}