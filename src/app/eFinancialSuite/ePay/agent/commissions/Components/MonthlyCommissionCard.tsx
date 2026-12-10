'use client';

import React from 'react';

interface Props {
  monthUsd?: number;
}

export const MonthlyCommissionCard: React.FC<Props> = ({ monthUsd = 0 }) => {
  return (
    <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 hover:border-emerald-500/40 transition-all duration-200">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Últimos 30 Dias
        </span>
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
      </div>
      <div className="text-xl md:text-2xl font-black text-slate-100 font-mono">
        $ {monthUsd.toFixed(4)}
      </div>
      <div className="flex items-center gap-1 mt-2 text-[11px] text-emerald-400 font-semibold">
        <span>Performance mensal</span>
      </div>
    </div>
  );
};

export default MonthlyCommissionCard;