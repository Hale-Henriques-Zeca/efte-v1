'use client';

import React from 'react';
import { CombinedMapMarker, MapViewport } from '../types';
import { CurrentLocationMarker } from './CurrentLocationMarker';

interface MapContainerProps {
  viewport: MapViewport;
  markers: CombinedMapMarker[];
  selectedMarker: CombinedMapMarker | null;
  onSelectMarker: (marker: CombinedMapMarker) => void;
  userCoordinates: { latitude: number; longitude: number } | null;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  markers,
  selectedMarker,
  onSelectMarker,
  userCoordinates,
}) => {
  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden flex items-center justify-center">
      {/* Visual Canvas Mockup do Mapa (Grelha Dark Premium) */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* Renderização de Marcadores Mockup */}
      <div className="relative w-full h-full">
        {userCoordinates && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <CurrentLocationMarker />
          </div>
        )}

        {markers.map((item, index) => {
          const isSelected = selectedMarker?.id === item.id;
          // Distribuição visual mockup baseada no índice
          const topPos = 25 + (index * 22) % 50;
          const leftPos = 20 + (index * 30) % 60;

          return (
            <button
              key={item.id}
              onClick={() => onSelectMarker(item)}
              style={{ top: `${topPos}%`, left: `${leftPos}%` }}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 hover:scale-125 z-10 ${
                isSelected ? 'scale-125 z-20' : ''
              }`}
            >
              <div
                className={`p-2 rounded-2xl border backdrop-blur-md shadow-xl flex items-center justify-center ${
                  item.type === 'AGENT'
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400'
                    : 'bg-amber-950/80 border-amber-500 text-amber-400'
                }`}
              >
                <span className="text-base">{item.type === 'AGENT' ? '👤' : '🏪'}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};