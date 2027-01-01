"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { RotateCcw } from "lucide-react";
import {
  CompoundParams,
  CompoundSimulationResult,
  simulateEdenCompounding,
} from "./types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface EngineCardProps {
  title: string;
  badge: string;
  initialParams: CompoundParams;
  allowGasFeeEdit?: boolean;
  allowSharesEdit?: boolean;
  allowGasCapEdit?: boolean;
}

export default function EdenCompoundingEngineCard({
  title,
  badge,
  initialParams,
  allowGasFeeEdit = false,
  allowSharesEdit = false,
  allowGasCapEdit = false,
}: EngineCardProps) {
  const [params, setParams] = useState<CompoundParams>(initialParams);
  const [sim, setSim] = useState<CompoundSimulationResult | null>(null);

  const runCalc = () => {
    if (!params.amount || !params.ratePct || !params.duration) return;
    setSim(simulateEdenCompounding(params));
  };

  const reset = () => {
    setParams(initialParams);
    setSim(null);
  };

  const barData = {
    labels: sim?.rows.map((r) => r.day) ?? [],
    datasets: [
      {
        label: "Total Acumulado",
        data: sim?.rows.map((r) => r.total) ?? [],
        backgroundColor: "rgba(245, 158, 11, 0.75)",
        borderRadius: 6,
      },
      {
        label: "Ganho Líquido",
        data: sim?.rows.map((r) => r.netGain) ?? [],
        backgroundColor: "rgba(16, 185, 129, 0.55)",
        borderRadius: 6,
      },
    ],
  };

  const donutData = {
    labels: ["Capital Final", "Lucro Livre", "Taxas / Treasury", "Gas Comprado"],
    datasets: [
      {
        data: [
          sim?.finalCapital ?? params.amount,
          sim?.finalProfitBalance ?? 0,
          sim?.totalTreasuryFees ?? 0,
          sim?.totalGasPurchased ?? 0,
        ],
        backgroundColor: ["#f59e0b", "#10b981", "#ef4444", "#38bdf8"],
        borderColor: "#07111e",
        borderWidth: 2,
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-black text-white">{title}</span>
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono">
          {badge}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
            Montante
          </label>
          <input
            type="number"
            value={params.amount || ""}
            onChange={(e) =>
              setParams((p) => ({ ...p, amount: parseFloat(e.target.value) || 0 }))
            }
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-amber-300"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
            Taxa (%)
          </label>
          <input
            type="number"
            value={params.ratePct || ""}
            onChange={(e) =>
              setParams((p) => ({ ...p, ratePct: parseFloat(e.target.value) || 0 }))
            }
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-emerald-300"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
            Períodos
          </label>
          <input
            type="number"
            value={params.duration || ""}
            onChange={(e) =>
              setParams((p) => ({ ...p, duration: parseFloat(e.target.value) || 0 }))
            }
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
            Capitalização
          </label>
          <select
            value={params.compoundType}
            onChange={(e) =>
              setParams((p) => ({ ...p, compoundType: e.target.value }))
            }
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-bold text-slate-200"
          >
            <option value="Per Day">Por Dia</option>
            <option value="12 Hours">12 Horas</option>
            <option value="Per Month">Por Mês</option>
          </select>
        </div>
      </div>

      {allowSharesEdit && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
              Fatia Capital (% Lucro)
            </label>
            <input
              type="number"
              value={params.compoundSharePct}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  compoundSharePct: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
                }))
              }
              className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-amber-300"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
              Taxa Capital p/ Treasury (%)
            </label>
            <input
              type="number"
              value={params.compoundFeePct}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  compoundFeePct: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
                }))
              }
              className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-rose-300"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
              Fatia Gas (% Lucro)
            </label>
            <input
              type="number"
              value={params.gasSharePct}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  gasSharePct: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
                }))
              }
              className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-sky-300"
            />
          </div>
        </div>
      )}

      {(allowGasFeeEdit || allowGasCapEdit) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {allowGasFeeEdit && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                Desconto Gas p/ Treasury (%) — Definível
              </label>
              <input
                type="number"
                value={params.gasFeePct}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    gasFeePct: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
                  }))
                }
                className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-amber-300"
              />
            </div>
          )}
          {allowGasCapEdit && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                Gas Cap Inicial (USD, 0 = sem cap)
              </label>
              <input
                type="number"
                value={params.gasCapacityUsd || ""}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    gasCapacityUsd: Math.max(0, parseFloat(e.target.value) || 0),
                  }))
                }
                className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-2.5 text-sm font-mono text-emerald-300"
              />
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={runCalc}
          className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black uppercase tracking-wider py-3 rounded-xl cursor-pointer"
        >
          Calcular Projeção
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-5 bg-[#040b14] border border-slate-700 text-slate-300 text-xs font-black uppercase rounded-xl cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </div>

      {sim && sim.rows.length > 0 && (
        <div className="space-y-4 pt-3 border-t border-slate-800/80">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 bg-[#040b14] border border-slate-800 rounded-2xl p-4 h-60">
              <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
            <div className="md:col-span-4 bg-[#040b14] border border-slate-800 rounded-2xl p-4 flex flex-col items-center">
              <div className="w-36 h-36">
                <Doughnut data={donutData} />
              </div>
              <div className="text-center mt-2 text-xs font-mono space-y-0.5">
                <div className="text-amber-400 font-bold">
                  Total: {sim.finalTotal.toFixed(2)}
                </div>
                <div className="text-sky-300">
                  Gas Comprado: {sim.totalGasPurchased.toFixed(2)}
                </div>
                <div className="text-rose-300">
                  Treasury Total: {sim.totalTreasuryFees.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto rounded-2xl border border-slate-800">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-[#040b14] text-slate-400 sticky top-0">
                <tr>
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Capital</th>
                  <th className="py-2 px-3">+Capital</th>
                  <th className="py-2 px-3">Gas</th>
                  <th className="py-2 px-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sim.rows.map((r) => (
                  <tr key={r.day}>
                    <td className="py-1.5 px-3">#{r.day}</td>
                    <td className="py-1.5 px-3">{r.principal}</td>
                    <td className="py-1.5 px-3 text-emerald-400">+{r.capitalAdded}</td>
                    <td className="py-1.5 px-3 text-sky-300">{r.gasSpent}</td>
                    <td className="py-1.5 px-3 text-amber-400 font-bold">{r.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}