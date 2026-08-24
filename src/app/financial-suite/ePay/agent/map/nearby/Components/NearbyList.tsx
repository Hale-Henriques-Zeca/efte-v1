'use client';

import React from 'react';
import { NearbyCard } from './NearbyCard';
import { AgentLocation } from '../../types';

interface NearbyListProps {
  items: AgentLocation[];
  selectedId?: string;
  onSelectItem?: (item: AgentLocation) => void;
}

export const NearbyList: React.FC<NearbyListProps> = ({
  items,
  selectedId,
  onSelectItem,
}) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 space-y-3 bg-slate-900/40 rounded-3xl border border-slate-800/80">
        <span className="text-3xl">📡</span>
        <p className="text-sm font-semibold text-slate-300">Nenhum ponto encontrado nas proximidades</p>
        <p className="text-xs text-slate-500">Tente aumentar o raio de distância no filtro.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <NearbyCard
          key={item.id}
          item={item}
          isSelected={selectedId === item.id}
          onSelect={onSelectItem}
        />
      ))}
    </div>
  );
};