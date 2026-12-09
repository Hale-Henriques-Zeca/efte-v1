'use client';

import React from 'react';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({ onZoomIn, onZoomOut }) => {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/90 backdrop-blur-xl shadow-xl overflow-hidden">
      <button
        onClick={onZoomIn}
        title="Aumentar Zoom"
        className="p-3 text-slate-300 hover:text-emerald-400 hover:bg-slate-800/80 transition-colors border-b border-slate-800 flex items-center justify-center"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
        </svg>
      </button>
      <button
        onClick={onZoomOut}
        title="Diminuir Zoom"
        className="p-3 text-slate-300 hover:text-emerald-400 hover:bg-slate-800/80 transition-colors flex items-center justify-center"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
        </svg>
      </button>
    </div>
  );
};