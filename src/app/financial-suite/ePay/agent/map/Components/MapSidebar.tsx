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
    <aside className="hidden md:flex flex-col w-96 h-full bg-slate-900/90 border-r border-slate-800/90 backdrop-blur-xl z-20 p-5 space-y-4 overflow-y-auto shadow-2xl relative">
      {/* 🌟 Glows Ambientais ePay no Fundo do Sidebar */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Insígnia e Identidade Visual ePay Portal */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400 ml-1">
            ePay Agent Map
          </span>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Geolocalização
        </span>
      </div>

      {/* Header e Busca */}
      <div className="space-y-3 relative z-10">
        <MapHeader totalResults={markers.length} />
        <MapSearch value={filters.searchQuery} onChange={onSearchChange} />
        <MapFilters
          filters={filters}
          onChangeCategory={onChangeCategory}
          onToggleOnline={onToggleOnline}
          onToggleCashIn={onToggleCashIn}
          onToggleCashOut={onToggleCashOut}
        />
      </div>

      {/* Lista de Resultados Modificada com a Identidade ePay */}
      <div className="flex-1 space-y-3 pt-2 overflow-y-auto pr-1 relative z-10">
        {markers.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3 bg-slate-950/40 border border-slate-800/80 rounded-2xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-800/80 flex items-center justify-center text-xl text-slate-400 border border-slate-700">
              🔍
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-200">Nenhum resultado encontrado</p>
              <p className="text-[11px] text-slate-400">
                Tente ajustar os filtros ou pesquisar por outra localização ou termo.
              </p>
            </div>
          </div>
        ) : (
          markers.map((item) => {
            const isSelected = selectedMarker?.id === item.id;
            
            // Definição de cores e badges de acordo com a marca ePay
            const isAgent = item.type === 'AGENT';
            const badgeStyle = isAgent
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-400 border-amber-500/30';

            return (
              <div
                key={item.id}
                onClick={() => onSelectMarker(item)}
                className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? 'bg-gradient-to-br from-emerald-500/15 via-slate-900 to-slate-950 border-emerald-500/60 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950/60 hover:bg-slate-900/80 border-slate-800/90 hover:border-slate-700'
                }`}
              >
                {/* Indicador Lateral do Item Selecionado */}
                {isSelected && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-400 via-amber-400 to-red-500" />
                )}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm text-slate-100 group-hover:text-emerald-400 transition-colors">
                    {item.title}
                  </h3>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black tracking-wide border uppercase ${badgeStyle}`}>
                    {item.type}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-1.5 line-clamp-1">
                  {'address' in item.data ? item.data.address.street : 'Endereço não disponível'}
                </p>

                {/* Detalhes de Distância e Status ePay */}
                <div className="flex items-center justify-between mt-3 text-xs pt-2.5 border-t border-slate-800/70">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                    <span className="text-[10px]">📍</span>
                    <span>{item.data.distanceKm} km</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{'status' in item.data ? item.data.status : 'Aberto'}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};