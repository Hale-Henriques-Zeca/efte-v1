'use client';

import React from 'react';
import { RegistrationStepProps } from '../types/registration.types';
import { REGISTRATION_CONFIG } from '../config/registration.config';

export const AgentContactStep: React.FC<RegistrationStepProps> = ({
  data,
  onUpdate,
  onNext,
  onBack,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.contact.country && data.contact.province && data.contact.city) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
          <span>📍</span> Residência / Base de Operação
        </h2>
        <p className="text-xs text-slate-400">Indique onde você reside ou atuará como agente.</p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">País</label>
          <select
            value={data.contact.country}
            onChange={(e) =>
              onUpdate({
                contact: { ...data.contact, country: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
          >
            {REGISTRATION_CONFIG.countries.map((c) => (
              <option key={c.code} value={c.code} className="bg-slate-900 text-slate-100">
                {c.name} ({c.dialCode})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Província / Estado</label>
            <input
              type="text"
              required
              placeholder="Ex: Sofala"
              value={data.contact.province}
              onChange={(e) =>
                onUpdate({
                  contact: { ...data.contact, province: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Cidade / Distrito</label>
            <input
              type="text"
              required
              placeholder="Ex: Nhamatanda"
              value={data.contact.city}
              onChange={(e) =>
                onUpdate({
                  contact: { ...data.contact, city: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Endereço Residencial</label>
          <input
            type="text"
            placeholder="Ex: Bairro Central, Rua 25 de Setembro"
            value={data.contact.address}
            onChange={(e) =>
              onUpdate({
                contact: { ...data.contact, address: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 text-slate-100 text-xs outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="w-1/3 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
        >
          Voltar
        </button>
        <button
          type="submit"
          className="w-2/3 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.99]"
        >
          Termos e Condições ➔
        </button>
      </div>
    </form>
  );
};