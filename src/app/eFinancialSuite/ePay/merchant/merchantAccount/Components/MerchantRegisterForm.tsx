'use client';

import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { usePublicClient, useWriteContract } from 'wagmi';
import { isAddress, zeroAddress } from 'viem';
import { MerchantDatabaseProfile } from '../types/merchant.types';
import {
  EPAY_MERCHANT_CONTRACTS,
  EPAY_MERCHANT_SYSTEM_ABI,
} from '@/lib/contracts/epayMerchant';
import { Store, ShieldAlert, CheckCircle2, Loader2, Tag, UserCheck } from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface MerchantRegisterFormProps {
  walletAddress: string;
  initialData?: MerchantDatabaseProfile | null;
  onSuccess: (saved: MerchantDatabaseProfile, isNew: boolean) => void;
}

const CATEGORIES = [
  'Comércio Geral & Mercearia',
  'Supermercado & Retalho',
  'Restaurante, Café & Pastelaria',
  'Tecnologia, Electrónicos & Crypto',
  'Farmácia & Saúde',
  'Transporte & Logística',
  'Serviços Profissionais',
  'Moda & Vestuário',
];

export const MerchantRegisterForm: React.FC<MerchantRegisterFormProps> = ({
  walletAddress,
  initialData,
  onSuccess,
}) => {
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [form, setForm] = useState<MerchantDatabaseProfile>({
    wallet_address: walletAddress.toLowerCase(),
    merchant_code: initialData?.merchant_code || '',
    trading_name: initialData?.trading_name || '',
    owner_name: initialData?.owner_name || '',
    category: initialData?.category || CATEGORIES[0],
    phone: initialData?.phone || '',
    whatsapp: initialData?.whatsapp || '',
    country: initialData?.country || 'MZ',
    province: initialData?.province || 'Sofala',
    city: initialData?.city || 'Dondo',
    address: initialData?.address || '',
    leader_wallet: initialData?.leader_wallet || '',
    accepted_tokens: initialData?.accepted_tokens || ['USDT', 'EUSD', 'ECOIN', 'BNB'],
    is_active: true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSaveMerchant = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const cleanCode = form.merchant_code.trim();
      const cleanTradingName = form.trading_name.trim();
      const cleanLeader = form.leader_wallet?.trim() || '';

      if (cleanCode.length < 3) {
        throw new Error('O Código Comercial deve ter pelo menos 3 caracteres (ex: Crypto).');
      }
      if (!cleanTradingName) {
        throw new Error('Informe o nome do estabelecimento comercial.');
      }
      if (cleanLeader && !isAddress(cleanLeader)) {
        throw new Error('O endereço do Merchant Leader informado não é uma carteira válida.');
      }

      // 1. Verificar duplicidade do código comercial no Supabase
      if (!initialData?.merchant_code) {
        setStatusMessage('Verificando disponibilidade do Código Comercial...');
        const { data: existingCode } = await supabase
          .from('epay_merchants')
          .select('wallet_address')
          .ilike('merchant_code', cleanCode)
          .maybeSingle();

        if (
          existingCode &&
          existingCode.wallet_address.toLowerCase() !== walletAddress.toLowerCase()
        ) {
          throw new Error(
            `O código comercial "${cleanCode}" já está registado por outro estabelecimento.`
          );
        }
      }

      // 2. Registar na Blockchain (EPayMerchantSystem) se configurado e ainda não registado
      if (
        publicClient &&
        EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM !== zeroAddress
      ) {
        setStatusMessage('Verificando registo comercial na Blockchain...');
        const alreadyOnChain = await publicClient.readContract({
          address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
          abi: EPAY_MERCHANT_SYSTEM_ABI,
          functionName: 'isRegisteredMerchant',
          args: [walletAddress as `0x${string}`],
        });

        if (!alreadyOnChain) {
          setStatusMessage('Assinando registo do Comerciante na carteira...');
          const leaderArg = (
            cleanLeader && isAddress(cleanLeader) ? cleanLeader : zeroAddress
          ) as `0x${string}`;

          const hash = await writeContractAsync({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: 'registerMerchant',
            args: [`${cleanCode} - ${cleanTradingName}`, leaderArg],
          });
          await publicClient.waitForTransactionReceipt({ hash });
        } else if (cleanLeader && isAddress(cleanLeader) && !initialData?.leader_wallet) {
          // Se já estava registado mas agora vinculou um Leader
          const currentChainLeader = await publicClient.readContract({
            address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
            abi: EPAY_MERCHANT_SYSTEM_ABI,
            functionName: 'merchantLeaderOf',
            args: [walletAddress as `0x${string}`],
          });

          if (currentChainLeader === zeroAddress) {
            setStatusMessage('Vinculando Merchant Leader na Blockchain...');
            const bindHash = await writeContractAsync({
              address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
              abi: EPAY_MERCHANT_SYSTEM_ABI,
              functionName: 'bindMerchantLeader',
              args: [cleanLeader as `0x${string}`],
            });
            await publicClient.waitForTransactionReceipt({ hash: bindHash });
          }
        }
      }

      // 3. Guardar perfil comercial no Supabase para busca rápida pelos clientes
      setStatusMessage('Guardando dados do estabelecimento no diretório ePay...');
      const payload: MerchantDatabaseProfile = {
        ...form,
        wallet_address: walletAddress.toLowerCase(),
        merchant_code: cleanCode,
        trading_name: cleanTradingName,
        leader_wallet: cleanLeader ? cleanLeader.toLowerCase() : undefined,
      };

      const { data, error } = await supabase
        .from('epay_merchants')
        .upsert(payload, { onConflict: 'wallet_address' })
        .select()
        .single();

      if (error) throw new Error(error.message);

      setStatusMessage(null);
      onSuccess(data as MerchantDatabaseProfile, !initialData);
    } catch (err: any) {
      setErrorMessage(err?.shortMessage || err?.message || 'Erro ao registar estabelecimento.');
      setStatusMessage(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSaveMerchant}
      className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500" />

      <div>
        <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
          <Store className="w-5 h-5 text-emerald-400" />
          <span>
            {initialData
              ? 'Atualizar Dados do Estabelecimento Comercial'
              : 'Registar Estabelecimento & Código Comercial'}
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Os dados abaixo ficam visíveis para os clientes quando pesquisarem pelo seu{' '}
          <strong className="text-emerald-400">Código Comercial</strong> (ex:{' '}
          <span className="font-mono text-slate-200">Crypto</span>) ou endereço na página{' '}
          <strong className="text-slate-200">Pagar ao Comerciante</strong>.
        </p>
      </div>

      {/* Identificação Principal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-1">
            <Tag className="w-3.5 h-3.5" />
            <span>Código Comercial Escolhido (Ex: Crypto) *</span>
          </label>
          <input
            type="text"
            required
            disabled={Boolean(initialData?.merchant_code)}
            placeholder="Ex: Crypto"
            value={form.merchant_code}
            onChange={(e) => setForm({ ...form, merchant_code: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-slate-100 text-xs font-mono outline-none focus:border-emerald-400 disabled:opacity-60"
          />
          <span className="text-[10px] text-slate-500 mt-1 block">
            Código único usado pelos clientes para localizar rapidamente a sua loja.
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Nome do Estabelecimento / Loja *
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Crypto Store & Serviços"
            value={form.trading_name}
            onChange={(e) => setForm({ ...form, trading_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Nome Completo do Proprietário / Gestor *
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Stephanie"
            value={form.owner_name}
            onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Ramo de Atividade *
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Contacto / Telefone Comercial *
          </label>
          <input
            type="tel"
            required
            placeholder="+1 84 000 0000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Cidade / Província *
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Cidade"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              required
              placeholder="Província"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs outline-none focus:border-emerald-500"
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
            <span>Sincronizando Blockchain & Supabase...</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {initialData
                ? 'Guardar Alterações do Estabelecimento'
                : 'Registar Código Comercial & Ativar Conta'}
            </span>
          </>
        )}
      </button>
    </form>
  );
};