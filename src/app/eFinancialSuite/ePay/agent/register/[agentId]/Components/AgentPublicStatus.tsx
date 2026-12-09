'use client';

import React from 'react';

interface AgentPublicStatusProps {
  isOpen: boolean;
  hours: string;
}

export const AgentPublicStatus: React.FC<AgentPublicStatusProps> = ({ isOpen, hours }) => {
  return (
    <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl space-y-3 shadow-xl">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
          Disponibilidade
        </h3>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
            isOpen
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'bg-red-500/15 text-red-400 border border-red-500/30'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
          {isOpen ? 'Aberto Agora' : 'Fechado'}
        </span>
      </div>

      <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400">
        <span className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">Horário Operacional</span>
        <span className="font-mono text-slate-200 font-bold">{hours}</span>
      </div>
    </div>
  );
};