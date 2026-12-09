'use client';

import React from 'react';
import { RegistrationStepProps } from '../types/registration.types';

export const AgentTermsStep: React.FC<RegistrationStepProps> = ({
  data,
  onUpdate,
  onNext,
  onBack,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.acceptedTerms) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
          <span>📜</span> Acordo de Agente ePay
        </h2>
        <p className="text-xs text-slate-400">Revise os termos operacionais e de conformidade da rede.</p>
      </div>

      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 max-h-48 overflow-y-auto space-y-2 text-xs text-slate-400 leading-relaxed">
        <p className="font-bold text-slate-200">1. Responsabilidade de Liquidez</p>
        <p>
          O Agente ePay concorda em manter fundos suficientes em suas carteiras e contas cadastradas para prestação de serviços de Cash-In e Cash-Out com integridade e transparência.
        </p>
        <p className="font-bold text-slate-200">2. Conformidade e KYC</p>
        <p>
          A ativação completa do ponto de atendimento estará sujeita ao envio de documentos de verificação de identidade e comprovação de estabelecimento comercial.
        </p>
        <p className="font-bold text-slate-200">3. Protocolos de Segurança</p>
        <p>
          As operações blockchain e transações ePay são finalizadas sob assinatura segura. O agente não deve compartilhar credenciais confidenciais ou chaves privadas.
        </p>
      </div>

      <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all">
        <input
          type="checkbox"
          required
          checked={data.acceptedTerms}
          onChange={(e) => onUpdate({ acceptedTerms: e.target.checked })}
          className="mt-0.5 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
        />
        <span className="text-xs text-slate-300">
          Li e concordo integralmente com os <span className="text-emerald-400 font-semibold">Termos de Serviço e Agenciamento da ePay Network</span>.
        </span>
      </label>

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
          disabled={!data.acceptedTerms}
          className={`w-2/3 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all ${
            data.acceptedTerms
              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 active:scale-[0.99]'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          Finalizar Cadastro ➔
        </button>
      </div>
    </form>
  );
};