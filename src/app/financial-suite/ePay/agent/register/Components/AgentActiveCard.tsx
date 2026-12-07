'use client';

import React from 'react';
import Link from 'next/link';
import { AgentDatabaseProfile } from '../types/registration.types';
import { ExternalLink, MapPin, Edit3 } from 'lucide-react';

interface AgentActiveCardProps {
  profile: AgentDatabaseProfile;
  onEdit: () => void;
}

export const AgentActiveCard: React.FC<AgentActiveCardProps> = ({ profile, onEdit }) => {
  return (
    <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/90 border border-emerald-500/40 backdrop-blur-xl shadow-2xl shadow-emerald-500/10 space-y-5">
      {/* Barra Lateral Gradiente ePay */}
      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-500 via-amber-400 to-red-500" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pl-2">
        <div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
            Ativo no Mapa GPRS & Blockchain
          </span>
          <h2 className="text-2xl font-black text-slate-100 mt-2">
            ID: <span className="text-emerald-400">{profile.agent_id}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {profile.trading_name} • {profile.city}, {profile.province}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 border border-slate-700 transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Atualizar GPS / Dados</span>
          </button>

          <Link
            href={`/financial-suite/ePay/agent/map/registry/${encodeURIComponent(profile.agent_id)}`}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
          >
            <span>Ver Perfil Público</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 pl-2 text-xs">
        <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">Carteira Vinculada</span>
          <span className="font-mono text-slate-200">
            {profile.wallet_address.slice(0, 6)}...{profile.wallet_address.slice(-4)}
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">Coordenadas GPRS</span>
          <span className="font-mono text-emerald-400 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {profile.latitude}, {profile.longitude}
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">Contacto Operacional</span>
          <span className="text-slate-200 font-semibold">{profile.phone}</span>
        </div>
      </div>
    </div>
  );
};