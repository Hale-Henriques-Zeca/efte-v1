'use client';

import { useMemo } from 'react';
import { CombinedMapMarker, MapFilterOptions, AgentLocation, ServiceLocation } from '../types';
import { MOCK_AGENTS, MOCK_SERVICES } from '../config';

export function useMapMarkers(filters: MapFilterOptions) {
  const markers = useMemo(() => {
    const list: CombinedMapMarker[] = [];

    // 1. Processar Agentes
    if (filters.category === 'ALL' || filters.category === 'AGENTS' || filters.category === 'NEARBY') {
      MOCK_AGENTS.forEach((agent: AgentLocation) => {
        // Filtro por Pesquisa Textual
        const matchSearch =
          !filters.searchQuery ||
          agent.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
          agent.code.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
          agent.address.city.toLowerCase().includes(filters.searchQuery.toLowerCase());

        // Filtro Online
        const matchOnline = !filters.onlyOnline || agent.status === 'ONLINE';

        // Filtros de Serviços Específicos
        const matchCashIn = !filters.cashInAvailable || agent.services.cashIn;
        const matchCashOut = !filters.cashOutAvailable || agent.services.cashOut;

        // Filtro de Distância
        const matchDistance = agent.distanceKm <= filters.maxDistanceKm;

        if (matchSearch && matchOnline && matchCashIn && matchCashOut && matchDistance) {
          list.push({
            id: agent.id,
            type: 'AGENT',
            title: agent.name,
            coordinates: {
              latitude: agent.address.latitude,
              longitude: agent.address.longitude,
            },
            data: agent,
          });
        }
      });
    }

    // 2. Processar Serviços / ATMs
    if (filters.category === 'ALL' || filters.category === 'SERVICES' || filters.category === 'LOCATIONS' || filters.category === 'NEARBY') {
      MOCK_SERVICES.forEach((service: ServiceLocation) => {
        const matchSearch =
          !filters.searchQuery ||
          service.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
          service.description.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
          service.address.city.toLowerCase().includes(filters.searchQuery.toLowerCase());

        const matchDistance = service.distanceKm <= filters.maxDistanceKm;

        if (matchSearch && matchDistance) {
          list.push({
            id: service.id,
            type: 'SERVICE',
            title: service.title,
            coordinates: {
              latitude: service.address.latitude,
              longitude: service.address.longitude,
            },
            data: service,
          });
        }
      });
    }

    return list;
  }, [filters]);

  return {
    markers,
    totalCount: markers.length,
  };
}