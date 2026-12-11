'use client';

import React from 'react';
import { Users, Info } from 'lucide-react';
import { LeaderMemberRow } from '@/hooks/ePayAgentSystem/useAgentLeaderOffice';

interface LeaderNetworkListProps {
  members: LeaderMemberRow[];
  l1Count: number;
  l2Count: number;
  l3Count: number;
}

export const LeaderNetworkList: React.FC<LeaderNetworkListProps> = ({
  members,
  l1Count,
  l2Count,
  l3Count,
}) => {
  return (
    <div className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-400" />
          Agentes & Membros Recrutados (L1: {l1Count} • L2: {l2Count} • L3:{' '}
          {l3Count})
        </h3>
      </div>

      {members.length === 0 ? (
        <div className="py-10 text-center space-y-2">
          <Info className="w-7 h-7 text-slate-600 mx-auto" />
          <p className="text-xs font-bold text-slate-400">
            Nenhum agente vinculado à sua carteira ainda.
          </p>
          <p className="text-[11px] text-slate-500">
            Partilhe o seu código ou link de referência para formar a sua
            equipa em 3 níveis.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
          {members.map((m, idx) => (
            <div
              key={`${m.invitee}-${idx}`}
              className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800 flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-mono font-bold text-white block">
                  {m.invitee.slice(0, 8)}...{m.invitee.slice(-6)}
                </span>
                <span className="text-[10px] text-slate-500">
                  {new Date(m.timestamp * 1000).toLocaleDateString()}
                </span>
              </div>

              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                  m.level === 1
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : m.level === 2
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                }`}
              >
                Nível {m.level}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaderNetworkList;