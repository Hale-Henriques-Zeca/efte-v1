'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { CheckCircle2, Loader2, MapPin, Phone, AlertCircle } from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface ResolvedDepositAgent {
  agent_id: string;
  trading_name: string;
  full_name: string;
  phone: string;
  city: string;
  province: string;
  address: string;
  wallet_address: string;
  is_active: boolean;
}

interface AgentSelectorProps {
  value: string;
  onChange: (val: string) => void;
  onAgentResolved?: (agent: ResolvedDepositAgent | null) => void;
}

export default function AgentSelector({ value, onChange, onAgentResolved }: AgentSelectorProps) {
  const [agent, setAgent] = useState<ResolvedDepositAgent | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const query = value.trim();
    if (!query || query.length < 2) {
      setAgent(null);
      setNotFound(false);
      onAgentResolved?.(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setNotFound(false);
      const { data } = await supabase
        .from('epay_agents')
        .select('agent_id, trading_name, full_name, phone, city, province, address, wallet_address, is_active')
        .ilike('agent_id', query)
        .eq('is_active', true)
        .maybeSingle();

      if (data) {
        const resolved = data as ResolvedDepositAgent;
        setAgent(resolved);
        setNotFound(false);
        onAgentResolved?.(resolved);
      } else {
        setAgent(null);
        setNotFound(true);
        onAgentResolved?.(null);
      }
      setLoading(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Agente ePay (ID)
      </label>
      <div className="relative">
        <input
          type="text"
          placeholder="Digite o ID (Ex: Leader Hale)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white font-medium focus:outline-none focus:border-emerald-500 pr-10"
        />
        {loading && (
          <Loader2 className="w-4 h-4 text-emerald-400 animate-spin absolute right-3.5 top-3.5" />
        )}
      </div>

      {agent && (
        <div className="bg-slate-950/80 border border-emerald-500/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-black text-emerald-400">{agent.trading_name}</span>
              <span className="text-slate-400 font-mono text-[11px]">({agent.agent_id})</span>
            </div>
            <div className="text-slate-400 flex items-center gap-1 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{agent.address}, {agent.city} - {agent.province}</span>
            </div>
            <div className="text-slate-300 flex items-center gap-1 text-[11px] font-mono">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Conta móvel/ Contacto: {agent.phone}</span>
            </div>
          </div>
          <span className="self-start sm:self-center px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
            Verificado • Online
          </span>
        </div>
      )}

      {!loading && notFound && value.trim().length >= 3 && (
        <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl p-2.5 flex items-center gap-2 text-[11px] text-amber-300">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Agente "{value}" não encontrado no registo ativo. Verifique o ID no Mapa GPRS.</span>
        </div>
      )}
    </div>
  );
}