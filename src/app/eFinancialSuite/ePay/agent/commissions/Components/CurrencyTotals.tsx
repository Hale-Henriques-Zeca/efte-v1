'use client';

import React from 'react';
import {
  COMMISSION_TOKENS,
  CommissionTokenKey,
  TokenCommissionStats,
} from '@/hooks/ePayAgentSystem/useEpayCommissionRegister';

interface Props {
  statsByToken?: Record<CommissionTokenKey, TokenCommissionStats>;
  claimingToken?: CommissionTokenKey | null;
  onClaim?: (token: CommissionTokenKey) => void;
  isConnected?: boolean;
}

const colorMap: Record<CommissionTokenKey, string> = {
  USDT: 'text-cyan-400',
  EUSD: 'text-emerald-400',
  ECOIN: 'text-amber-400',
  BNB: 'text-rose-400',
};

export const CurrencyTotals: React.FC<Props> = ({
  statsByToken,
  claimingToken,
  onClaim,
  isConnected = false,
}) => {
  return (
    <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Comissões Disponíveis nas 4 Moedas (5% por Operação)
        </h3>
        <span className="text-[10px] text-emerald-400 font-mono">On-Chain Live</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {COMMISSION_TOKENS.map((token) => {
          const st = statsByToken?.[token.key];
          const pending = st?.pending ?? 0;
          const earned = st?.earned ?? 0;
          const canClaim = isConnected && (st?.pendingRaw ?? 0n) > 0n;

          return (
            <div
              key={token.key}
              className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">
                    Saldo {token.symbol}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    ≈ ${(st?.pendingUsd ?? 0).toFixed(2)}
                  </span>
                </div>
                <span
                  className={`text-lg font-extrabold font-mono mt-1 block truncate ${colorMap[token.key]}`}
                >
                  {pending.toFixed(token.key === 'ECOIN' ? 2 : 4)} {token.symbol}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  Ganho total: {earned.toFixed(token.key === 'ECOIN' ? 2 : 4)}
                </span>
              </div>

              <button
                type="button"
                disabled={!canClaim || claimingToken === token.key}
                onClick={() => onClaim?.(token.key)}
                className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 border border-emerald-500/40 text-emerald-300 text-[11px] font-black transition cursor-pointer disabled:cursor-not-allowed"
              >
                {claimingToken === token.key
                  ? 'Sacando...'
                  : `Sacar ${token.symbol}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CurrencyTotals;