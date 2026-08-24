'use client';

import React, { useState } from 'react';
import { MOCK_AGENTS } from '../config';
import { DistanceFilter, NearbyList, NearbyMap } from './Components';
import { AgentLocation } from '../types';

export default function NearbyPage() {
  const [selectedRadius, setSelectedRadius] = useState<number>(10);
  const [selectedItem, setSelectedItem] = useState<AgentLocation | null>(null);

  const nearbyItems = MOCK_AGENTS.filter(
    (agent) => agent.distanceKm <= selectedRadius
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <span>📡</span> Perto de Mim (Geolocalização)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Localize automaticamente os balcões e pontos ePay mais próximos de si.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
          Encontrados: <span className="text-emerald-400 font-bold">{nearbyItems.length}</span> Pontos
        </div>
      </div>

      <div className="space-y-4">
        <DistanceFilter
          selectedRadius={selectedRadius}
          onRadiusChange={setSelectedRadius}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1 space-y-3">
          <NearbyList
            items={nearbyItems}
            selectedId={selectedItem?.id}
            onSelectItem={(item) => setSelectedItem(item)}
          />
        </div>

        <div className="lg:col-span-2 h-[500px]">
          <NearbyMap
            items={nearbyItems}
            selectedRadius={selectedRadius}
            selectedId={selectedItem?.id}
            onSelectItem={(item) => setSelectedItem(item)}
          />
        </div>
      </div>
    </div>
  );
}