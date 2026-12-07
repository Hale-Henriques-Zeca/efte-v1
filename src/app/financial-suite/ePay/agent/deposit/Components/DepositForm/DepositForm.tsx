'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CountrySelector,
  CurrencySelector,
  AgentSelector,
  LocalAmountInput,
  PreviewCard,
  ReviewDialog,
} from './Components';
import { ResolvedDepositAgent } from './Components/AgentSelector';

export default function DepositForm() {
  const searchParams = useSearchParams();
  const [country, setCountry] = useState('MZ');
  const [currency, setCurrency] = useState('eDollar');
  const [agentId, setAgentId] = useState('');
  const [resolvedAgent, setResolvedAgent] = useState<ResolvedDepositAgent | null>(null);
  const [localAmount, setLocalAmount] = useState<number | ''>('');
  const [isOpenReview, setIsOpenReview] = useState(false);

  useEffect(() => {
    const paramId = searchParams?.get('agentId');
    if (paramId) {
      setAgentId(decodeURIComponent(paramId));
    }
  }, [searchParams]);

  const RATE_USD_MT = 63;
  const numericLocal = Number(localAmount) || 0;
  const usdValue = numericLocal / RATE_USD_MT;
  const cryptoValue = usdValue;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CountrySelector value={country} onChange={setCountry} />
        <CurrencySelector value={currency} onChange={setCurrency} />
      </div>

      <AgentSelector
        value={agentId}
        onChange={setAgentId}
        onAgentResolved={setResolvedAgent}
      />

      <LocalAmountInput value={localAmount} onChange={setLocalAmount} />

      <PreviewCard
        localAmount={numericLocal}
        usdAmount={usdValue}
        cryptoAmount={cryptoValue}
        cryptoSymbol={currency}
      />

      <button
        disabled={!localAmount || !resolvedAgent}
        onClick={() => setIsOpenReview(true)}
        className="w-full py-4 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {resolvedAgent ? 'Revisão do Depósito' : 'Selecione um Agente Válido'}
      </button>

      <ReviewDialog
        isOpen={isOpenReview}
        onClose={() => setIsOpenReview(false)}
        data={{
          country,
          currency,
          agentId: resolvedAgent?.agent_id || agentId,
          localAmount: numericLocal,
          usdValue,
          cryptoValue,
        }}
      />
    </div>
  );
}