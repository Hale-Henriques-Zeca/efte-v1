'use client';

import React from 'react';

interface ServiceMarkerProps {
  title: string;
  isSelected?: boolean;
  onClick: () => void;
}

export const ServiceMarker: React.FC<ServiceMarkerProps> = ({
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
          ? 'bg-purple-500 border-white text-slate-950 scale-125 z-20'
          : 'bg-slate-900 border-purple-500/50 text-purple-400 hover:scale-110'
      }`}
    >
      🏪
    </button>
  );
};