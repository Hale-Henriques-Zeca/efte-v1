'use client';

import React from 'react';
import { AgentLocation } from '../../types';

interface NearbyMapProps {
  items: AgentLocation[];
  selectedRadius: number;
  selectedId?: string;
  onSelectItem: (item: AgentLocation) => void;
}

export const NearbyMap: React.FC<NearbyMapProps> = ({
  items,
  selectedRadius,
  selectedId,
  onSelectItem,
}) => {
  return (
    <div className="relative w-full h-72 lg:h-full bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
      <div className="text-center z-10 space-y-2 p-4">
        <span className="text-3xl">📡</span>
        <p className="text-xs font-semibold text-slate-400">Raio de Proximidade Ativo ({selectedRadius} km)</p>
        <p className="text-[11px] text-slate-500">{items.length} ponto(s) dentro do alcance GPS</p>
      </div>
    </div>
  );
};