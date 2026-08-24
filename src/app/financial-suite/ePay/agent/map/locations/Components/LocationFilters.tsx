'use client';

import React from 'react';

interface LocationFiltersProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  categories: string[];
}

export const LocationFilters: React.FC<LocationFiltersProps> = ({
  selectedCategory,
  onSelectCategory,
  categories,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <button
        onClick={() => onSelectCategory('ALL')}
        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
          selectedCategory === 'ALL'
            ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
        }`}
      >
        Todas
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelectCategory(cat)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategory === cat
              ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};