'use client';

import React from 'react';

interface MobileMapBarProps {
  onOpenSearch: () => void;
}

export const MobileMapBar: React.FC<MobileMapBarProps> = ({ onOpenSearch }) => {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 border-t border-slate-800 backdrop-blur-xl px-6 py-3 flex items-center justify-between">
      <button
        onClick={onOpenSearch}
        className="flex-1 mr-3 py-2.5 px-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-xs flex items-center gap-2"
      >
        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <span>Procurar no Mapa...</span>
      </button>

      <div className="flex items-center gap-1 text-slate-400">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">GPS Ativo</span>
      </div>
    </div>
  );
};