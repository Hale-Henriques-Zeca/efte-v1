'use client';

import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
        <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse delay-100" />
        <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse delay-200" />
      </div>
      <p className="text-xs font-black uppercase tracking-widest text-emerald-400">
        Carregando Perfil do Estabelecimento...
      </p>
    </div>
  );
}