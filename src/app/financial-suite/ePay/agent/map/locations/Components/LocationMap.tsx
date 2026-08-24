'use client';

import React from 'react';
import { BaseLocation } from '../../types';

interface LocationMapProps {
  locations: BaseLocation[];
  selectedLocationId?: string;
  onSelectLocation: (location: BaseLocation) => void;
}

export const LocationMap: React.FC<LocationMapProps> = ({
  locations,
  selectedLocationId,
  onSelectLocation,
}) => {
  return (
    <div className="relative w-full h-72 md:h-full bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px]" />
      <div className="text-center z-10 space-y-2 p-4">
        <span className="text-3xl">📍</span>
        <p className="text-xs font-semibold text-slate-400">Mapa de Localizações Ativo</p>
        <p className="text-[11px] text-slate-500">{locations.length} localizações registradas</p>
      </div>
    </div>
  );
};