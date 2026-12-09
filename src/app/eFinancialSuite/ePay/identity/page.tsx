"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { createPublicClient, fallback, http } from "viem";
import { bsc } from "wagmi/chains";
import { referralCodeRegistryAbi } from "@/lib/abis/referralCodeRegistryAbi";
import {
  ArrowLeft,
  Check,
  Copy,
  Fingerprint,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const REFERRAL_CODE_REGISTRY_ADDRESS =
  "0xA9C50af92A1deBE4Ba433c63876bC0901cF6cE54" as `0x${string}`;

const bscReader = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

export default function EpayBlockchainIdentityPage() {
  const { address, isConnected } = useAccount();
  const [onChainHandle, setOnChainHandle] = useState<string>("");
  const [loadingId, setLoadingId] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!address) {
      setOnChainHandle("");
      return;
    }

    let cancelled = false;
    (async () => {
      setLoadingId(true);
      try {
        const code = await bscReader.readContract({
          address: REFERRAL_CODE_REGISTRY_ADDRESS,
          abi: referralCodeRegistryAbi,
          functionName: "getCodeOf",
          args: [address],
        });
        if (!cancelled && typeof code === "string") {
          setOnChainHandle(code);
        }
      } catch {
        if (!cancelled) setOnChainHandle("");
      } finally {
        if (!cancelled) setLoadingId(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [address]);

  const handleCopyWallet = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors"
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
          <span className="text-xs font-black tracking-widest uppercase text-orange-400">
            ePay Web3 ID • Identidade Imutável BSC
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          Blockchain <span className="text-orange-400">Identity</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          A tua credencial financeira descentralizada para receber depósitos em
          qualquer Agente ePay sem expor dados bancários tradicionais.
        </p>
      </div>

      {!isConnected ? (
        <div className="w-full max-w-4xl rounded-3xl bg-[#07111e] border border-slate-800/90 p-10 text-center space-y-4">
          <Fingerprint className="w-12 h-12 text-orange-400 mx-auto" />
          <h2 className="text-lg font-black text-white">
            Conecte sua Carteira para Visualizar seu Web3 ID
          </h2>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Cartão Visual Web3 ID */}
          <div className="md:col-span-7 rounded-3xl bg-gradient-to-br from-[#0b1726] via-[#07111e] to-[#040a12] border border-amber-500/30 p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-4 rounded-sm bg-red-500" />
                <span className="w-1.5 h-4 rounded-sm bg-amber-500" />
                <span className="w-1.5 h-4 rounded-sm bg-emerald-500" />
                <span className="text-xs font-black tracking-wider text-white ml-1">
                  ePay PASSPORT
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black">
                BSC MAINNET • ATIVO
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-orange-500/15 border border-orange-500/40 flex items-center justify-center text-orange-400 shrink-0">
                <Fingerprint className="w-9 h-9" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Handle / Código On-Chain
                </div>
                <div className="text-xl sm:text-2xl font-black text-amber-400 truncate">
                  {loadingId ? (
                    <span className="inline-flex items-center gap-2 text-sm text-slate-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Lendo registro...
                    </span>
                  ) : onChainHandle ? (
                    onChainHandle
                  ) : (
                    "SEM HANDLE REGISTADO"
                  )}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/40 border border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[9px] font-black uppercase text-slate-500">
                  Endereço Soberano
                </div>
                <div className="text-xs font-mono text-emerald-300 truncate">
                  {address}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyWallet}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0 cursor-pointer"
                title="Copiar endereço"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Ações Rápidas */}
          <div className="md:col-span-5 rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
              <Sparkles className="w-4 h-4" />
              <span>Utilidade do ePay ID</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Apresente o seu <strong className="text-white">Handle On-Chain</strong>{" "}
              ou QR Code em qualquer Agente ePay para receber depósitos
              instantâneos em eDollar, USDT, eCoin ou BNB.
            </p>
            <div className="pt-2 space-y-2.5">
              <Link
                href="/eFinancialSuite/ePay/agent/deposit"
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Gerir Código On-Chain / Agente</span>
              </Link>
              <Link
                href="/eFinancialSuite/ePay/kyc"
                className="w-full h-11 rounded-xl bg-[#0b1726] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <span>Verificar Nível KYC</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}