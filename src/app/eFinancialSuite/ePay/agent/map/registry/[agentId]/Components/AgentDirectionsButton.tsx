'use client';

import React from 'react';

interface AgentDirectionsButtonProps {
  latitude: number;
  longitude: number;
}

export const AgentDirectionsButton: React.FC<AgentDirectionsButtonProps> = ({
  latitude,
  longitude,
}) => {
  const handleOpenMaps = () => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank');
  };

  return (
    <button
      type="button"
      onClick={handleOpenMaps}
      className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs transition-all border border-slate-800 hover:border-slate-700 flex items-center justify-center gap-2 shadow-lg"
    >
      <span>🗺️</span>
      <span>Traçar Rota no Google Maps</span>
    </button>
  );
};