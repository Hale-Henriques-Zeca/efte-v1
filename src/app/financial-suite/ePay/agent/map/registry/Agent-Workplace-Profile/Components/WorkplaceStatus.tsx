'use client';

import React from 'react';
import { WorkplaceProfileData } from '../types/workplace-profile.types';

interface WorkplaceStatusProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceStatus: React.FC<WorkplaceStatusProps> = ({ data, onUpdate }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4">
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <span>🟢</span> Estado Operacional do Ponto
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Ative para tornar seu estabelecimento visível e apto a receber ordens de liquidez.
        </p>
      </div>

      <button
        type="button"
        onClick={() => onUpdate({ isActive: !data.isActive })}
        className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
          data.isActive
            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
            : 'bg-red-500/20 border-red-500/50 text-red-300'
        }`}
      >
        {data.isActive ? 'Em Operação' : 'Indisponível'}
      </button>
    </div>
  );
};