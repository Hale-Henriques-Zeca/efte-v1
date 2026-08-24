'use client';

import React from 'react';
import { CombinedMapMarker } from '../types';

interface MapBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  marker: CombinedMapMarker | null;
}

export const MapBottomSheet: React.FC<MapBottomSheetProps> = ({ isOpen, onClose, marker }) => {
  if (!isOpen || !marker) return null;

  return (
    <div className="md:hidden fixed inset-x-0 bottom-16 z-30 p-4 transition-transform animate-in slide-in-from-bottom duration-300">
      <div className="bg-slate-900/95 border border-slate-800 backdrop-blur-2xl rounded-3xl p-5 shadow-2xl relative space-y-3">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-black border border-emerald-500/30 uppercase">
            {marker.type}
          </span>
          <span className="text-xs text-slate-400">📍 {marker.data.distanceKm} km distante</span>
        </div>

        <h3 className="text-lg font-bold text-slate-100">{marker.title}</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          {'address' in marker.data ? `${marker.data.address.street}, ${marker.data.address.city}` : ''}
        </p>

        <div className="pt-2 flex gap-2">
          <button className="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 transition-colors">
            Ver Detalhes
          </button>
          <button className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold hover:bg-slate-700 transition-colors">
            Navegar
          </button>
        </div>
      </div>
    </div>
  );
};