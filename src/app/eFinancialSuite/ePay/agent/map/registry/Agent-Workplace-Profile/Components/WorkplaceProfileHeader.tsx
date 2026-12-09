'use client';

import React from 'react';
import { WORKPLACE_PROFILE_CONFIG } from '../config/workplace-profile.config';

export const WorkplaceProfileHeader: React.FC = () => {
  return (
    <div className="w-full mb-6 pb-6 border-b border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 ml-1">
            ePay Agent Network
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
          {WORKPLACE_PROFILE_CONFIG.title}
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-xl">
          {WORKPLACE_PROFILE_CONFIG.subtitle}
        </p>
      </div>

      <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-bold text-slate-300 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        <span>Ponto Visível no Mapa</span>
      </div>
    </div>
  );
};