"use client";

import { useEffect } from "react";
import { Landmark, Smartphone, Banknote, Zap } from "lucide-react";
import {
  getLocalBankingMethods,
  LocalPaymentRail,
} from "@/data/localBankingMethods";

interface LocalBankingSelectorProps {
  fiatCurrency: string;
  value: string;
  onChange?: (methodLabel: string) => void;
}

export default function LocalBankingSelector({
  fiatCurrency,
  value,
  onChange,
}: LocalBankingSelectorProps) {
  const methods = getLocalBankingMethods(fiatCurrency);

  useEffect(() => {
    const exists = methods.some((m) => m.label === value);
    if (!exists && methods.length > 0 && typeof onChange === "function") {
      onChange(methods[0].label);
    }
  }, [fiatCurrency, methods, value, onChange]);

  const selectedRail: LocalPaymentRail | undefined = methods.find(
    (m) => m.label === value
  );

  const renderIcon = (category?: LocalPaymentRail["category"]) => {
    if (category === "MOBILE_MONEY")
      return <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    if (category === "BANK")
      return <Landmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (category === "INSTANT")
      return <Zap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    return <Banknote className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
  };

  return (
    <div>
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
        Método Local ({fiatCurrency})
      </label>
      <div className="relative flex items-center">
        <span className="absolute left-3 pointer-events-none">
          {renderIcon(selectedRail?.category)}
        </span>
        <select
          value={value}
          onChange={(e) => {
            if (typeof onChange === "function") {
              onChange(e.target.value);
            }
          }}
          className="w-full h-11 bg-[#0b1726] border border-slate-800 rounded-xl pl-9 pr-3 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          {methods.map((method) => (
            <option
              key={method.id}
              value={method.label}
              className="bg-slate-900 text-white"
            >
              {method.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}