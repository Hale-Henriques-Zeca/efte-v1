"use client";

import { useState } from "react";
import { Percent, TrendingUp } from "lucide-react";
import { CalculatorTab } from "./types";
import CompoundModeOrchestrator from "./CompoundModeOrchestrator";
import SimplePercentageMode from "./SimplePercentageMode";

export default function CompoundCalculatorPanel() {
  const [mode, setMode] = useState<CalculatorTab>("compound");

  return (
    <div className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
            ePay Yield &amp; % Simulator
          </span>
          <h3 className="text-lg font-black text-white">
            Juros Compostos &amp; Percentagem
          </h3>
        </div>

        {/* Switch interno único entre os 2 modos orquestrados */}
        <div className="flex items-center bg-[#040b14] border border-slate-800 rounded-2xl p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode("compound")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wide transition cursor-pointer ${
              mode === "compound"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Compostos</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("simple")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wide transition cursor-pointer ${
              mode === "simple"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Simples %</span>
          </button>
        </div>
      </div>

      {mode === "compound" ? <CompoundModeOrchestrator /> : <SimplePercentageMode />}
    </div>
  );
}