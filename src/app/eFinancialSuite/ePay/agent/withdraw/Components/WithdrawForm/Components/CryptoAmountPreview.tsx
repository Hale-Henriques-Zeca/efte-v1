"use client";

import { ShieldCheck } from "lucide-react";

interface CryptoAmountPreviewProps {
  grossCrypto: number;
  netCryptoToAgent: number;
  netLocalToClient: number;
  cryptoSymbol: string;
  localSymbol: string;
  localBankingMethod: string;
}

export default function CryptoAmountPreview({
  grossCrypto,
  netCryptoToAgent,
  netLocalToClient,
  cryptoSymbol,
  localSymbol,
  localBankingMethod,
}: CryptoAmountPreviewProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="rounded-2xl bg-[#040b14] border border-rose-500/25 p-4 space-y-2.5 text-xs">
      <div className="flex items-center justify-between text-slate-400">
        <span>Transferido à Carteira do Agente (90%)</span>
        <span className="font-black text-slate-200">
          {netCryptoToAgent.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>

      <div className="flex items-center justify-between text-slate-400">
        <span>Roteado ao FeeCollector On-Chain (10%)</span>
        <span className="font-bold text-rose-400">
          {(grossCrypto * 0.1).toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>

      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Via {localBankingMethod}:</span>
        </span>
        <span className="text-sm font-black text-emerald-400 shrink-0">
          {netLocalToClient.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          {localSymbol}
        </span>
      </div>
    </div>
  );
}