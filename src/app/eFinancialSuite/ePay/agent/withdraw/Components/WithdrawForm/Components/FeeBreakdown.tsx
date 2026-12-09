"use client";

interface FeeBreakdownProps {
  cryptoAmount: number;
  feePercentage?: number;
  cryptoSymbol: string;
}

export default function FeeBreakdown({
  cryptoAmount,
  feePercentage = 10,
  cryptoSymbol,
}: FeeBreakdownProps) {
  const feeAmount = (cryptoAmount * feePercentage) / 100;
  const netAmount = cryptoAmount - feeAmount;
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="bg-[#040b14] border border-slate-800/80 rounded-2xl p-4 space-y-2 text-xs">
      <div className="flex justify-between text-slate-400">
        <span>Valor Bruto Debitado</span>
        <span className="font-bold text-slate-200">
          {cryptoAmount.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>
      <div className="flex justify-between text-slate-400">
        <span>Taxa de Protocolo On-Chain ({feePercentage}%)</span>
        <span className="font-bold text-rose-400">
          -{feeAmount.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>
      <hr className="border-slate-800" />
      <div className="flex justify-between font-black text-sm">
        <span className="text-slate-200">Líquido ao Agente (90%)</span>
        <span className="text-rose-400">
          {netAmount > 0 ? netAmount.toFixed(decimals) : "0.00"} {cryptoSymbol}
        </span>
      </div>
    </div>
  );
}