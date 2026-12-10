'use client';

import React from 'react';
import Image from 'next/image';
import { Layers, Percent, Coins } from 'lucide-react';
import { LeaderTokenMetrics } from '@/hooks/ePayAgentSystem/useAgentLeaderOffice';

interface LeaderLevelsBreakdownProps {
  metric: LeaderTokenMetrics;
  priceUsd: number;
  l1Count: number;
  l2Count: number;
  l3Count: number;
}

export const LeaderLevelsBreakdown: React.FC<LeaderLevelsBreakdownProps> = ({
  metric,
  priceUsd,
  l1Count,
  l2Count,
  l3Count,
}) => {
  const sym = metric.config.symbol;
  const decimals = metric.config.key === 'ECOIN' ? 2 : 4;

  return (
    <div className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Image
            src={metric.config.icon}
            alt={sym}
            width={36}
            height={36}
            className="rounded-2xl"
          />
          <div>
            <h2 className="text-base sm:text-lg font-black text-white">
              Detalhamento On-Chain • {metric.config.name}
            </h2>
            <span className="text-xs text-slate-400">
              Total histórico ganho:{' '}
              <strong className="text-emerald-400 font-mono">
                {metric.totalEarnedFormatted.toFixed(decimals)} {sym}
              </strong>{' '}
              (≈ ${(metric.totalEarnedFormatted * priceUsd).toFixed(2)})
            </span>
          </div>
        </div>
      </div>

      {/* ORIGEM DOS GANHOS (OS 2 COLETORES) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#040b14] border border-emerald-500/25 space-y-1">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-black uppercase tracking-wider">
              EPayAgentFeeCollector (1% Ops)
            </span>
            <Percent className="w-4 h-4" />
          </div>
          <div className="text-lg font-black font-mono text-white">
            {metric.agentOpsCommissionFormatted.toFixed(decimals)} {sym}
          </div>
          <p className="text-[10px] text-slate-400">
            Source <code className="text-emerald-300">AGENT_COMMISSION</code> •
            0.50% L1 / 0.30% L2 / 0.20% L3 nas operações Cash-In & Cash-Out.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#040b14] border border-amber-500/25 space-y-1">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[10px] font-black uppercase tracking-wider">
              EPayCommissionCollector (30% Taxa)
            </span>
            <Coins className="w-4 h-4" />
          </div>
          <div className="text-lg font-black font-mono text-white">
            {metric.agentSalaryCommissionFormatted.toFixed(decimals)} {sym}
          </div>
          <p className="text-[10px] text-slate-400">
            Source{' '}
            <code className="text-amber-300">AGENT_SALARY_COMMISSION</code> • 15%
            L1 / 10% L2 / 5% L3 da taxa nos saques salariais e de comissões.
          </p>
        </div>
      </div>

      {/* DISTRIBUIÇÃO POR NÍVEL (L1, L2, L3) */}
      <div className="space-y-2.5">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          Acumulado por Nível de Liderança ({sym})
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-400">
              <span>Nível 1 (Diretos)</span>
              <span>{l1Count} membros</span>
            </div>
            <div className="text-base font-black font-mono text-white mt-1">
              {metric.l1EarnedFormatted.toFixed(decimals)} {sym}
            </div>
            <span className="text-[10px] text-slate-500">
              0.50% Ops + 15% Taxa Saque
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-400">
              <span>Nível 2 (Indiretos)</span>
              <span>{l2Count} membros</span>
            </div>
            <div className="text-base font-black font-mono text-white mt-1">
              {metric.l2EarnedFormatted.toFixed(decimals)} {sym}
            </div>
            <span className="text-[10px] text-slate-500">
              0.30% Ops + 10% Taxa Saque
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
            <div className="flex items-center justify-between text-[11px] font-bold text-cyan-400">
              <span>Nível 3 (Rede)</span>
              <span>{l3Count} membros</span>
            </div>
            <div className="text-base font-black font-mono text-white mt-1">
              {metric.l3EarnedFormatted.toFixed(decimals)} {sym}
            </div>
            <span className="text-[10px] text-slate-500">
              0.20% Ops + 5% Taxa Saque
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaderLevelsBreakdown;