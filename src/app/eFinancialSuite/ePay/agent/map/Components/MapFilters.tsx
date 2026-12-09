'use client';

import React from 'react';
import { MAP_CATEGORIES } from '../config';
import { MapFilterOptions, MapCategory } from '../types';

interface MapFiltersProps {
  filters: MapFilterOptions;
  onChangeCategory: (category: MapCategory) => void;
  onToggleOnline: () => void;
  onToggleCashIn: () => void;
  onToggleCashOut: () => void;
}

export const MapFilters: React.FC<MapFiltersProps> = ({
  filters,
  onChangeCategory,
  onToggleOnline,
  onToggleCashIn,
  onToggleCashOut,
}) => {
  return (
    <div className="space-y-4">
      {/* Selector de Categorias */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {MAP_CATEGORIES.map((cat) => {
          const isActive = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onChangeCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Switches Rápidos */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/60">
        <button
          onClick={onToggleOnline}
          className={`px-3 py-1 rounded-lg border text-[11px] font-bold tracking-wide transition-all ${
            filters.onlyOnline
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
              : 'bg-slate-950/40 border-slate-800/80 text-slate-500 hover:text-slate-400'
          }`}
        >
          🟢 Online
        </button>
        <button
          onClick={onToggleCashIn}
          className={`px-3 py-1 rounded-lg border text-[11px] font-bold tracking-wide transition-all ${
            filters.cashInAvailable
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
              : 'bg-slate-950/40 border-slate-800/80 text-slate-500 hover:text-slate-400'
          }`}
        >
          💵 Cash-In
        </button>
        <button
          onClick={onToggleCashOut}
          className={`px-3 py-1 rounded-lg border text-[11px] font-bold tracking-wide transition-all ${
            filters.cashOutAvailable
              ? 'bg-red-500/20 border-red-500/50 text-red-400'
              : 'bg-slate-950/40 border-slate-800/80 text-slate-500 hover:text-slate-400'
          }`}
        >
          🏦 Cash-Out
        </button>
      </div>
    </div>
  );
};