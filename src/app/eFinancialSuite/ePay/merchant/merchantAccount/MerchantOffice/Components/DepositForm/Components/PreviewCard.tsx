"use client";

interface PreviewCardProps {
  localAmount: number;
  usdAmount: number;
  clientNetCrypto: number;
  localSymbol: string;
  cryptoSymbol: string;
}

export default function PreviewCard({
  localAmount,
  usdAmount,
  clientNetCrypto,
  localSymbol,
  cryptoSymbol,
}: PreviewCardProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="bg-[#040b14] border border-slate-800/90 rounded-2xl p-4 text-center space-y-1">
      <div className="text-lg font-black text-white">
        {localAmount.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}{" "}
        {localSymbol}
      </div>
      <div className="text-slate-500 text-xs font-bold">↓</div>
      <div className="text-xs font-bold text-amber-400">
        ${usdAmount.toFixed(2)} USD
      </div>
      <div className="text-slate-500 text-xs font-bold">↓</div>
      <div className="text-lg font-black text-emerald-400">
        {clientNetCrypto.toFixed(decimals)} {cryptoSymbol}
      </div>
    </div>
  );
}