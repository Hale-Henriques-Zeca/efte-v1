'use client';

import React from 'react';

interface AgentFiltersProps {
  onlyOnline: boolean;
  onToggleOnline: () => void;
  onlyCashIn: boolean;
  onToggleCashIn: () => void;
}

export const AgentFilters: React.FC<AgentFiltersProps> = ({
  onlyOnline,
  onToggleOnline,
  onlyCashIn,
  onToggleCashIn,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <button
        onClick={onToggleOnline}
        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
          onlyOnline
            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
        }`}
      >
        🟢 Apenas Online
      </button>
      <button
        onClick={onToggleCashIn}
        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
          onlyCashIn
            ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
        }`}
      >
        💵 Apenas Cash-In
      </button>
    </div>
  );
};