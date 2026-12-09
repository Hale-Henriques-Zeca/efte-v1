"use client";

interface PreviewCardProps {
  localAmount: number;
  usdAmount: number;
  netCryptoToClient: number;
  fiatCurrency: string;
  cryptoSymbol: string;
}

export default function PreviewCard({
  localAmount,
  usdAmount,
  netCryptoToClient,
  fiatCurrency,
  cryptoSymbol,
}: PreviewCardProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 2 : 4;

  return (
    <div className="bg-[#040b14] border border-slate-800/90 rounded-2xl p-4 space-y-3">
      <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
        Simulação de Depósito em Tempo Real
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 bg-[#0b1726] border border-slate-800 rounded-xl">
          <p className="text-[10px] text-slate-400">Pagamento Local</p>
          <p className="text-xs sm:text-sm font-black text-white mt-0.5">
            {localAmount.toFixed(2)} {fiatCurrency}
          </p>
        </div>
        <div className="p-2.5 bg-[#0b1726] border border-slate-800 rounded-xl">
          <p className="text-[10px] text-slate-400">USD Equivalent</p>
          <p className="text-xs sm:text-sm font-black text-amber-400 font-mono mt-0.5">
            ${usdAmount.toFixed(2)}
          </p>
        </div>
        <div className="p-2.5 bg-[#0b1726] border border-emerald-500/30 rounded-xl">
          <p className="text-[10px] text-slate-400">Você Recebe (90%)</p>
          <p className="text-xs sm:text-sm font-black text-emerald-400 font-mono mt-0.5">
            {netCryptoToClient.toFixed(decimals)} {cryptoSymbol}
          </p>
        </div>
      </div>
    </div>
  );
}