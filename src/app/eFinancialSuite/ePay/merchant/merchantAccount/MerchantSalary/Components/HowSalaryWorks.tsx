'use client';

import React from 'react';
import { TrendingUp, Clock, Wallet } from 'lucide-react';

export const HowSalaryWorks: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      <div className="bg-[#07111e]/85 border border-slate-800/90 rounded-2xl p-4 flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
          <TrendingUp className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-black text-white">
            1. Opere Depósitos & Saques
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            Cada operação aprovada grava automaticamente o seu{' '}
            <strong className="text-emerald-300">Score</strong> na moeda
            movimentada.
          </p>
        </div>
      </div>

      <div className="bg-[#07111e]/85 border border-slate-800/90 rounded-2xl p-4 flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 shrink-0">
          <Clock className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-black text-white">
            2. Acúmulo Instantâneo + 24h Stream
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            O pool distribui prêmios instantâneos e liberta o{' '}
            <strong className="text-purple-300">rewardBuffer</strong> a cada
            hora proporcional ao seu score.
          </p>
        </div>
      </div>

      <div className="bg-[#07111e]/85 border border-slate-800/90 rounded-2xl p-4 flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
          <Wallet className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-black text-white">
            3. Saque Exclusivo pela Sua Carteira
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            Só o endereço titular (
            <code className="text-amber-300">msg.sender</code>) pode sacar. O
            recibo <code className="text-amber-300">SALARY_CLAIM</code> fica
            auditável.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HowSalaryWorks;