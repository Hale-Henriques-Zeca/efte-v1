'use client';

import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Micro-indicadores tricolores em pulsing */}
      <div className="flex items-center gap-2 mb-4">
        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-pulse shadow-md shadow-emerald-500/50" />
        <span className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-pulse delay-100 shadow-md shadow-amber-400/50" />
        <span className="w-3.5 h-3.5 rounded-full bg-red-500 animate-pulse delay-200 shadow-md shadow-red-500/50" />
      </div>

      <p className="text-xs font-black uppercase tracking-widest text-emerald-400 animate-pulse">
        Carregando Perfil do Agente ePay...
      </p>
    </div>
  );
}