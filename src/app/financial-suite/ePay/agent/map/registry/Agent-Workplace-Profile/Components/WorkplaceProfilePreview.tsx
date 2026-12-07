'use client';

import React from 'react';
import { WorkplaceProfileData } from '../types/workplace-profile.types';

interface WorkplaceProfilePreviewProps {
  data: WorkplaceProfileData;
}

export const WorkplaceProfilePreview: React.FC<WorkplaceProfilePreviewProps> = ({ data }) => {
  return (
    <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl space-y-4 shadow-2xl relative overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
          Visualização Prévia no Mapa
        </span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold">
          {data.isActive ? 'Ativo' : 'Pausado'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-xl shrink-0">
          {data.logoUrl ? (
            <img src={data.logoUrl} alt="Logo" className="w-full h-full object-cover rounded-xl" />
          ) : (
            '🏬'
          )}
        </div>
        <div>
          <h4 className="text-sm font-black text-slate-100">{data.tradingName || 'Nome do Estabelecimento'}</h4>
          <p className="text-[11px] text-slate-400">{data.category}</p>
        </div>
      </div>

      <div className="text-xs text-slate-300 space-y-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
        <p>📍 {data.address || 'Endereço'}, {data.neighborhood}, {data.city}</p>
        <p>📞 {data.phone || 'Telefone não informado'}</p>
      </div>

      <div className="space-y-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase">Serviços Ativos</span>
        <div className="flex flex-wrap gap-1">
          {data.services.map((s) => (
            <span key={s} className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};