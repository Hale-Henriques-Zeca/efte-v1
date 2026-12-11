'use client';

import React from 'react';
import { MerchantDatabaseProfile } from '../types/merchant.types';

interface MerchantRegistrationSuccessProps {
  profile: MerchantDatabaseProfile;
  onContinue: () => void;
}

export const MerchantRegistrationSuccess: React.FC<MerchantRegistrationSuccessProps> = ({
  profile,
  onContinue,
}) => {
  return (
    <div className="bg-slate-900/90 border border-emerald-500/40 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
      <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-4xl shadow-xl shadow-emerald-500/20 animate-bounce">
        ✨
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
          Conta Comercial Ativada
        </span>
        <h2 className="text-2xl font-black text-slate-100">
          Bem-vindo ao ePay Merchant!
        </h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Parabéns, <span className="text-slate-200 font-bold">{profile.owner_name}</span>. O seu estabelecimento{' '}
          <span className="text-emerald-400 font-bold">{profile.trading_name}</span> já está ativo com o código{' '}
          <span className="font-mono text-amber-300 font-bold">{profile.merchant_code}</span>.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 text-left space-y-2 max-w-md mx-auto">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
          <span>🚀</span>
          <span>Pronto para Receber Pagamentos:</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Qualquer cliente pode agora pesquisar por <strong className="text-emerald-400">{profile.merchant_code}</strong> em <strong>Pagar ao Comerciante</strong> e enviar USDT, eDollar, eCoin ou BNB direto para a sua carteira.
        </p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="w-full max-w-md mx-auto py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-emerald-500/20"
      >
        Aceder ao Meu Painel Comercial ➔
      </button>
    </div>
  );
};