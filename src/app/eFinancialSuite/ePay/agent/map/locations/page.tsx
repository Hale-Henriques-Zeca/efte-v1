'use client';

import React, { useState } from 'react';
import { MOCK_LOCATIONS } from '../config';
import {
  LocationCard,
  LocationSearch,
  LocationFilters,
  LocationDetails,
} from './Components';
import { BaseLocation } from '../types';

export default function LocationsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState<BaseLocation | null>(null);

  const categories = Array.from(new Set(MOCK_LOCATIONS.map((loc) => loc.category)));

  const filteredLocations = MOCK_LOCATIONS.filter((loc) => {
    const matchSearch =
      loc.name.toLowerCase().includes(search.toLowerCase()) ||
      loc.address.city.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'ALL' || loc.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <span>📍</span> Localizações Físicas e PONTOS ePay
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Explore balcões, escritórios e parceiros oficiais em todo o mapa.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
          Total: <span className="text-blue-400 font-bold">{filteredLocations.length}</span> Locais
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-3">
            <LocationSearch value={search} onChange={setSearch} />
            <LocationFilters
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              categories={categories}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredLocations.map((loc) => (
              <LocationCard
                key={loc.id}
                location={loc}
                isSelected={selectedLocation?.id === loc.id}
                onSelect={(item) => setSelectedLocation(item)}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-1 sticky top-6">
          <LocationDetails
            location={selectedLocation}
            onClose={() => setSelectedLocation(null)}
          />
        </div>
      </div>
    </div>
  );
}