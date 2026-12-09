'use client';

import React from 'react';
import Link from 'next/link';
import { AgentRegistrationData } from '../types/registration.types';

interface RegistrationSuccessProps {
  data: AgentRegistrationData;
}

export const RegistrationSuccess: React.FC<RegistrationSuccessProps> = ({ data }) => {
  return (
    <div className="text-center space-y-6 py-4">
      {/* Ícone Animado de Sucesso */}
      <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-4xl shadow-xl shadow-emerald-500/20 animate-bounce">
        ✨
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
          Conta de Agente Criada
        </span>
        <h2 className="text-2xl font-black text-slate-100">Bem-vindo à ePay Network!</h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Parabéns, <span className="text-slate-200 font-bold">{data.account.fullName}</span>. Sua conta de agente foi iniciada com sucesso.
        </p>
      </div>

      {/* Próximo Passo Orientado */}
      <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 text-left space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
          <span>🚀</span>
          <span>Próxima Etapa Requerida:</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Para que o seu ponto apareça no mapa público e possa receber transações, configure agora o seu <span className="text-emerald-400 font-semibold">Perfil Profissional (Workplace Profile)</span>.
        </p>
      </div>

      <Link
        href="/financial-suite/ePay/agent/map/registry/Agent-Workplace-Profile"
        className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.99]"
      >
        Configurar Perfil do Estabelecimento ➔
      </Link>
    </div>
  );
};