'use client';

import React from 'react';
import { WorkplaceProfileData } from '../types/workplace-profile.types';

interface WorkplaceLocationProps {
  data: WorkplaceProfileData;
  onUpdate: (data: Partial<WorkplaceProfileData>) => void;
}

export const WorkplaceLocation: React.FC<WorkplaceLocationProps> = ({ data, onUpdate }) => {
  const handleDetectGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        onUpdate({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        });
      });
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <span>🌐</span> Coordenadas GPS (Para o Mapa Público)
        </h3>
        <button
          type="button"
          onClick={handleDetectGPS}
          className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 transition-all"
        >
          🎯 Capturar Posição Atual
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Latitude</label>
          <input
            type="number"
            step="any"
            value={data.latitude}
            onChange={(e) => onUpdate({ latitude: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Longitude</label>
          <input
            type="number"
            step="any"
            value={data.longitude}
            onChange={(e) => onUpdate({ longitude: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 outline-none focus:border-emerald-500/70"
          />
        </div>
      </div>
    </div>
  );
};