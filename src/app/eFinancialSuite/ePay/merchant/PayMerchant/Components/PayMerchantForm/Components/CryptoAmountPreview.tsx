"use client";

import { ShieldCheck } from "lucide-react";

interface CryptoAmountPreviewProps {
  grossCrypto: number;
  merchantFeeCrypto: number;
  merchantNetReceivedCrypto: number;
  grossLocalAmount: number;
  cryptoSymbol: string;
  localSymbol: string;
}

export default function CryptoAmountPreview({
  grossCrypto,
  merchantFeeCrypto,
  merchantNetReceivedCrypto,
  grossLocalAmount,
  cryptoSymbol,
  localSymbol,
}: CryptoAmountPreviewProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 4 : 6;

  return (
    <div className="rounded-2xl bg-[#040b14] border border-emerald-500/25 p-4 space-y-2.5 text-xs">
      <div className="flex items-center justify-between text-slate-400">
        <span>Líquido Direto na Carteira do Comerciante (99.9999%)</span>
        <span className="font-black text-emerald-400">
          {merchantNetReceivedCrypto.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>

      <div className="flex items-center justify-between text-slate-400">
        <span>Taxa Rede Comerciante (0.0001% • Prize Pool)</span>
        <span className="font-bold text-amber-400">
          -{merchantFeeCrypto.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>

      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Equivalente Comercial ({grossCrypto > 0 ? "Liquidação Instantânea" : "Paga Fácil"}):</span>
        </span>
        <span className="text-sm font-black text-cyan-400 shrink-0">
          {grossLocalAmount.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          {localSymbol}
        </span>
      </div>
    </div>
  );
}