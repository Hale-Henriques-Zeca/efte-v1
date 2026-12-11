'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Award, Coins, Zap } from 'lucide-react';
import {
  PrizeTokenKey,
  TokenPoolMetrics,
} from '@/hooks/ePayAgentSystem/useEpayAgentPrizePool';
import SalaryClaimHistory from './SalaryClaimHistory';

interface ActiveVaultPanelProps {
  selectedToken: PrizeTokenKey;
  activeMetric: TokenPoolMetrics;
  activePriceUsd: number;
  isConnected: boolean;
  claimingToken: PrizeTokenKey | null;
  pingingToken: PrizeTokenKey | null;
  onClaim: (token: PrizeTokenKey) => void;
  onPing: (token: PrizeTokenKey) => void;
  onOpenRegistry: () => void;
}

export const ActiveVaultPanel: React.FC<ActiveVaultPanelProps> = ({
  selectedToken,
  activeMetric,
  activePriceUsd,
  isConnected,
  claimingToken,
  pingingToken,
  onClaim,
  onPing,
  onOpenRegistry,
}) => {
  return (
    <motion.div
      key={selectedToken}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* COLUNA ESQUERDA: SCORE, PROJEÇÕES & SAQUE */}
      <div className="lg:col-span-7 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Image
              src={activeMetric.config.icon}
              alt={activeMetric.config.symbol}
              width={38}
              height={38}
              className="rounded-2xl"
            />
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                Cofre Salarial • {activeMetric.config.name}
              </h2>
              <span className="text-xs text-slate-400">
                Liquidez total no Pool:{' '}
                <strong className="text-slate-200 font-mono">
                  {activeMetric.poolLiquidityFormatted.toFixed(4)}{' '}
                  {activeMetric.config.symbol}
                </strong>
              </span>
            </div>
          </div>

          {activeMetric.canPingStream && (
            <button
              type="button"
              disabled={pingingToken === selectedToken}
              onClick={() => onPing(selectedToken)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black transition cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {pingingToken === selectedToken
                  ? 'Libertando...'
                  : 'Libertar Stream 1h'}
              </span>
            </button>
          )}
        </div>

        {/* MÉTRICAS DE SCORE */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              Meu Score
            </span>
            <span className="text-sm sm:text-base font-black font-mono text-white mt-1 block">
              {activeMetric.userScoreFormatted.toLocaleString('en-US', {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400">
              Fatia do Pool
            </span>
            <span className="text-sm sm:text-base font-black font-mono text-purple-300 mt-1 block">
              {activeMetric.sharePercent.toFixed(2)}%
            </span>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-[#040b14] border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400">
              Buffer 24h Stream
            </span>
            <span className="text-sm sm:text-base font-black font-mono text-emerald-400 mt-1 block">
              {activeMetric.rewardBufferFormatted.toFixed(4)}{' '}
              {activeMetric.config.symbol}
            </span>
          </div>
        </div>

        {/* PROJEÇÕES DE RENDIMENTO */}
        <div className="bg-[#040b14] border border-slate-800 rounded-2xl p-4 space-y-3">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Projeção de Rendimento Contínuo ({activeMetric.config.symbol})
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">Por Hora</span>
              <span className="font-mono font-bold text-white">
                {activeMetric.perHourFormatted.toFixed(5)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">24 Horas</span>
              <span className="font-mono font-bold text-emerald-400">
                {activeMetric.perDayFormatted.toFixed(4)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">7 Dias</span>
              <span className="font-mono font-bold text-cyan-300">
                {activeMetric.next7dFormatted.toFixed(4)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">30 Dias</span>
              <span className="font-mono font-bold text-purple-300">
                {activeMetric.next30dFormatted.toFixed(4)}
              </span>
            </div>
          </div>
        </div>

        {/* RESUMO DO SAQUE */}
        <div className="bg-[#040b14] border border-purple-500/25 rounded-2xl p-4 space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Prémio Bruto Acumulado:</span>
            <span className="font-mono font-bold text-white">
              {activeMetric.pendingFormatted.toFixed(6)}{' '}
              {activeMetric.config.symbol}
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Taxa EPayCommissionCollector (10%):</span>
            <span className="font-mono">
              -{(activeMetric.pendingFormatted * 0.1).toFixed(6)}{' '}
              {activeMetric.config.symbol}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-black text-emerald-400">
            <span>Você Recebe na Carteira (90%):</span>
            <span className="font-mono">
              {activeMetric.netAfterFeeFormatted.toFixed(6)}{' '}
              {activeMetric.config.symbol} (≈ $
              {(activeMetric.netAfterFeeFormatted * activePriceUsd).toFixed(2)})
            </span>
          </div>
        </div>

        {/* BOTÃO DE SAQUE */}
        <button
          type="button"
          disabled={
            !isConnected ||
            activeMetric.pendingRaw === 0n ||
            claimingToken === selectedToken
          }
          onClick={() => onClaim(selectedToken)}
          className="w-full h-13 rounded-2xl bg-gradient-to-r from-purple-600 via-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-40 text-white font-black text-sm flex items-center justify-center gap-2 shadow-xl transition cursor-pointer disabled:cursor-not-allowed"
        >
          <Coins className="w-4 h-4" />
          <span>
            {claimingToken === selectedToken
              ? 'Processando Saque na BSC...'
              : `Sacar ${activeMetric.netAfterFeeFormatted.toFixed(4)} ${
                  activeMetric.config.symbol
                } Líquidos`}
          </span>
        </button>
      </div>

      {/* COLUNA DIREITA: HISTÓRICO DO POOL */}
      <div className="lg:col-span-5">
        <SalaryClaimHistory
          metric={activeMetric}
          onOpenRegistry={onOpenRegistry}
        />
      </div>
    </motion.div>
  );
};

export default ActiveVaultPanel;