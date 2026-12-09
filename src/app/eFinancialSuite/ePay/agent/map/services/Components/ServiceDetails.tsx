'use client';

import React from 'react';
import { BaseLocation } from '../../types';

interface ServiceDetailsProps {
  service: BaseLocation | null;
  onClose: () => void;
}

export const ServiceDetails: React.FC<ServiceDetailsProps> = ({ service, onClose }) => {
  if (!service) {
    return (
      <div className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-3xl text-center space-y-2">
        <span className="text-2xl">🏪</span>
        <p className="text-xs text-slate-400">Selecione um centro de serviço para ver os detalhes completos.</p>
      </div>
    );
  }

  const handleDirections = () => {
    const query = `${service.address.street}, ${service.address.city}`;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 shadow-2xl relative">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center text-xs"
      >
        ✕
      </button>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-xl font-bold text-purple-400">
          🏪
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-100">{service.name}</h2>
          <span className="text-[11px] font-mono text-purple-400 uppercase tracking-wider">{service.category}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs text-slate-300 p-3 bg-slate-950/60 rounded-2xl border border-slate-800/60">
        <p><strong className="text-slate-400">Endereço:</strong> {service.address.street}, {service.address.city}</p>
        {service.distanceKm !== undefined && (
          <p><strong className="text-slate-400">Distância:</strong> {service.distanceKm} km</p>
        )}
        {service.rating && (
          <p><strong className="text-slate-400">Avaliação:</strong> ⭐ {service.rating}</p>
        )}
      </div>

      <button
        onClick={handleDirections}
        className="w-full py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2"
      >
        <span>🧭</span> Obter Rotas / Navegação
      </button>
    </div>
  );
};