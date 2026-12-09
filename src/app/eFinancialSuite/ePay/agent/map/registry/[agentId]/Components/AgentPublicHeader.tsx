'use client';

import React from 'react';

interface AgentPublicHeaderProps {
  agentId: string;
}

export const AgentPublicHeader: React.FC<AgentPublicHeaderProps> = ({ agentId }) => {
  return (
    <div className="w-full mb-6 pb-6 border-b border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        {/* Micro-indicadores tricolores ePay (Emerald, Amber, Red) */}
        <div className="flex items-center gap-1.5 mb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/50" />
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 ml-1.5">
            Perfil Público do Agente ePay
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight flex items-center gap-2">
          <span className="text-emerald-400">🆔</span>
          <span>{decodeURIComponent(agentId)}</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Ponto Credenciado On-Chain para Liquidez, Depósitos e Levantamentos em Moeda Local.
        </p>
      </div>

      <div className="px-3.5 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/5">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <span>Verificado On-Chain</span>
      </div>
    </div>
  );
};