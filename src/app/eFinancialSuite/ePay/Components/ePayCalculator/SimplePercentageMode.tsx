"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

export default function SimplePercentageMode() {
  const [baseValue, setBaseValue] = useState<number>(0);
  const [percentage, setPercentage] = useState<number>(0);
  const [simpleResult, setSimpleResult] = useState<number | null>(null);

  const calculateSimple = () => {
    if (!baseValue || !percentage) return;
    setSimpleResult((baseValue * percentage) / 100);
  };

  const resetSimple = () => {
    setBaseValue(0);
    setPercentage(0);
    setSimpleResult(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Valor Base
          </label>
          <input
            type="number"
            value={baseValue || ""}
            onChange={(e) => setBaseValue(parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-3 text-sm font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Percentagem (%)
          </label>
          <input
            type="number"
            value={percentage || ""}
            onChange={(e) => setPercentage(parseFloat(e.target.value) || 0)}
            placeholder="10"
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-3 text-sm font-mono font-bold text-emerald-300 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={calculateSimple}
          className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-black uppercase tracking-wider py-3 rounded-xl transition cursor-pointer"
        >
          Calcular %
        </button>
        <button
          type="button"
          onClick={resetSimple}
          className="inline-flex items-center justify-center gap-1.5 px-5 bg-[#040b14] border border-slate-700 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 text-xs font-black uppercase tracking-wider py-3 rounded-xl transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </div>

      {simpleResult !== null && (
        <div className="p-4 rounded-2xl bg-[#040b14] border border-emerald-500/30 text-center">
          <span className="text-[11px] text-slate-400 font-bold uppercase block">
            {percentage}% de {baseValue.toLocaleString("en-US")}
          </span>
          <span className="text-2xl font-black font-mono text-emerald-400 mt-1 block">
            {simpleResult.toLocaleString("en-US", {
              minimumFractionDigits: 6,
              maximumFractionDigits: 6,
            })}
          </span>
        </div>
      )}
    </motion.div>
  );
}