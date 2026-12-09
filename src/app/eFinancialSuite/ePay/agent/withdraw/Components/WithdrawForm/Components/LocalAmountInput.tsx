"use client";

import { EpayAssetSymbol } from "@/hooks/ePayAgentSystem/useEpayAgentSystem";

interface LocalAmountInputProps {
  value: string;
  onChange: (val: string) => void;
  selectedAsset: EpayAssetSymbol;
  fiatCurrency: string;
  assetPriceUsd: number;
  fiatPerUsd: number;
}

export default function LocalAmountInput({
  value,
  onChange,
  selectedAsset,
  fiatCurrency,
  assetPriceUsd,
  fiatPerUsd,
}: LocalAmountInputProps) {
  const numeric = Number(value) || 0;
  const grossLocal = numeric * assetPriceUsd * fiatPerUsd;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          Valor Bruto a Debitar ({selectedAsset})
        </label>
        <span className="text-[11px] font-bold text-slate-400">
          Bruto: {grossLocal.toFixed(2)} {fiatCurrency}
        </span>
      </div>

      <div className="relative">
        <input
          type="number"
          step="any"
          min="0"
          placeholder="Ex: 10"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-12 bg-[#0b1726] border border-slate-800 rounded-xl px-4 pr-20 text-base font-black text-rose-400 placeholder:text-slate-600 focus:outline-none focus:border-rose-500"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-rose-300">
          {selectedAsset}
        </span>
      </div>
    </div>
  );
}