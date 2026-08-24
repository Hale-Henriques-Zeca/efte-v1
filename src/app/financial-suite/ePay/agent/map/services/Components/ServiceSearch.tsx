'use client';

import React from 'react';

interface ServiceSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export const ServiceSearch: React.FC<ServiceSearchProps> = ({ value, onChange }) => {
  return (
    <div className="relative w-full">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Pesquisar centros de serviço ou suporte..."
        className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500/50"
      />
      <span className="absolute left-3 top-2.5 text-slate-500 text-xs">🔍</span>
    </div>
  );
};