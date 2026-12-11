"use client";

interface PreviewCardProps {
  cryptoAmount: number;
  usdAmount: number;
  localAmount: number;
  cryptoSymbol: string;
  localSymbol?: string;
}

export default function PreviewCard({
  cryptoAmount,
  usdAmount,
  localAmount,
  cryptoSymbol,
  localSymbol = "MZN",
}: PreviewCardProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="bg-[#040b14] border border-slate-800/90 rounded-2xl p-4 text-center space-y-1">
      <div className="text-lg font-black text-emerald-400">
        {cryptoAmount.toFixed(decimals)} {cryptoSymbol}
      </div>
      <div className="text-slate-500 text-xs font-bold">↓</div>
      <div className="text-xs font-bold text-amber-400">
        ${usdAmount.toFixed(2)} USD
      </div>
      <div className="text-slate-500 text-xs font-bold">↓</div>
      <div className="text-lg font-black text-cyan-400">
        {localAmount.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}{" "}
        {localSymbol}
      </div>
    </div>
  );
}