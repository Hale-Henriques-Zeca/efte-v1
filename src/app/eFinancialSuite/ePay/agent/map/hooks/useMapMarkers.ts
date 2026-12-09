'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { CombinedMapMarker, MapFilterOptions, AgentLocation, ServiceLocation } from '../types';
import { MOCK_SERVICES } from '../config';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export function useMapMarkers(filters: MapFilterOptions) {
  const [dbAgents, setDbAgents] = useState<AgentLocation[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);

  useEffect(() => {
    const loadAgentsFromSupabase = async () => {
      setLoadingAgents(true);
      const { data, error } = await supabase
        .from('epay_agents')
        .select('*')
        .eq('is_active', true);

      if (!error && data) {
        const mapped: AgentLocation[] = data.map((row: any) => {
          const servicesArr: string[] = Array.isArray(row.services)
            ? row.services
            : ['CASH_IN', 'CASH_OUT'];

          return {
            id: row.id || row.agent_id,
            name: row.trading_name || row.agent_id,
            code: row.agent_id, // ID público usado em ?agentId= (ex: Crypto, Leader Hale)
            status: row.is_active ? 'ONLINE' : 'OFFLINE',
            rating: 5.0,
            reviewCount: 1,
            distanceKm: 0,
            address: {
              street: row.address || 'Centro Operacional ePay',
              city: row.city || 'Nhamatanda',
              province: row.province || 'Sofala',
              latitude: Number(row.latitude),
              longitude: Number(row.longitude),
            },
            services: {
              cashIn: servicesArr.includes('CASH_IN'),
              cashOut: servicesArr.includes('CASH_OUT'),
              billPayment: true,
              currencyExchange: true,
            },
            workingHours: {
              open: '07:30',
              close: '19:00',
              isOpenNow: true,
            },
            contactPhone: row.phone || '',
            floatBalanceUSD: 1000,
            isVerified: Boolean(row.is_verified),
          };
        });
        setDbAgents(mapped);
      }
      setLoadingAgents(false);
    };

    loadAgentsFromSupabase();
  }, []);

  const markers = useMemo(() => {
    const list: CombinedMapMarker[] = [];

    // 1. Processar Agentes Reais do Supabase
    if (filters.category === 'ALL' || filters.category === 'AGENTS' || filters.category === 'NEARBY') {
      dbAgents.forEach((agent: AgentLocation) => {
        const q = filters.searchQuery.toLowerCase();
        const matchSearch =
          !q ||
          agent.name.toLowerCase().includes(q) ||
          agent.code.toLowerCase().includes(q) ||
          agent.address.city.toLowerCase().includes(q) ||
          agent.address.street.toLowerCase().includes(q);

        const matchOnline = !filters.onlyOnline || agent.status === 'ONLINE';
        const matchCashIn = !filters.cashInAvailable || agent.services.cashIn;
        const matchCashOut = !filters.cashOutAvailable || agent.services.cashOut;

        if (matchSearch && matchOnline && matchCashIn && matchCashOut) {
          list.push({
            id: agent.id,
            type: 'AGENT',
            title: `${agent.name} (${agent.code})`,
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
    if (
      filters.category === 'ALL' ||
      filters.category === 'SERVICES' ||
      filters.category === 'LOCATIONS' ||
      filters.category === 'NEARBY'
    ) {
      MOCK_SERVICES.forEach((service: ServiceLocation) => {
        const q = filters.searchQuery.toLowerCase();
        const matchSearch =
          !q ||
          service.title.toLowerCase().includes(q) ||
          service.description.toLowerCase().includes(q) ||
          service.address.city.toLowerCase().includes(q);

        if (matchSearch) {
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
  }, [filters, dbAgents]);

  return {
    markers,
    totalCount: markers.length,
    loadingAgents,
  };
}