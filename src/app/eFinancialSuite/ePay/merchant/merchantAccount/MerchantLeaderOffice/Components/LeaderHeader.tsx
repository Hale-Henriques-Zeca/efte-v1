'use client';

import React from 'react';
import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { ArrowLeft, Crown, RefreshCw } from 'lucide-react';

interface LeaderHeaderProps {
  isLoading: boolean;
  onRefresh: () => void;
}

export const LeaderHeader: React.FC<LeaderHeaderProps> = ({
  isLoading,
  onRefresh,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#07111e]/90 border border-slate-800/90 p-5 sm:p-6 rounded-3xl backdrop-blur-xl">
      <div className="space-y-1">
        <Link
          href="/eFinancialSuite/ePay/agent"
          className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 transition mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Painel ePay</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/15 border border-amber-500/40 text-amber-300">
            UnifiedReferralV2 • 3 Níveis On-Chain
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Crown className="w-6 h-6 text-amber-400 shrink-0" />
          <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400">
            ESCRITÓRIO DO AGENT LEADER
          </h1>
        </div>

        <p className="text-xs text-slate-400 max-w-2xl">
          Comissões de liderança em 4 moedas (USDT, E-USD, eCoin e BNB) vindas
          do <strong className="text-slate-200">EPayAgentFeeCollector</strong>{' '}
          (1% nas operações L1/L2/L3) e do{' '}
          <strong className="text-slate-200">EPayCommissionCollector</strong>{' '}
          (30% da taxa nos saques salariais).
        </p>
      </div>

      <div className="flex items-center gap-2.5 self-start md:self-center">
        <button
          type="button"
          onClick={onRefresh}
          className="p-2.5 rounded-xl bg-[#040b14] border border-slate-800 text-slate-300 hover:text-amber-400 transition cursor-pointer"
          title="Sincronizar dados on-chain"
        >
          <RefreshCw
            className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
          />
        </button>
        <ConnectButton showBalance={false} />
      </div>
    </div>
  );
};

export default LeaderHeader;