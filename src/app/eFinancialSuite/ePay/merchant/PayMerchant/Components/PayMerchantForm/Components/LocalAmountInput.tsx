"use client";

import { AlertTriangle, Wallet } from "lucide-react";
import { MerchantTokenSymbol } from "@/hooks/ePayMerchant/useEpayMerchant";

interface LocalAmountInputProps {
  value: string;
  onChange: (val: string) => void;
  referenceMemo: string;
  onReferenceChange: (val: string) => void;
  selectedAsset: MerchantTokenSymbol;
  fiatCurrency: string;
  assetPriceUsd: number;
  fiatPerUsd: number;
  availableBalance: number;
  maxPayable: number;
  exceedsTotalWithFee: boolean;
  warningMessage: string | null;
}

export default function LocalAmountInput({
  value,
  onChange,
  referenceMemo,
  onReferenceChange,
  selectedAsset,
  fiatCurrency,
  assetPriceUsd,
  fiatPerUsd,
  availableBalance,
  maxPayable,
  exceedsTotalWithFee,
  warningMessage,
}: LocalAmountInputProps) {
  const numeric = Number(value) || 0;
  const grossLocal = numeric * assetPriceUsd * fiatPerUsd;
  const decimals = selectedAsset === "ECOIN" ? 2 : 4;

  const handleSetMaxSafe = () => {
    if (maxPayable > 0) {
      onChange(maxPayable.toFixed(6).replace(/\.?0+$/, ""));
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Valor a Pagar ao Comerciante ({selectedAsset})
          </label>

          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-slate-400 flex items-center gap-1">
              <Wallet className="w-3 h-3 text-emerald-400" />
              Saldo:{" "}
              <strong className="text-slate-200">
                {availableBalance.toFixed(decimals)} {selectedAsset}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleSetMaxSafe}
              className="font-black text-amber-400 hover:underline cursor-pointer"
            >
              Máx. c/ Taxa: {maxPayable.toFixed(decimals)}
            </button>
          </div>
        </div>

        <div className="relative">
          <input
            type="number"
            step="any"
            min="0"
            placeholder="Ex: 25"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`w-full h-12 bg-[#0b1726] border rounded-xl px-4 pr-36 text-base font-black placeholder:text-slate-600 focus:outline-none ${
              exceedsTotalWithFee
                ? "border-rose-500 text-rose-400 focus:border-rose-400"
                : "border-slate-800 text-emerald-400 focus:border-emerald-500"
            }`}
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
            ≈ {grossLocal.toFixed(2)} {fiatCurrency}
          </span>
        </div>
      </div>

      {/* Alerta se o valor inserido não deixar saldo suficiente para a taxa de 0.05% no restante */}
      {warningMessage && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{warningMessage}</span>
        </div>
      )}

      <div>
        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
          Referência / Fatura do Pagamento (Opcional)
        </label>
        <input
          type="text"
          placeholder="Ex: Compra Supermercado • Fatura #089"
          value={referenceMemo}
          onChange={(e) => onReferenceChange(e.target.value)}
          className="w-full h-10 bg-[#0b1726] border border-slate-800 rounded-xl px-3.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
        />
      </div>
    </div>
  );
}