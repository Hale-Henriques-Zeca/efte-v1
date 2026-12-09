'use client';

import React from 'react';
import { WorkplaceProfileData } from '../types/workplace-profile.types';

interface WorkplaceAddressProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceAddress: React.FC<WorkplaceAddressProps> = ({ data, onUpdate }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span>📍</span> Endereço Físico
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Província / Estado</label>
          <input
            type="text"
            value={data.province}
            onChange={(e) => onUpdate({ province: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Cidade / Distrito</label>
          <input
            type="text"
            value={data.city}
            onChange={(e) => onUpdate({ city: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Bairro / Zona</label>
          <input
            type="text"
            value={data.neighborhood}
            onChange={(e) => onUpdate({ neighborhood: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Rua / Referência</label>
          <input
            type="text"
            value={data.address}
            onChange={(e) => onUpdate({ address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>
      </div>
    </div>
  );
};