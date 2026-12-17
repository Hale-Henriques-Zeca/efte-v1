"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  Calculator,
  LineChart,
  TrendingUp,
} from "lucide-react";
import EKDSmartFinanceTool from "./EKDSmartFinanceTool";
import CompoundCalculatorPanel from "./CompoundCalculatorPanel";

type CalcTab = "converter" | "calculator" | "market" | "compound";

const SWITCH_TABS: {
  id: CalcTab;
  label: string;
  icon: typeof Calculator;
}[] = [
  { id: "converter", label: "Converter", icon: ArrowLeftRight },
  { id: "calculator", label: "Calculator", icon: Calculator },
  { id: "market", label: "Market", icon: LineChart },
  { id: "compound", label: "Compound", icon: TrendingUp },
];

export default function EpayCalculatorHub() {
  const [activeCalcTab, setActiveCalcTab] = useState<CalcTab>("converter");

  return (
    <div className="space-y-5">
      {/* 4 SWITCHES */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#07111e]/95 border border-slate-800/90 p-2 rounded-2xl shadow-xl">
        {SWITCH_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeCalcTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCalcTab(tab.id)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-[0_4px_16px_rgba(245,158,11,0.25)]"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* CONTEÚDO DO SWITCH SELECIONADO */}
      {activeCalcTab === "compound" ? (
        <CompoundCalculatorPanel />
      ) : (
        <EKDSmartFinanceTool activeMode={activeCalcTab} />
      )}
    </div>
  );
}