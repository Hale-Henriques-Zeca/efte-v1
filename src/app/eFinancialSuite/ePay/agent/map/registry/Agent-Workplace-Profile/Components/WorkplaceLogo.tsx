'use client';

import React from 'react';

interface WorkplaceLogoProps {
  logoUrl?: string;
  onChange: (url: string) => void;
}

export const WorkplaceLogo: React.FC<WorkplaceLogoProps> = ({ logoUrl, onChange }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span>🖼️</span> Logotipo / Imagem do Estabelecimento
      </h3>
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl overflow-hidden shrink-0">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo Agente" className="w-full h-full object-cover" />
          ) : (
            <span className="text-slate-600">🏪</span>
          )}
        </div>
        <div className="flex-1 space-y-1">
          <input
            type="text"
            placeholder="URL da Imagem do Estabelecimento (HTTPS)"
            value={logoUrl || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
          <p className="text-[10px] text-slate-500">
            Insira o link para a imagem da fachada ou marca corporativa.
          </p>
        </div>
      </div>
    </div>
  );
};