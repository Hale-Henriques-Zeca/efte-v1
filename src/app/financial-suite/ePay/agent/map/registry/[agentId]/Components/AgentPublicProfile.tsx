'use client';

import React from 'react';
import { AgentPublicIdentity } from './AgentPublicIdentity';
import { AgentPublicStatus } from './AgentPublicStatus';
import { AgentPublicServices } from './AgentPublicServices';
import { AgentPublicLocation } from './AgentPublicLocation';
import { AgentActions } from './AgentActions';
import { AgentDirectionsButton } from './AgentDirectionsButton';

interface AgentPublicProfileProps {
  agentId: string;
}

export const AgentPublicProfile: React.FC<AgentPublicProfileProps> = ({ agentId }) => {
  const decodedId = decodeURIComponent(agentId);

  // Mock com dados estruturados para renderização ePay
  const mockAgent = {
    agentId: decodedId,
    ownerAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    tradingName: decodedId === 'Leader Hale' ? 'Leader Hale Central' : `Ponto Agente ${decodedId}`,
    category: 'Agência de Pagamentos e Liquidez',
    services: [
      'Depósitos (Cash-In)',
      'Levantamentos (Cash-Out)',
      'Troca de Câmbio Fiat',
      'Suporte & Verificação KYC',
    ],
    address: 'Bairro Central, Avenida Principal',
    city: 'Nhamatanda',
    province: 'Sofala',
    latitude: -19.2667,
    longitude: 34.2167,
    isOpen: true,
    hours: '08:00 - 18:00 (Seg - Sáb)',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <AgentPublicIdentity
          agentId={mockAgent.agentId}
          ownerAddress={mockAgent.ownerAddress}
          tradingName={mockAgent.tradingName}
          category={mockAgent.category}
        />
        <AgentPublicServices services={mockAgent.services} />
        <AgentPublicLocation
          address={mockAgent.address}
          city={mockAgent.city}
          province={mockAgent.province}
          latitude={mockAgent.latitude}
          longitude={mockAgent.longitude}
        />
      </div>

      <div className="lg:col-span-1 space-y-5">
        <AgentPublicStatus isOpen={mockAgent.isOpen} hours={mockAgent.hours} />
        <AgentActions agentId={mockAgent.agentId} />
        <AgentDirectionsButton latitude={mockAgent.latitude} longitude={mockAgent.longitude} />
      </div>
    </div>
  );
};