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

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function EdenCompoundingV1Universal() {
  const [amount, setAmount] = useState<number>(0);
  const [rate, setRate] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [compoundType, setCompoundType] = useState("Per Day");

  const [results, setResults] = useState<
    { day: number; principal: number; gain: number; total: number }[]
  >([]);
  const [finalTotal, setFinalTotal] = useState<number | null>(null);

  const calculateCompound = () => {
    if (!amount || !rate || !duration) return;

    const data = [];
    let current = amount;

    for (let i = 1; i <= duration; i++) {
      const gain = current * (rate / 100);
      current += gain;
      data.push({
        day: i,
        principal: parseFloat((current - gain).toFixed(2)),
        gain: parseFloat(gain.toFixed(2)),
        total: parseFloat(current.toFixed(2)),
      });
    }

    setResults(data);
    setFinalTotal(current);
  };

  const resetAll = () => {
    setAmount(0);
    setRate(0);
    setDuration(0);
    setResults([]);
    setFinalTotal(null);
  };

  const barData = {
    labels: results.map((r) => r.day),
    datasets: [
      {
        label: "Total Acumulado",
        data: results.map((r) => r.total),
        backgroundColor: "rgba(245, 158, 11, 0.75)",
        borderRadius: 6,
      },
      {
        label: "Ganho",
        data: results.map((r) => r.gain),
        backgroundColor: "rgba(16, 185, 129, 0.55)",
        borderRadius: 6,
      },
    ],
  };

  const donutData = {
    labels: ["Capital Inicial", "Lucro"],
    datasets: [
      {
        data: [amount, finalTotal ? Math.max(0, finalTotal - amount) : 0],
        backgroundColor: ["#f59e0b", "#10b981"],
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
        <span className="font-black text-white">
          EdenCompounding V1 · Universal Clássico
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono">
          UNIVERSAL
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Montante
          </label>
          <input
            type="number"
            value={amount || ""}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-3 text-sm font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Taxa (%)
          </label>
          <input
            type="number"
            value={rate || ""}
            onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-3 text-sm font-mono font-bold text-emerald-300 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Duração (Períodos)
          </label>
          <input
            type="number"
            value={duration || ""}
            onChange={(e) => setDuration(parseFloat(e.target.value) || 0)}
            placeholder="30"
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-3 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Capitalização
          </label>
          <select
            value={compoundType}
            onChange={(e) => setCompoundType(e.target.value)}
            className="w-full bg-[#040b14] border border-slate-800 rounded-xl p-3 text-sm font-bold text-slate-200 focus:outline-none focus:border-amber-500/50"
          >
            <option value="Per Day">Por Dia</option>
            <option value="Per Month">Por Mês</option>
            <option value="Per Quarter">Trimestral</option>
            <option value="Per 6 Months">Semestral</option>
            <option value="Per Year">Anual</option>
            <option value="12 Hours">12 Horas</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={calculateCompound}
          className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-black uppercase tracking-wider py-3 rounded-xl transition cursor-pointer"
        >
          Calcular Projeção
        </button>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center justify-center gap-1.5 px-5 bg-[#040b14] border border-slate-700 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 text-xs font-black uppercase tracking-wider py-3 rounded-xl transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-5 pt-4 border-t border-slate-800/80">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 bg-[#040b14] border border-slate-800/80 rounded-2xl p-4 h-64">
              <Bar
                data={barData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { labels: { color: "#cbd5e1" } } },
                }}
              />
            </div>

            <div className="md:col-span-4 bg-[#040b14] border border-slate-800/80 rounded-2xl p-4 flex flex-col items-center justify-center">
              <div className="w-36 h-36">
                <Doughnut
                  data={donutData}
                  options={{ plugins: { legend: { labels: { color: "#cbd5e1" } } } }}
                />
              </div>
              <div className="text-center mt-3">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Total Final ({compoundType})
                </span>
                <span className="text-lg font-black font-mono text-amber-400">
                  {finalTotal?.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto rounded-2xl border border-slate-800/80">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-[#040b14] text-slate-400 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Período</th>
                  <th className="py-2.5 px-3">Principal</th>
                  <th className="py-2.5 px-3">Ganho</th>
                  <th className="py-2.5 px-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {results.map((r) => (
                  <tr key={r.day} className="hover:bg-white/5">
                    <td className="py-2 px-3 text-slate-300">#{r.day}</td>
                    <td className="py-2 px-3 text-slate-200">{r.principal}</td>
                    <td className="py-2 px-3 text-emerald-400">+{r.gain}</td>
                    <td className="py-2 px-3 text-amber-400 font-bold">{r.total}</td>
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