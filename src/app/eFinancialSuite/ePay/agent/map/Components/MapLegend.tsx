'use client';

import React from 'react';

export const MapLegend: React.FC = () => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl text-xs space-y-2">
      <div className="font-bold text-slate-300 text-[11px] uppercase tracking-wider mb-1">Legenda</div>
      <div className="flex items-center gap-2 text-slate-400">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-500/20" />
        <span>Agente Online</span>
      </div>
      <div className="flex items-center gap-2 text-slate-400">
        <span className="w-2.5 h-2.5 rounded-full bg-slate-500 ring-4 ring-slate-500/20" />
        <span>Agente Offline</span>
      </div>
      <div className="flex items-center gap-2 text-slate-400">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-4 ring-amber-500/20" />
        <span>Smart ATM / Serviço</span>
      </div>
      <div className="flex items-center gap-2 text-slate-400">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500 ring-4 ring-red-500/20" />
        <span>Sua Localização GPS</span>
      </div>
    </div>
  );
};