'use client';

import React from 'react';
import { BaseLocation } from '../../types';

interface ServiceMapProps {
  services: BaseLocation[];
  selectedServiceId?: string;
  onSelectService: (service: BaseLocation) => void;
}

export const ServiceMap: React.FC<ServiceMapProps> = ({
  services,
  selectedServiceId,
  onSelectService,
}) => {
  return (
    <div className="relative w-full h-72 lg:h-full bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#a855f7_1px,transparent_1px)] [background-size:16px_16px]" />
      <div className="text-center z-10 space-y-2 p-4">
        <span className="text-3xl">🏪</span>
        <p className="text-xs font-semibold text-slate-400">Mapa de Serviços e Atendimento</p>
        <p className="text-[11px] text-slate-500">{services.length} centro(s) registrado(s)</p>
      </div>
    </div>
  );
};