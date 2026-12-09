'use client';

import React from 'react';
import { WorkplaceProfileData, BusinessHours } from '../types/workplace-profile.types';

interface WorkplaceBusinessHoursProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceBusinessHours: React.FC<WorkplaceBusinessHoursProps> = ({ data, onUpdate }) => {
  const updatePeriod = (period: 'weekdays' | 'saturday' | 'sunday', updated: Partial<BusinessHours>) => {
    onUpdate({
      businessHours: {
        ...data.businessHours,
        [period]: { ...data.businessHours[period], ...updated },
      },
    });
  };

  const renderRow = (label: string, period: 'weekdays' | 'saturday' | 'sunday') => {
    const bh = data.businessHours[period];
    return (
      <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <span className="font-bold text-slate-300 w-24">{label}</span>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={bh.isOpen}
            onChange={(e) => updatePeriod(period, { isOpen: e.target.checked })}
            className="rounded border-slate-700 bg-slate-950 text-emerald-500"
          />
          <span className="text-slate-400">{bh.isOpen ? 'Aberto' : 'Fechado'}</span>
        </label>
        {bh.isOpen && (
          <div className="flex items-center gap-1">
            <input
              type="time"
              value={bh.open}
              onChange={(e) => updatePeriod(period, { open: e.target.value })}
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs"
            />
            <span className="text-slate-500">-</span>
            <input
              type="time"
              value={bh.close}
              onChange={(e) => updatePeriod(period, { close: e.target.value })}
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span>🕒</span> Horário de Funcionamento
      </h3>

      <div className="space-y-2">
        {renderRow('Segunda - Sexta', 'weekdays')}
        {renderRow('Sábado', 'saturday')}
        {renderRow('Domingo', 'sunday')}
      </div>
    </div>
  );
};