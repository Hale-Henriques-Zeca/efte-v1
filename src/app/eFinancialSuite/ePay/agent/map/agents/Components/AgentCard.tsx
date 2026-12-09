'use client';

import React from 'react';
import { AgentLocation } from '../../types';

interface AgentCardProps {
  agent: AgentLocation;
  onSelect?: (agent: AgentLocation) => void;
  isSelected?: boolean;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onSelect,
  isSelected = false,
}) => {
  const isOnline = agent.status === 'ONLINE';

  return (
    <div
      onClick={() => onSelect && onSelect(agent)}
      className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 cursor-pointer space-y-3 ${
        isSelected
          ? 'bg-emerald-500/10 border-emerald-500/60 ring-1 ring-emerald-500/40 shadow-xl shadow-emerald-500/10'
          : 'bg-slate-900/80 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50'
      }`}
    >
      {/* Cabeçalho do Agente */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-slate-200 text-sm">
              {agent.name.charAt(0)}
            </div>
            <span
              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                isOnline ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-sm text-slate-100">{agent.name}</h3>
              {agent.isVerified && (
                <span className="text-emerald-400" title="Agente Verificado">
                  ✓
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-400">{agent.code}</p>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
            isOnline
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          {agent.status}
        </span>
      </div>

      {/* Endereço & Distância */}
      <div className="text-xs text-slate-400 space-y-1">
        <p>📍 {agent.address.street}, {agent.address.city}</p>
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>🕒 {agent.workingHours.open} - {agent.workingHours.close}</span>
          <span className="text-emerald-400 font-semibold">{agent.distanceKm} km de distância</span>
        </div>
      </div>

      {/* Tags de Serviços Disponíveis */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/60">
        {agent.services.cashIn && (
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
            + Cash-In
          </span>
        )}
        {agent.services.cashOut && (
          <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-semibold">
            - Cash-Out
          </span>
        )}
        {agent.services.billPayment && (
          <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-semibold">
            Pagamentos
          </span>
        )}
      </div>
    </div>
  );
};