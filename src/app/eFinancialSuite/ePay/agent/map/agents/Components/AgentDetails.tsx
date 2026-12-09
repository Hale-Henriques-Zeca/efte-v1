'use client';

import React from 'react';
import { AgentLocation } from '../../types';

interface AgentDetailsProps {
  agent: AgentLocation | null;
  onClose: () => void;
}

export const AgentDetails: React.FC<AgentDetailsProps> = ({ agent, onClose }) => {
  if (!agent) {
    return (
      <div className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-3xl text-center space-y-2">
        <span className="text-2xl">👤</span>
        <p className="text-xs text-slate-400">Selecione um agente no mapa ou na lista para ver os detalhes completos.</p>
      </div>
    );
  }

  const isOnline = agent.status === 'ONLINE';

  const handleDirections = () => {
    const query = `${agent.address.street}, ${agent.address.city}`;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl space-y-5 shadow-2xl relative">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center text-xs"
      >
        ✕
      </button>

      {/* Cabeçalho */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-2xl font-black text-emerald-400">
            {agent.name.charAt(0)}
          </div>
          <span
            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 ${
              isOnline ? 'bg-emerald-400' : 'bg-slate-500'
            }`}
          />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-base font-bold text-slate-100">{agent.name}</h2>
            {agent.isVerified && (
              <span className="text-emerald-400 text-xs" title="Verificado">✓</span>
            )}
          </div>
          <p className="text-xs font-mono text-slate-400">ID: {agent.code}</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {agent.status}
            </span>
            <span className="text-amber-400 font-bold text-xs">⭐ {agent.rating} ({agent.reviewCount})</span>
          </div>
        </div>
      </div>

      {/* Localização & Distância */}
      <div className="space-y-1.5 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/60 text-xs">
        <div className="flex items-center justify-between text-slate-400">
          <span>📍 Endereço</span>
          <span className="text-emerald-400 font-semibold">{agent.distanceKm} km distante</span>
        </div>
        <p className="text-slate-200 font-medium">{agent.address.street}, {agent.address.city}</p>
        <p className="text-[11px] text-slate-400 pt-1">🕒 Horário: {agent.workingHours.open} - {agent.workingHours.close}</p>
      </div>

      {/* Serviços Disponíveis */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Serviços e Atendimento</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${agent.services.cashIn ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-600'}`}>
            <span>{agent.services.cashIn ? '✓' : '✕'}</span>
            <span className="font-semibold">Cash-In</span>
          </div>
          <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${agent.services.cashOut ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-600'}`}>
            <span>{agent.services.cashOut ? '✓' : '✕'}</span>
            <span className="font-semibold">Cash-Out</span>
          </div>
        </div>
      </div>

      {/* Limites e Taxas */}
      <div className="space-y-2 pt-2 border-t border-slate-800/80">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Limites & Taxas</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <p className="text-[10px] text-slate-500">Limite Diário</p>
            <p className="font-mono font-bold text-slate-200">50,000 MZN</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <p className="text-[10px] text-slate-500">Taxa de Serviço</p>
            <p className="font-mono font-bold text-emerald-400">0.5% - 1%</p>
          </div>
        </div>
      </div>

      {/* Contacto & Ação de Navegação */}
      <div className="space-y-2 pt-2">
        <p className="text-xs text-slate-400">📞 Contacto: <span className="text-slate-200 font-mono">{agent.contactPhone}</span></p>
        <button
          onClick={handleDirections}
          className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          <span>🧭</span> Obter Direções / Navegação
        </button>
      </div>
    </div>
  );
};