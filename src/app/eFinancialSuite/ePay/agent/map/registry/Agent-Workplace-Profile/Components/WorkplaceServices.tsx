'use client';

import React from 'react';
import { WorkplaceProfileData, AgentServiceType } from '../types/workplace-profile.types';
import { WORKPLACE_PROFILE_CONFIG } from '../config/workplace-profile.config';

interface WorkplaceServicesProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceServices: React.FC<WorkplaceServicesProps> = ({ data, onUpdate }) => {
  const toggleService = (serviceId: AgentServiceType) => {
    const exists = data.services.includes(serviceId);
    const updated = exists
      ? data.services.filter((s) => s !== serviceId)
      : [...data.services, serviceId];
    onUpdate({ services: updated });
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span>⚡</span> Serviços Disponíveis neste Ponto
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {WORKPLACE_PROFILE_CONFIG.availableServices.map((srv) => {
          const active = data.services.includes(srv.id);
          return (
            <button
              type="button"
              key={srv.id}
              onClick={() => toggleService(srv.id)}
              className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span className="text-base">{srv.icon}</span>
              <span className="text-xs font-bold flex-1">{srv.label}</span>
              <span className={`text-xs ${active ? 'text-emerald-400' : 'text-slate-600'}`}>
                {active ? '✓' : '+'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};