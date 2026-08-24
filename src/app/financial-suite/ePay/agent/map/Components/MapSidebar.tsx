'use client';

import React from 'react';
import { MapHeader } from './MapHeader';
import { MapSearch } from './MapSearch';
import { MapFilters } from './MapFilters';
import { CombinedMapMarker, MapFilterOptions, MapCategory } from '../types';

interface MapSidebarProps {
  filters: MapFilterOptions;
  markers: CombinedMapMarker[];
  selectedMarker: CombinedMapMarker | null;
  onSelectMarker: (marker: CombinedMapMarker) => void;
  onChangeCategory: (category: MapCategory) => void;
  onSearchChange: (query: string) => void;
  onToggleOnline: () => void;
  onToggleCashIn: () => void;
  onToggleCashOut: () => void;
}

export const MapSidebar: React.FC<MapSidebarProps> = ({
  filters,
  markers,
  selectedMarker,
  onSelectMarker,
  onChangeCategory,
  onSearchChange,
  onToggleOnline,
  onToggleCashIn,
  onToggleCashOut,
}) => {
  return (
    <aside className="hidden md:flex flex-col w-96 h-full bg-slate-900/95 border-r border-slate-800/90 backdrop-blur-xl z-20 p-4 space-y-4 overflow-y-auto">
      <MapHeader totalResults={markers.length} />
      <MapSearch value={filters.searchQuery} onChange={onSearchChange} />
      <MapFilters
        filters={filters}
        onChangeCategory={onChangeCategory}
        onToggleOnline={onToggleOnline}
        onToggleCashIn={onToggleCashIn}
        onToggleCashOut={onToggleCashOut}
      />

      {/* Lista de Resultados */}
      <div className="flex-1 space-y-2.5 pt-2">
        {markers.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <p className="text-2xl">🔍</p>
            <p className="text-xs text-slate-400 font-medium">Nenhum agente ou ponto encontrado.</p>
          </div>
        ) : (
          markers.map((item) => {
            const isSelected = selectedMarker?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onSelectMarker(item)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/60 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm text-slate-100">{item.title}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                      item.type === 'AGENT'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {item.type}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {'address' in item.data ? item.data.address.street : ''}
                </p>
                <div className="flex items-center justify-between mt-3 text-xs text-slate-400 pt-2 border-t border-slate-800/60">
                  <span className="text-emerald-400 font-semibold">{item.data.distanceKm} km</span>
                  <span>{'status' in item.data ? `🟢 ${item.data.status}` : '🏪 Aberto'}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};