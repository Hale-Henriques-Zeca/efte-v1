'use client';

import React from 'react';
import { BaseLocation } from '../../types';

interface LocationCardProps {
  location: BaseLocation;
  onSelect?: (location: BaseLocation) => void;
  isSelected?: boolean;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  location,
  onSelect,
  isSelected = false,
}) => {
  return (
    <div
      onClick={() => onSelect && onSelect(location)}
      className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 cursor-pointer space-y-3 ${
        isSelected
          ? 'bg-blue-500/10 border-blue-500/60 ring-1 ring-blue-500/40 shadow-xl shadow-blue-500/10'
          : 'bg-slate-900/80 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 font-black text-sm">
            📍
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">{location.name}</h3>
            <p className="text-[11px] font-mono text-slate-400">{location.category}</p>
          </div>
        </div>

        {location.rating && (
          <span className="text-amber-400 font-bold text-xs bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
            ⭐ {location.rating}
          </span>
        )}
      </div>

      <div className="text-xs text-slate-400 space-y-1">
        <p>📍 {location.address.street}, {location.address.city}</p>
        {location.distanceKm !== undefined && (
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="text-blue-400 font-semibold">{location.distanceKm} km</span>
          </div>
        )}
      </div>
    </div>
  );
};