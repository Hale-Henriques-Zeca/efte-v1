'use client';

import React from 'react';

interface AgentPublicIdentityProps {
  agentId: string;
  ownerAddress: string;
  tradingName: string;
  category: string;
}

export const AgentPublicIdentity: React.FC<AgentPublicIdentityProps> = ({
  agentId,
  ownerAddress,
  tradingName,
  category,
}) => {
  return (
    <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl space-y-4 shadow-xl group hover:border-emerald-500/30 transition-all">
      {/* Borda Lateral Gradiente e Glow ePay */}
      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-500 via-amber-400 to-red-500 rounded-l-3xl" />
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center gap-4 pl-2">
        <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-emerald-500/30 flex items-center justify-center text-3xl font-black text-emerald-400 shadow-inner">
          🏬
        </div>
        <div>
          <h2 className="text-lg font-black text-slate-100 group-hover:text-emerald-400 transition-colors">
            {tradingName}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold border border-slate-700/60">
            {category}
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-3 border-t border-slate-800/80 text-xs pl-2">
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Agente ID / Referral:</span>
          <span className="font-mono font-bold text-emerald-400">{agentId}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Endereço de Carteira:</span>
          <span className="font-mono text-[11px] text-slate-300 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
            {ownerAddress.slice(0, 6)}...{ownerAddress.slice(-4)}
          </span>
        </div>
      </div>
    </div>
  );
};