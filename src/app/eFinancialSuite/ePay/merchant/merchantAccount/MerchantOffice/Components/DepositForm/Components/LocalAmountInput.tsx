"use client";

import { EpayAssetSymbol } from "@/hooks/ePayAgentSystem/useEpayAgentSystem";

interface LocalAmountInputProps {
  value: string;
  onChange: (val: string) => void;
  fiatCurrency: string;
  selectedAsset: EpayAssetSymbol;
  cryptoGross: number;
}

export default function LocalAmountInput({
  value,
  onChange,
  fiatCurrency,
  selectedAsset,
  cryptoGross,
}: LocalAmountInputProps) {
  const decimals = selectedAsset === "ECOIN" ? 2 : 4;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          Valor Recebido em Moeda Local ({fiatCurrency})
        </label>
        <span className="text-[11px] font-bold text-slate-400">
          Bruto: {cryptoGross.toFixed(decimals)} {selectedAsset}
        </span>
      </div>

      <div className="relative">
        <input
          type="number"
          step="any"
          min="0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ex: 630"
          className="w-full h-12 px-4 pr-16 rounded-xl bg-[#0b1726] border border-slate-800 text-base font-black text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
          {fiatCurrency}
        </span>
      </div>
    </div>
  );
}