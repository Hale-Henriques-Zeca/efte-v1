'use client';

import React from 'react';

interface AgentPublicLocationProps {
  address: string;
  city: string;
  province: string;
  latitude: number;
  longitude: number;
}

export const AgentPublicLocation: React.FC<AgentPublicLocationProps> = ({
  address,
  city,
  province,
  latitude,
  longitude,
}) => {
  return (
    <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl space-y-3 shadow-xl">
      <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

      <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
        <span className="text-amber-400">📍</span>
        <span>Localização Físico-Geográfica</span>
      </h3>

      <p className="text-xs text-slate-300">
        {address}, {city} - {province}
      </p>

      <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex justify-between items-center text-[11px] font-mono text-slate-400">
        <span>Coordenadas GPS:</span>
        <span className="text-emerald-400 font-bold">{latitude}, {longitude}</span>
      </div>
    </div>
  );
};