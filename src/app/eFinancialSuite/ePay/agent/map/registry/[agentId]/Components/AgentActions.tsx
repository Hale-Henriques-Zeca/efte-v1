'use client';

import React from 'react';
import Link from 'next/link';

interface AgentActionsProps {
  agentId: string;
}

export const AgentActions: React.FC<AgentActionsProps> = ({ agentId }) => {
  const encodedId = encodeURIComponent(agentId);

  return (
    <div className="space-y-3">
      <Link
        href={`/financial-suite/ePay/agent/deposit?agentId=${encodedId}`}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
      >
        <span>📥</span>
        <span>Fazer Depósito (Cash-In)</span>
      </Link>

      <Link
        href={`/financial-suite/ePay/agent/withdraw?agentId=${encodedId}`}
        className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-850 text-red-400 border border-red-500/30 hover:border-red-500/50 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg"
      >
        <span>📤</span>
        <span>Solicitar Levantamento</span>
      </Link>
    </div>
  );
};