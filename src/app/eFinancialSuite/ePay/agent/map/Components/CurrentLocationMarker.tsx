'use client';

import React from 'react';

export const CurrentLocationMarker: React.FC = () => {
  return (
    <div className="relative flex items-center justify-center w-8 h-8">
      <span className="absolute w-8 h-8 rounded-full bg-emerald-500/30 animate-ping pointer-events-none" />
      <span className="absolute w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/50" />
      <span className="relative w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-950 shadow-lg" />
    </div>
  );
};