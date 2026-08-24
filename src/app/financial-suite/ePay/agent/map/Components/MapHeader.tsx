'use client';

import React from 'react';

interface MapHeaderProps {
  totalResults: number;
}

export const MapHeader: React.FC<MapHeaderProps> = ({ totalResults }) => {
  return (
    <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-400 flex items-center justify-center text-slate-950 font-black text-sm shadow-md shadow-emerald-500/20">
          🗺️
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-100 leading-none">ePay Map</h2>
          <p className="text-[11px] text-slate-400 mt-1">Diretório Oficial de Agentes & Pontos</p>
        </div>
      </div>
      <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
        {totalResults} {totalResults === 1 ? 'ponto' : 'pontos'}
      </span>
    </div>
  );
};