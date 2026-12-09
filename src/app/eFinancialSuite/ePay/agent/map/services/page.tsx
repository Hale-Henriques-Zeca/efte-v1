'use client';

import React, { useState } from 'react';
import { MOCK_LOCATIONS } from '../config';
import {
  ServiceCard,
  ServiceSearch,
  ServiceFilters,
  ServiceDetails,
} from './Components';
import { BaseLocation } from '../types';

export default function ServicesPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedService, setSelectedService] = useState<BaseLocation | null>(null);

  const categories = Array.from(new Set(MOCK_LOCATIONS.map((loc) => loc.category)));

  const filteredServices = MOCK_LOCATIONS.filter((loc) => {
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
            <span>🏪</span> Centros de Serviço e Suporte ePay
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Encontre pontos de atendimento presencial para verificação de conta, suporte técnico e operações especiais.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
          Total: <span className="text-purple-400 font-bold">{filteredServices.length}</span> Serviços
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-3">
            <ServiceSearch value={search} onChange={setSearch} />
            <ServiceFilters
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              categories={categories}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isSelected={selectedService?.id === service.id}
                onSelect={(item) => setSelectedService(item)}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-1 sticky top-6">
          <ServiceDetails
            service={selectedService}
            onClose={() => setSelectedService(null)}
          />
        </div>
      </div>
    </div>
  );
}