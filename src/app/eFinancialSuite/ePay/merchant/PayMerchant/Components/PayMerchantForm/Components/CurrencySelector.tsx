"use client";

import { PauseCircle } from "lucide-react";
import { MerchantTokenSymbol } from "@/hooks/ePayMerchant/useEpayMerchant";
import { MerchantTokenStatusMap } from "../PayMerchantForm";

interface CurrencySelectorProps {
  value: MerchantTokenSymbol;
  onChange: (val: MerchantTokenSymbol) => void;
  tokenStatuses: MerchantTokenStatusMap;
  pricesUsd: Record<MerchantTokenSymbol, number>;
}

export default function CurrencySelector({
  value,
  onChange,
  tokenStatuses,
  pricesUsd,
}: CurrencySelectorProps) {
  const assets: {
    id: MerchantTokenSymbol;
    label: string;
    icon: string;
    decimals: number;
  }[] = [
    { id: "EUSD", label: "eDollar", icon: "/crypto/edollar.png", decimals: 2 },
    { id: "USDT", label: "USDT", icon: "/crypto/usdt2.png", decimals: 4 },
    { id: "ECOIN", label: "eCoin", icon: "/crypto/ecoin1.png", decimals: 6 },
    { id: "BNB", label: "BNB", icon: "/crypto/bnb.png", decimals: 2 },
  ];

  return (
    <div>
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
        Moeda de Pagamento (Status On-Chain)
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {assets.map((item) => {
          const active = value === item.id;
          const paused = !tokenStatuses[item.id];
          const price = pricesUsd[item.id] ?? 0;

          return (
            <button
              key={item.id}
              type="button"
              disabled={paused}
              onClick={() => {
                if (!paused) onChange(item.id);
              }}
              className={`h-20 px-3 py-2 rounded-xl border flex flex-col justify-between text-left transition-all ${
                paused
                  ? "bg-[#080d16] border-rose-500/30 text-slate-500 opacity-65 cursor-not-allowed"
                  : active
                  ? "bg-emerald-500/15 border-emerald-400 text-emerald-300 shadow-sm shadow-emerald-950/50"
                  : "bg-[#0b1726] border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer"
              }`}
            >
              <div className="w-full flex items-center justify-between">
                {paused ? (
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400">
                    <PauseCircle className="w-2.5 h-2.5" />
                    Pausada
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Ativa
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 min-w-0 w-full">
                <img
                  src={item.icon}
                  alt={item.label}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      "/crypto/usdt2.png";
                  }}
                  className={`w-6 h-6 rounded-full object-contain shrink-0 bg-black/40 p-0.5 ${
                    paused ? "grayscale" : ""
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-black truncate">{item.label}</div>
                  <div className="text-[10px] opacity-80 truncate">
                    ${price.toFixed(item.decimals)}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}