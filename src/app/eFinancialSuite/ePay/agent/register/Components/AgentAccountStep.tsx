'use client';

import React from 'react';
import { RegistrationStepProps } from '../types/registration.types';

export const AgentAccountStep: React.FC<RegistrationStepProps> = ({
  data,
  onUpdate,
  onNext,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.account.fullName && data.account.email && data.account.phone) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
          <span>👤</span> Dados do Agente
        </h2>
        <p className="text-xs text-slate-400">Insira suas informações pessoais primárias.</p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Nome Completo</label>
          <input
            type="text"
            required
            placeholder="Ex: Manuel António"
            value={data.account.fullName}
            onChange={(e) =>
              onUpdate({
                account: { ...data.account, fullName: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">E-mail Profissional</label>
          <input
            type="email"
            required
            placeholder="agente@epay.com"
            value={data.account.email}
            onChange={(e) =>
              onUpdate({
                account: { ...data.account, email: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Contacto Telefónico</label>
          <input
            type="tel"
            required
            placeholder="+258 84 000 0000"
            value={data.account.phone}
            onChange={(e) =>
              onUpdate({
                account: { ...data.account, phone: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full mt-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.99]"
      >
        Continuar para Localização ➔
      </button>
    </form>
  );
};