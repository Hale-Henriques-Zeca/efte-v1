'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { createClient } from '@supabase/supabase-js';
import { MerchantDatabaseProfile } from './types/merchant.types';
import { MerchantWalletConnectGate } from './Components/MerchantWalletConnectGate';
import { MerchantPortalMenu } from './Components/MerchantPortalMenu';
import { MerchantRegisterForm } from './Components/MerchantRegisterForm';
import { MerchantActiveCard } from './Components/MerchantActiveCard';
import { MerchantRegistrationSuccess } from './Components/MerchantRegistrationSuccess';
import { ArrowLeft, Loader2 } from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function MerchantAccountPage() {
  const { address, isConnected } = useAccount();
  const [merchantProfile, setMerchantProfile] = useState<MerchantDatabaseProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [justCreated, setJustCreated] = useState(false);

  useEffect(() => {
    const fetchMerchantFromSupabase = async () => {
      if (!address) {
        setMerchantProfile(null);
        setJustCreated(false);
        return;
      }
      setLoadingProfile(true);
      const { data } = await supabase
        .from('epay_merchants')
        .select('*')
        .eq('wallet_address', address.toLowerCase())
        .maybeSingle();

      if (data) {
        setMerchantProfile(data as MerchantDatabaseProfile);
        setIsEditing(false);
      } else {
        setMerchantProfile(null);
        setIsEditing(true);
      }
      setLoadingProfile(false);
    };

    fetchMerchantFromSupabase();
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
              href="/eFinancialSuite/ePay/merchant"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-emerald-400 mb-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Painel ePay Merchant</span>
            </Link>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h1 className="text-2xl sm:text-3xl font-black text-slate-100 ml-1">
                Conta & Gestão do Comerciante
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isConnected && <ConnectButton showBalance={false} />}
          </div>
        </div>

        {!isConnected || !address ? (
          <div className="py-10">
            <MerchantWalletConnectGate />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Menu Portal que orquestra Merchant Office, Leader Office, Comissões, Prize Pool, etc. */}
            <MerchantPortalMenu />

            {loadingProfile ? (
              <div className="p-12 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                <span className="text-xs text-slate-400 font-bold">
                  Sincronizando Código do Comerciante com Supabase & Blockchain...
                </span>
              </div>
            ) : justCreated && merchantProfile ? (
              <MerchantRegistrationSuccess
                profile={merchantProfile}
                onContinue={() => setJustCreated(false)}
              />
            ) : merchantProfile && !isEditing ? (
              <MerchantActiveCard
                profile={merchantProfile}
                onEdit={() => setIsEditing(true)}
              />
            ) : (
              <MerchantRegisterForm
                walletAddress={address}
                initialData={merchantProfile}
                onSuccess={(saved, isNew) => {
                  setMerchantProfile(saved);
                  setIsEditing(false);
                  if (isNew) setJustCreated(true);
                }}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}