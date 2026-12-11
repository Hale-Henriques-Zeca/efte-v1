'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowDownToLine } from 'lucide-react';
import {
  LEADER_TOKENS,
  LeaderTokenKey,
  LeaderTokenMetrics,
} from '@/hooks/ePayAgentSystem/useAgentLeaderOffice';

interface LeaderTokenCardsProps {
  metricsByToken: Record<LeaderTokenKey, LeaderTokenMetrics>;
  pricesUsd: Record<LeaderTokenKey, number>;
  selectedToken: LeaderTokenKey;
  onSelectToken: (token: LeaderTokenKey) => void;
  claimingToken: LeaderTokenKey | null;
  onClaim: (token: LeaderTokenKey) => void;
  isConnected: boolean;
}

export const LeaderTokenCards: React.FC<LeaderTokenCardsProps> = ({
  metricsByToken,
  pricesUsd,
  selectedToken,
  onSelectToken,
  claimingToken,
  onClaim,
  isConnected,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {LEADER_TOKENS.map((token) => {
        const m = metricsByToken[token.key];
        const isSelected = selectedToken === token.key;
        const pendingUsd = (m?.pendingFormatted ?? 0) * pricesUsd[token.key];
        const hasPending = (m?.pendingRaw ?? 0n) > 0n;

        return (
          <div
            key={token.key}
            onClick={() => onSelectToken(token.key)}
            className={`p-4 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
              isSelected
                ? 'bg-[#0b192c] border-amber-400 shadow-lg shadow-amber-950/30'
                : 'bg-[#07111e]/90 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={token.icon}
                    alt={token.symbol}
                    width={28}
                    height={28}
                    className="rounded-full"
                  />
                  <div>
                    <span className="block text-xs font-black text-white">
                      {token.symbol}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Score: ${(m?.volumeScoreFormatted ?? 0).toFixed(1)}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                )}
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block">
                  Pendente para Saque
                </span>
                <span className="text-lg font-black font-mono text-white block truncate">
                  {(m?.pendingFormatted ?? 0).toFixed(
                    token.key === 'ECOIN' ? 2 : 4
                  )}
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  ≈ ${pendingUsd.toFixed(2)} USD
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!isConnected || !hasPending || claimingToken === token.key}
              onClick={(e) => {
                e.stopPropagation();
                onClaim(token.key);
              }}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:brightness-110 disabled:opacity-35 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>
                {claimingToken === token.key
                  ? 'Sacando...'
                  : `Sacar ${token.symbol}`}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default LeaderTokenCards;