'use client';

import React, { useState } from 'react';
import { MOCK_AGENTS } from '../config';
import { AgentCard, AgentSearch, AgentFilters, AgentDetails } from './Components';
import { AgentLocation } from '../types';

export default function AgentsPage() {
  const [search, setSearch] = useState('');
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [onlyCashIn, setOnlyCashIn] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<AgentLocation | null>(null);

  const filteredAgents = MOCK_AGENTS.filter((agent) => {
    const matchSearch =
      agent.name.toLowerCase().includes(search.toLowerCase()) ||
      agent.code.toLowerCase().includes(search.toLowerCase()) ||
      agent.address.city.toLowerCase().includes(search.toLowerCase());
    const matchOnline = !onlyOnline || agent.status === 'ONLINE';
    const matchCashIn = !onlyCashIn || agent.services.cashIn;
    return matchSearch && matchOnline && matchCashIn;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <span>👤</span> Balcões e Agentes Autorizados ePay
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Rede para depósitos, levantamentos e liquidez presencial.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
          Total: <span className="text-emerald-400 font-bold">{filteredAgents.length}</span> Agentes
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-3">
            <AgentSearch value={search} onChange={setSearch} />
            <AgentFilters
              onlyOnline={onlyOnline}
              onToggleOnline={() => setOnlyOnline(!onlyOnline)}
              onlyCashIn={onlyCashIn}
              onToggleCashIn={() => setOnlyCashIn(!onlyCashIn)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                isSelected={selectedAgent?.id === agent.id}
                onSelect={(item) => setSelectedAgent(item)}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-1 sticky top-6">
          <AgentDetails agent={selectedAgent} onClose={() => setSelectedAgent(null)} />
        </div>
      </div>
    </div>
  );
}