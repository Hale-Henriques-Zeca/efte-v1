'use client';

import React, { useState } from 'react';
import { RegistrationStep, AgentRegistrationData } from '../types/registration.types';
import { REGISTRATION_CONFIG } from '../config/registration.config';
import { RegistrationProgress } from './RegistrationProgress';
import { AgentAccountStep } from './AgentAccountStep';
import { AgentContactStep } from './AgentContactStep';
import { AgentTermsStep } from './AgentTermsStep';
import { RegistrationSuccess } from './RegistrationSuccess';

export const AgentRegistrationForm: React.FC = () => {
  const [step, setStep] = useState<RegistrationStep>('ACCOUNT');
  const [formData, setFormData] = useState<AgentRegistrationData>({
    account: { fullName: '', email: '', phone: '' },
    contact: { country: REGISTRATION_CONFIG.defaultCountry, province: '', city: '', address: '' },
    acceptedTerms: false,
  });

  const handleUpdate = (updated: Partial<AgentRegistrationData>) => {
    setFormData((prev) => ({ ...prev, ...updated }));
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* 🌟 Glows Ambientais ePay no Fundo */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <RegistrationProgress currentStep={step} />

      <div className="relative z-10">
        {step === 'ACCOUNT' && (
          <AgentAccountStep
            data={formData}
            onUpdate={handleUpdate}
            onNext={() => setStep('CONTACT')}
          />
        )}

        {step === 'CONTACT' && (
          <AgentContactStep
            data={formData}
            onUpdate={handleUpdate}
            onNext={() => setStep('TERMS')}
            onBack={() => setStep('ACCOUNT')}
          />
        )}

        {step === 'TERMS' && (
          <AgentTermsStep
            data={formData}
            onUpdate={handleUpdate}
            onNext={() => setStep('SUCCESS')}
            onBack={() => setStep('CONTACT')}
          />
        )}

        {step === 'SUCCESS' && <RegistrationSuccess data={formData} />}
      </div>
    </div>
  );
};