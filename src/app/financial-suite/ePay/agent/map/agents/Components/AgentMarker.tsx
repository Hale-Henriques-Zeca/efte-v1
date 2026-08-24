'use client';

import React from 'react';

interface AgentMarkerProps {
  title: string;
  isOnline: boolean;
  isSelected?: boolean;
  onClick: () => void;
}

export const AgentMarker: React.FC<AgentMarkerProps> = ({
  title,
  isOnline,
  isSelected,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-2.5 rounded-full border transition-all shadow-md ${
        isSelected
          ? 'bg-emerald-500 border-white text-slate-950 scale-125 z-20'
          : isOnline
          ? 'bg-slate-900 border-emerald-500 text-emerald-400 hover:scale-110'
          : 'bg-slate-900 border-slate-700 text-slate-500'
      }`}
    >
      👤
    </button>
  );
};