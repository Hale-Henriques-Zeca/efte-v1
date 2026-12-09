'use client';

import React from 'react';
import { WorkplaceProfileData } from '../types/workplace-profile.types';

interface WorkplaceContactInfoProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceContactInfo: React.FC<WorkplaceContactInfoProps> = ({ data, onUpdate }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span>📞</span> Contactos Directos de Atendimento
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Telefone Principal</label>
          <input
            type="tel"
            required
            placeholder="+258 84 123 4567"
            value={data.phone}
            onChange={(e) => onUpdate({ phone: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">WhatsApp Comercial</label>
          <input
            type="tel"
            placeholder="+258 84 123 4567"
            value={data.whatsapp}
            onChange={(e) => onUpdate({ whatsapp: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">E-mail Operacional</label>
          <input
            type="email"
            placeholder="ponto@epay.com"
            value={data.email}
            onChange={(e) => onUpdate({ email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>
      </div>
    </div>
  );
};