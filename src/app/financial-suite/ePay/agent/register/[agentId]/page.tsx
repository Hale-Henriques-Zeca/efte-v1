'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { AgentPublicHeader } from './Components/AgentPublicHeader';
import { AgentPublicProfile } from './Components/AgentPublicProfile';

export default function AgentPublicProfilePage() {
  const params = useParams();
  const agentId = (params?.agentId as string) || 'Leader Hale';

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 relative overflow-hidden">
      {/* Glows Sutis de Fundo ePay */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <AgentPublicHeader agentId={agentId} />
        <AgentPublicProfile agentId={agentId} />
      </div>
    </main>
  );
}