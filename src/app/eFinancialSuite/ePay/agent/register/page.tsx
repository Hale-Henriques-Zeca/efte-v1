'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { createClient } from '@supabase/supabase-js';
import { AgentDatabaseProfile } from './types/registration.types';
import { WalletConnectGate } from './Components/WalletConnectGate';
import { AgentPortalMenu } from './Components/AgentPortalMenu';
import { AgentGprsPublishForm } from './Components/AgentGprsPublishForm';
import { AgentActiveCard } from './Components/AgentActiveCard';
import {
  ArrowLeft,
  ArrowDownToLine,
  Crown,
  Loader2,
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AgentAccountPage() {
  const { address, isConnected } = useAccount();
  const [agentProfile, setAgentProfile] = useState<AgentDatabaseProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchAgentFromSupabase = async () => {
      if (!address) {
        setAgentProfile(null);
        return;
      }
      setLoadingProfile(true);
      const { data } = await supabase
        .from('epay_agents')
        .select('*')
        .eq('wallet_address', address.toLowerCase())
        .maybeSingle();

      if (data) {
        setAgentProfile(data as AgentDatabaseProfile);
        setIsEditing(false);
      } else {
        setAgentProfile(null);
        setIsEditing(true);
      }
      setLoadingProfile(false);
    };

    fetchAgentFromSupabase();
  }, [address]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Cabeçalho */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-800/80">
          <div>
            <Link
              href="/eFinancialSuite/ePay/agent"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-emerald-400 mb-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Painel ePay</span>
            </Link>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h1 className="text-2xl sm:text-3xl font-black text-slate-100 ml-1">
                Conta & Gestão do Agente
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isConnected && (
              <>
                <Link
                  href="/eFinancialSuite/ePay/agent/AgentDeposit"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black tracking-wide shadow-lg shadow-emerald-950/50 transition-all"
                >
                  <ArrowDownToLine className="w-4 h-4" />
                  <span>Client Deposit • Depositar</span>
                </Link>

                <Link
                  href="/eFinancialSuite/ePay/agent/AgentLeaderOffice"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black tracking-wide transition-all"
                >
                  <Crown className="w-4 h-4" />
                  <span>Escritório Agent Leader</span>
                </Link>
              </>
            )}

            {isConnected && <ConnectButton showBalance={false} />}
          </div>
        </div>

        {!isConnected || !address ? (
          <div className="py-10">
            <WalletConnectGate />
          </div>
        ) : (
          <div className="space-y-6">
            <AgentPortalMenu />

            {loadingProfile ? (
              <div className="p-12 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                <span className="text-xs text-slate-400 font-bold">
                  Sincronizando ID do Agente com Supabase & Blockchain...
                </span>
              </div>
            ) : agentProfile && !isEditing ? (
              <AgentActiveCard
                profile={agentProfile}
                onEdit={() => setIsEditing(true)}
              />
            ) : (
              <AgentGprsPublishForm
                walletAddress={address}
                initialData={agentProfile}
                onSuccess={(saved) => {
                  setAgentProfile(saved);
                  setIsEditing(false);
                }}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}