'use client';

import React from 'react';
import { WorkplaceProfileData } from '../types/workplace-profile.types';
import { WORKPLACE_PROFILE_CONFIG } from '../config/workplace-profile.config';

interface WorkplaceBasicInfoProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceBasicInfo: React.FC<WorkplaceBasicInfoProps> = ({ data, onUpdate }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span>🏢</span> Informações Gerais da Empresa
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Nome Comercial / Empresa</label>
          <input
            type="text"
            required
            placeholder="Ex: Comercial Sofala Lda"
            value={data.businessName}
            onChange={(e) => onUpdate({ businessName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Nome Fantasia do Ponto</label>
          <input
            type="text"
            required
            placeholder="Ex: ePay Central Nhamatanda"
            value={data.tradingName}
            onChange={(e) => onUpdate({ tradingName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Categoria Comercial</label>
          <select
            value={data.category}
            onChange={(e) => onUpdate({ category: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          >
            {WORKPLACE_PROFILE_CONFIG.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">NUIT / NIF Comercial</label>
          <input
            type="text"
            placeholder="Ex: 400123456"
            value={data.taxId}
            onChange={(e) => onUpdate({ taxId: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>
      </div>
    </div>
  );
};