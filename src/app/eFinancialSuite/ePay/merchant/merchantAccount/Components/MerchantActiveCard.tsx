'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MerchantDatabaseProfile } from '../types/merchant.types';
import { Edit3, QrCode, Copy, Check, Store, Tag } from 'lucide-react';

interface MerchantActiveCardProps {
  profile: MerchantDatabaseProfile;
  onEdit: () => void;
}

export const MerchantActiveCard: React.FC<MerchantActiveCardProps> = ({
  profile,
  onEdit,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(profile.merchant_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/90 border border-emerald-500/40 backdrop-blur-xl shadow-2xl shadow-emerald-500/10 space-y-5">
      {/* Barra Lateral Gradiente ePay */}
      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-500 via-amber-400 to-red-500" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pl-2">
        <div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
            Comerciante Ativo • Diretório & Blockchain
          </span>
          <div className="flex items-center gap-2.5 mt-2">
            <h2 className="text-2xl font-black text-slate-100">
              Código: <span className="text-emerald-400">{profile.merchant_code}</span>
            </h2>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Copiar Código Comercial"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {profile.trading_name} • {profile.category} ({profile.city}, {profile.province})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 border border-slate-700 transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Atualizar Dados</span>
          </button>

          <Link
            href={`/eFinancialSuite/ePay/merchant/PayMerchant?merchant=${encodeURIComponent(
              profile.merchant_code
            )}`}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Abrir Paga Fácil</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 pl-2 text-xs">
        <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">
            Carteira Recebedora (99.9999%)
          </span>
          <span className="font-mono text-slate-200">
            {profile.wallet_address.slice(0, 6)}...{profile.wallet_address.slice(-4)}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">
            Identificação Pública
          </span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            {profile.merchant_code} ({profile.trading_name})
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">
            Contacto & Leader
          </span>
          <span className="text-slate-200 font-semibold flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-amber-400" />
            {profile.phone}
          </span>
        </div>
      </div>
    </div>
  );
};