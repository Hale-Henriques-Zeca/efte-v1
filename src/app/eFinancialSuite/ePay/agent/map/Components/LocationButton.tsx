'use client';

import React from 'react';

interface LocationButtonProps {
  onClick: () => void;
  loading?: boolean;
  hasPermission?: boolean;
}

export const LocationButton: React.FC<LocationButtonProps> = ({
  onClick,
  loading = false,
  hasPermission = false,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      title="Minha Localização Atual"
      className={`p-3 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-300 flex items-center justify-center group ${
        hasPermission
          ? 'bg-slate-900/90 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/60'
          : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <svg
        className={`w-5 h-5 ${loading ? 'animate-spin text-emerald-400' : 'group-hover:scale-110 transition-transform'}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    </button>
  );
};