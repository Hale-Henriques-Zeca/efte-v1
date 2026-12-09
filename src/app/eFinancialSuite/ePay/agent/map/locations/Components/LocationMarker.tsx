'use client';

import React from 'react';

interface LocationMarkerProps {
  title: string;
  isSelected?: boolean;
  onClick: () => void;
}

export const LocationMarker: React.FC<LocationMarkerProps> = ({
  title,
  isSelected,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-2.5 rounded-full border transition-all shadow-md ${
        isSelected
          ? 'bg-blue-500 border-white text-slate-950 scale-125 z-20'
          : 'bg-slate-900 border-blue-500/50 text-blue-400 hover:scale-110'
      }`}
    >
      📍
    </button>
  );
};