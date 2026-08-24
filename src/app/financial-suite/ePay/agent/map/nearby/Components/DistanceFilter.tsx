'use client';

import React from 'react';

interface DistanceFilterProps {
  selectedRadius: number;
  onRadiusChange: (radius: number) => void;
}

export const DistanceFilter: React.FC<DistanceFilterProps> = ({
  selectedRadius,
  onRadiusChange,
}) => {
  const radii = [1, 5, 10, 25, 50];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">Raio:</span>
      {radii.map((radius) => (
        <button
          key={radius}
          onClick={() => onRadiusChange(radius)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
            selectedRadius === radius
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
          }`}
        >
          {radius} km
        </button>
      ))}
    </div>
  );
};