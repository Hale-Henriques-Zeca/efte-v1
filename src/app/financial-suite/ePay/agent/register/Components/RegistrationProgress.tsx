'use client';

import React from 'react';
import { RegistrationStep } from '../types/registration.types';
import { REGISTRATION_CONFIG } from '../config/registration.config';

interface RegistrationProgressProps {
  currentStep: RegistrationStep;
}

export const RegistrationProgress: React.FC<RegistrationProgressProps> = ({ currentStep }) => {
  if (currentStep === 'SUCCESS') return null;

  const steps = REGISTRATION_CONFIG.steps;
  const stepOrder: RegistrationStep[] = ['ACCOUNT', 'CONTACT', 'TERMS'];
  const currentIndex = stepOrder.indexOf(currentStep);

  return (
    <div className="w-full mb-8 space-y-3">
      {/* 🌟 Indicador de Identidade Visual ePay */}
      <div className="flex items-center justify-between px-1 mb-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400 ml-1">
            ePay Agent Onboarding
          </span>
        </div>
        <span className="text-xs font-bold text-slate-400">
          Etapa {currentIndex + 1} de {steps.length}
        </span>
      </div>

      {/* Barra de Progresso Gradiente */}
      <div className="w-full h-1.5 bg-slate-950/80 rounded-full overflow-hidden border border-slate-800">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-400 transition-all duration-500 ease-out"
          style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
        />
      </div>

      {/* Etapas por Ícone */}
      <div className="grid grid-cols-3 gap-2 pt-2">
        {steps.map((s, idx) => {
          const isActive = currentIndex === idx;
          const isCompleted = currentIndex > idx;

          return (
            <div
              key={s.id}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-500/10'
                  : isCompleted
                  ? 'bg-slate-900/90 border-slate-800 text-slate-300'
                  : 'bg-slate-950/40 border-slate-900 text-slate-600'
              }`}
            >
              <span>{isCompleted ? '✓' : s.icon}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};