'use client';

import React from 'react';
import { AgentLocation } from '../../types';

interface NearbyCardProps {
  item: AgentLocation;
  onSelect?: (item: AgentLocation) => void;
  isSelected?: boolean;
}

export const NearbyCard: React.FC<NearbyCardProps> = ({
  item,
  onSelect,
  isSelected = false,
}) => {
  const isOnline = item.status === 'ONLINE';

  return (
    <div
      onClick={() => onSelect && onSelect(item)}
      className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 cursor-pointer space-y-3 ${
        isSelected
          ? 'bg-emerald-500/10 border-emerald-500/60 ring-1 ring-emerald-500/40 shadow-xl shadow-emerald-500/10'
          : 'bg-slate-900/80 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-slate-200 text-sm">
              📡
            </div>
            <span
              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                isOnline ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">{item.name}</h3>
            <p className="text-[11px] font-mono text-slate-400">{item.code}</p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono">
          {item.distanceKm} km
        </span>
      </div>

      <div className="text-xs text-slate-400 space-y-1">
        <p>📍 {item.address.street}, {item.address.city}</p>
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>🕒 {item.workingHours.open} - {item.workingHours.close}</span>
          <span className="text-amber-400 font-semibold">⭐ {item.rating}</span>
        </div>
      </div>
    </div>
  );
};