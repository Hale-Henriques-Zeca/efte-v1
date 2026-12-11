'use client';

import React from 'react';

interface ChartBar {
  day: string;
  usd: number;
  heightPercent: number;
}

interface Props {
  series?: ChartBar[];
}

const fallbackSeries: ChartBar[] = [
  { day: 'Seg', usd: 0, heightPercent: 6 },
  { day: 'Ter', usd: 0, heightPercent: 6 },
  { day: 'Qua', usd: 0, heightPercent: 6 },
  { day: 'Qui', usd: 0, heightPercent: 6 },
  { day: 'Sex', usd: 0, heightPercent: 6 },
  { day: 'Sáb', usd: 0, heightPercent: 6 },
  { day: 'Dom', usd: 0, heightPercent: 6 },
];

export const CommissionChart: React.FC<Props> = ({ series }) => {
  const data = series && series.length === 7 ? series : fallbackSeries;

  return (
    <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
            Desempenho de Rendimentos
          </h3>
          <p className="text-xs text-slate-400">
            Volume diário real de comissões acumuladas em USD
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
            Últimos 7 dias
          </span>
        </div>
      </div>

      <div className="h-44 w-full flex items-end justify-between gap-2 pt-6 px-2">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
          >
            <span className="opacity-0 group-hover:opacity-100 text-[10px] text-emerald-400 font-mono transition-all">
              ${item.usd.toFixed(2)}
            </span>
            <div
              style={{ height: `${item.heightPercent}%` }}
              className="w-full bg-gradient-to-t from-emerald-600/30 via-amber-400/50 to-emerald-400 rounded-t-md group-hover:brightness-125 transition-all duration-300"
            />
            <span className="text-[10px] font-semibold text-slate-400">
              {item.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommissionChart;