'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CountrySelector,
  CurrencySelector,
  AgentSelector,
  PreviewCard,
  ReviewDialog,
} from './Components';
import { ResolvedEpayAgent } from './Components/AgentSelector';

export default function WithdrawForm() {
  const searchParams = useSearchParams();
  const [country, setCountry] = useState('MZ');
  const [currency, setCurrency] = useState('eDollar');
  const [agentId, setAgentId] = useState('');
  const [resolvedAgent, setResolvedAgent] = useState<ResolvedEpayAgent | null>(null);
  const [cryptoAmount, setCryptoAmount] = useState<number | ''>('');
  const [isOpenReview, setIsOpenReview] = useState(false);

  useEffect(() => {
    const paramId = searchParams?.get('agentId');
    if (paramId) {
      setAgentId(decodeURIComponent(paramId));
    }
  }, [searchParams]);

  const RATE_USD_MT = 63;
  const numericCrypto = Number(cryptoAmount) || 0;
  const usdValue = numericCrypto;
  const localAmount = usdValue * RATE_USD_MT;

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

      <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Valor a Levantar ({currency})
        </label>
        <div className="relative">
          <input
            type="number"
            placeholder="Ex: 10"
            value={cryptoAmount}
            onChange={(e) => setCryptoAmount(e.target.value ? Number(e.target.value) : '')}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xl font-bold text-rose-400 focus:outline-none focus:border-rose-500"
          />
          <span className="absolute right-4 top-3.5 text-slate-500 font-bold">{currency}</span>
        </div>
      </div>

      <PreviewCard
        cryptoAmount={numericCrypto}
        usdAmount={usdValue}
        localAmount={localAmount}
        cryptoSymbol={currency}
      />

      <button
        disabled={!cryptoAmount || !resolvedAgent}
        onClick={() => setIsOpenReview(true)}
        className="w-full py-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold rounded-xl transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {resolvedAgent ? 'Revisar Levantamento' : 'Selecione um Agente Válido'}
      </button>

      <ReviewDialog
        isOpen={isOpenReview}
        onClose={() => setIsOpenReview(false)}
        data={{
          country,
          currency,
          agentId: resolvedAgent?.agent_id || agentId,
          cryptoAmount: numericCrypto,
          usdValue,
          localAmount,
        }}
      />
    </div>
  );
}