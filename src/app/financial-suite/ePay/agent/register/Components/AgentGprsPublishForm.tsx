'use client';

import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { usePublicClient, useWriteContract } from 'wagmi';
import { parseAbi, zeroAddress } from 'viem';
import { AgentDatabaseProfile } from '../types/registration.types';
import {
  REFERRAL_REGISTRY_ADDRESS,
  REGISTRATION_CONFIG,
} from '../config/registration.config';
import { Navigation, ShieldAlert, CheckCircle2, Loader2 } from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const REGISTRY_VIEM_ABI = parseAbi([
  'function registerCode(string code) external',
  'function resolveCode(string code) external view returns (address)',
]);

interface AgentGprsPublishFormProps {
  walletAddress: string;
  initialData?: AgentDatabaseProfile | null;
  onSuccess: (saved: AgentDatabaseProfile) => void;
}

export const AgentGprsPublishForm: React.FC<AgentGprsPublishFormProps> = ({
  walletAddress,
  initialData,
  onSuccess,
}) => {
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [form, setForm] = useState<AgentDatabaseProfile>({
    wallet_address: walletAddress.toLowerCase(),
    agent_id: initialData?.agent_id || '',
    full_name: initialData?.full_name || '',
    trading_name: initialData?.trading_name || '',
    category: initialData?.category || 'Agência de Pagamentos',
    phone: initialData?.phone || '',
    whatsapp: initialData?.whatsapp || '',
    country: initialData?.country || 'MZ',
    province: initialData?.province || 'Sofala',
    city: initialData?.city || 'Nhamatanda',
    neighborhood: initialData?.neighborhood || '',
    address: initialData?.address || '',
    latitude: initialData?.latitude || -19.2667,
    longitude: initialData?.longitude || 34.2167,
    services: initialData?.services || ['CASH_IN', 'CASH_OUT'],
    is_active: true,
  });

  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCaptureGPS = () => {
    setIsLocating(true);
    setErrorMessage(null);
    if (!navigator.geolocation) {
      setErrorMessage('Geolocalização não suportada neste navegador.');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        }));
        setIsLocating(false);
      },
      () => {
        setErrorMessage('Permissão de GPS negada. Ative a localização do navegador ou insira manualmente.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const cleanAgentId = form.agent_id.trim();
      if (cleanAgentId.length < 3) {
        throw new Error('O ID do Agente deve ter pelo menos 3 caracteres (ex: Leader Hale).');
      }

      // 1. Verificar / Registrar ID no Smart Contract via Wagmi/Viem (se configurado)
      if (
        publicClient &&
        REFERRAL_REGISTRY_ADDRESS !== '0x0000000000000000000000000000000000000000'
      ) {
        setStatusMessage('Verificando ID do Agente na Blockchain...');
        const currentOwner = await publicClient.readContract({
          address: REFERRAL_REGISTRY_ADDRESS as `0x${string}`,
          abi: REGISTRY_VIEM_ABI,
          functionName: 'resolveCode',
          args: [cleanAgentId],
        });

        if (currentOwner === zeroAddress) {
          setStatusMessage('Assinando registro do Agente ID na carteira...');
          const hash = await writeContractAsync({
            address: REFERRAL_REGISTRY_ADDRESS as `0x${string}`,
            abi: REGISTRY_VIEM_ABI,
            functionName: 'registerCode',
            args: [cleanAgentId],
          });
          await publicClient.waitForTransactionReceipt({ hash });
        } else if (currentOwner.toLowerCase() !== walletAddress.toLowerCase()) {
          throw new Error(`O ID "${cleanAgentId}" já pertence a outra carteira na Blockchain.`);
        }
      }

      // 2. Salvar / Atualizar Perfil e Localização GPRS no Supabase
      setStatusMessage('Publicando localização no Mapa GPRS (Supabase)...');
      const payload: AgentDatabaseProfile = {
        ...form,
        wallet_address: walletAddress.toLowerCase(),
        agent_id: cleanAgentId,
      };

      const { data, error } = await supabase
        .from('epay_agents')
        .upsert(payload, { onConflict: 'wallet_address' })
        .select()
        .single();

      if (error) throw new Error(error.message);

      setStatusMessage(null);
      onSuccess(data as AgentDatabaseProfile);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Erro ao publicar dados do agente.');
      setStatusMessage(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handlePublish}
      className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500" />

      <div>
        <h2 className="text-lg font-black text-slate-100">
          Publicar Ponto no Mapa GPRS & Registrar ID
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Preencha os dados abaixo para que o seu <strong className="text-emerald-400">ID de Agente</strong> e a sua localização apareçam no Mapa e nos formulários de Depósito/Levantamento.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-emerald-400 mb-1">
            Agente ID Público (Ex: Leader Hale) *
          </label>
          <input
            type="text"
            required
            disabled={Boolean(initialData?.agent_id)}
            placeholder="Leader Hale"
            value={form.agent_id}
            onChange={(e) => setForm({ ...form, agent_id: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-slate-100 text-xs font-mono outline-none focus:border-emerald-400 disabled:opacity-60"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Nome Comercial do Ponto *
          </label>
          <input
            type="text"
            required
            placeholder="Ex: ePay Central Nhamatanda"
            value={form.trading_name}
            onChange={(e) => setForm({ ...form, trading_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Nome Completo do Responsável *
          </label>
          <input
            type="text"
            required
            placeholder="Hale Henriques Zeca"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Telefone / M-Pesa Operacional *
          </label>
          <input
            type="tel"
            required
            placeholder="+258 84 000 0000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-amber-400">
            📍 Localização Física & Coordenadas GPRS
          </span>
          <button
            type="button"
            onClick={handleCaptureGPS}
            disabled={isLocating}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 text-[11px] font-bold flex items-center gap-1.5 transition-all"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span>{isLocating ? 'Obtendo GPS...' : 'Capturar Minha Localização GPS'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">País</label>
            <select
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100"
            >
              {REGISTRATION_CONFIG.countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Província *</label>
            <input
              type="text"
              required
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Cidade / Distrito *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Endereço / Referência Visível *</label>
          <input
            type="text"
            required
            placeholder="Ex: Próximo ao Banco BCI, Nhamatanda"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Latitude</label>
            <input
              type="number"
              step="any"
              required
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Longitude</label>
            <input
              type="number"
              step="any"
              required
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400"
            />
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processando na Blockchain & Supabase...</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirmar ID & Publicar no Mapa GPRS</span>
          </>
        )}
      </button>
    </form>
  );
};