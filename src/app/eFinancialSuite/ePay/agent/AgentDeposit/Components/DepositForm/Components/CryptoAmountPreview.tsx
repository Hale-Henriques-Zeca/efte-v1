"use client";

import { ShieldCheck } from "lucide-react";

interface CryptoAmountPreviewProps {
  clientNetCrypto: number;
  agentCommissionUsd: number;
  cryptoSymbol: string;
  localBankingMethod: string;
}

export default function CryptoAmountPreview({
  clientNetCrypto,
  agentCommissionUsd,
  cryptoSymbol,
  localBankingMethod,
}: CryptoAmountPreviewProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="rounded-2xl bg-[#040b14] border border-emerald-500/25 p-4 space-y-2.5 text-xs">
      <div className="flex items-center justify-between text-slate-400">
        <span>Canal Local Recebido pelo Agente</span>
        <span className="font-bold text-amber-300">{localBankingMethod}</span>
      </div>

      <div className="flex items-center justify-between text-slate-400">
        <span>Enviado à Carteira do Cliente (90%)</span>
        <span className="font-black text-white">
          {clientNetCrypto.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>

      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Sua Comissão Creditada (5%):</span>
        </span>
        <span className="text-sm font-black text-emerald-400">
          +${agentCommissionUsd.toFixed(4)} USD
        </span>
      </div>
    </div>
  );
}