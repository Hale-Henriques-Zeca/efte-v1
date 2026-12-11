'use client';

import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Store, ShieldCheck } from 'lucide-react';

export const MerchantWalletConnectGate: React.FC = () => {
  return (
    <div className="max-w-md mx-auto bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
      {/* Borda superior gradiente tricolor ePay */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500" />
      <div className="absolute -top-16 -right-16 w-40 h-40 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
        <Store className="w-8 h-8" />
      </div>

      <div className="flex items-center justify-center gap-1.5 mb-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="w-2 h-2 rounded-full bg-amber-400" />
        <span className="w-2 h-2 rounded-full bg-red-500" />
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 ml-1">
          Acesso Soberano Web3
        </span>
      </div>

      <h2 className="text-xl font-black text-slate-100 mb-2">
        Conectar Carteira de Comerciante
      </h2>
      <p className="text-xs text-slate-400 leading-relaxed mb-6">
        Ao conectar sua carteira, sua conta comercial ePay é autenticada automaticamente para registar o seu <strong className="text-slate-200">Código de Comerciante</strong> (ex: <span className="text-emerald-400 font-mono">Crypto</span>), receber <strong className="text-emerald-400">99.9999% líquido</strong> direto na carteira, acompanhar comissões e resgatar prémios do Prize Pool.
      </p>

      <div className="flex justify-center mb-5">
        <ConnectButton label="Conectar Carteira Agora" />
      </div>

      <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 border-t border-slate-800/80 pt-4">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Autenticação descentralizada sem senhas</span>
      </div>
    </div>
  );
};