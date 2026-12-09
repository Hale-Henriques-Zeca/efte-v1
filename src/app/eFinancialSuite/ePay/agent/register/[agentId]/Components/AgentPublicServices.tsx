'use client';

import React from 'react';

interface AgentPublicServicesProps {
  services: string[];
}

export const AgentPublicServices: React.FC<AgentPublicServicesProps> = ({ services }) => {
  return (
    <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl space-y-4 shadow-xl">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span className="text-emerald-400">⚡</span>
        <span>Serviços Prestados</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {services.map((srv) => (
          <div
            key={srv}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-xs font-bold text-slate-200 hover:border-emerald-500/40 transition-all hover:bg-slate-950"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{srv}</span>
          </div>
        ))}
      </div>
    </div>
  );
};