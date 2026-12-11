'use client';

import React, { useState } from 'react';
import { History, Info } from 'lucide-react';
import { LeaderRewardHistoryRow } from '@/hooks/ePayAgentSystem/useAgentLeaderOffice';

interface LeaderRewardsHistoryProps {
  rows: LeaderRewardHistoryRow[];
}

export const LeaderRewardsHistory: React.FC<LeaderRewardsHistoryProps> = ({
  rows,
}) => {
  const [filterSource, setFilterSource] = useState<
    'ALL' | 'AGENT_COMMISSION' | 'AGENT_SALARY_COMMISSION'
  >('ALL');

  const filtered = rows.filter((r) =>
    filterSource === 'ALL' ? true : r.sourceType === filterSource
  );

  return (
    <div className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <History className="w-4 h-4 text-amber-400" />
          Extrato On-Chain de Comissões ({filtered.length})
        </h3>

        <div className="flex items-center gap-1.5 text-[10px] font-black">
          <button
            type="button"
            onClick={() => setFilterSource('ALL')}
            className={`px-2.5 py-1 rounded-lg cursor-pointer ${
              filterSource === 'ALL'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            Todas
          </button>
          <button
            type="button"
            onClick={() => setFilterSource('AGENT_COMMISSION')}
            className={`px-2.5 py-1 rounded-lg cursor-pointer ${
              filterSource === 'AGENT_COMMISSION'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            Ops (1%)
          </button>
          <button
            type="button"
            onClick={() => setFilterSource('AGENT_SALARY_COMMISSION')}
            className={`px-2.5 py-1 rounded-lg cursor-pointer ${
              filterSource === 'AGENT_SALARY_COMMISSION'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            Saques (30%)
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center space-y-2">
          <Info className="w-7 h-7 text-slate-600 mx-auto" />
          <p className="text-xs font-bold text-slate-400">
            Nenhuma comissão registada para este filtro ainda.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {filtered.map((item, idx) => (
            <div
              key={`${item.timestamp}-${item.symbol}-${idx}`}
              className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <span className="font-black text-emerald-400 font-mono block">
                  +
                  {item.amountFormatted.toFixed(
                    item.tokenKey === 'ECOIN' ? 2 : 5
                  )}{' '}
                  {item.symbol}
                </span>
                <span className="text-[11px] text-slate-300 block truncate">
                  {item.sourceLabel}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(item.timestamp * 1000).toLocaleString()}
                </span>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-black shrink-0">
                L{item.level}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaderRewardsHistory;