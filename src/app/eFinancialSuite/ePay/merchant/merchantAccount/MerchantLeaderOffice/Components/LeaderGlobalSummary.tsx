'use client';

import React from 'react';
import { Award, Crown, Users } from 'lucide-react';
import CurrencyDropdown from '@/components/CurrencyDropdown';

interface LeaderGlobalSummaryProps {
  pendingTotalUsd: number;
  pendingTotalLocal: number;
  totalEarnedUsd: number;
  totalVolumeScoreUsd: number;
  l1Count: number;
  totalMembers: number;
  localCurrency: string;
  onChangeCurrency: (code: string) => void;
}

export const LeaderGlobalSummary: React.FC<LeaderGlobalSummaryProps> = ({
  pendingTotalUsd,
  pendingTotalLocal,
  totalEarnedUsd,
  totalVolumeScoreUsd,
  l1Count,
  totalMembers,
  localCurrency,
  onChangeCurrency,
}) => {
  return (
    <div className="bg-gradient-to-br from-[#161209] via-[#07111e] to-[#081915] border border-amber-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" />
            Disponível para Saque (4 Moedas • UnifiedReferralV2)
          </span>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black text-white font-mono">
              ${pendingTotalUsd.toFixed(4)}
            </span>
            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono">
              ≈{' '}
              {pendingTotalLocal.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              {localCurrency}
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            Histórico acumulado total: ${totalEarnedUsd.toFixed(4)} USD •
            Volume Score da equipa: ${totalVolumeScoreUsd.toFixed(2)} USD
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3">
          <CurrencyDropdown
            value={localCurrency}
            onChange={onChangeCurrency}
          />

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <div className="bg-[#040b14]/90 border border-slate-800 rounded-2xl px-3.5 py-2.5">
              <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Users className="w-3 h-3 text-amber-400" />
                Diretos (L1)
              </span>
              <span className="text-base font-black text-white font-mono">
                {l1Count}
              </span>
              <span className="text-[10px] text-slate-500 block">
                Rede L1–L3: {totalMembers}
              </span>
            </div>

            <div className="bg-[#040b14]/90 border border-slate-800 rounded-2xl px-3.5 py-2.5">
              <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Award className="w-3 h-3 text-cyan-400" />
                Prize Score
              </span>
              <span className="text-base font-black text-cyan-300 font-mono">
                ${totalVolumeScoreUsd.toFixed(0)}
              </span>
              <span className="text-[10px] text-slate-500 block">
                Pool Multi-Moeda
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaderGlobalSummary;