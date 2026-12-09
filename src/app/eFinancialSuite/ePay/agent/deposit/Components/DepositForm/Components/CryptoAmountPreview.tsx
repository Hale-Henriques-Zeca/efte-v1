"use client";

import { ShieldCheck } from "lucide-react";

interface CryptoAmountPreviewProps {
  usdAmount: number;
  netCryptoAmount: number;
  cryptoSymbol: string;
  localBankingMethod: string;
}

export default function CryptoAmountPreview({
  usdAmount,
  netCryptoAmount,
  cryptoSymbol,
  localBankingMethod,
}: CryptoAmountPreviewProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="bg-[#040b14] border border-emerald-500/25 rounded-2xl p-4 flex items-center justify-between gap-3">
      <div className="space-y-0.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400 uppercase font-black">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Via {localBankingMethod}</span>
        </span>
        <p className="text-[11px] text-slate-400">
          Liquidação direta na sua carteira Web3
        </p>
      </div>
      <div className="text-right shrink-0">
        <div className="text-emerald-400 font-black text-base">
          {netCryptoAmount.toFixed(decimals)} {cryptoSymbol}
        </div>
        <div className="text-amber-400 text-xs font-mono">
          ≈ ${(usdAmount * 0.9).toFixed(2)} USD líquido
        </div>
      </div>
    </div>
  );
}