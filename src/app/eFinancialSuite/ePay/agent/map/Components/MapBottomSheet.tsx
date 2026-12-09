'use client';

import React from 'react';
import Link from 'next/link';
import { CombinedMapMarker, AgentLocation } from '../types';
import { ArrowDownLeft, ArrowUpRight, Navigation, Phone, MapPin, X } from 'lucide-react';

interface MapBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMarker: CombinedMapMarker | null;
  markers?: CombinedMapMarker[];
  onSelectMarker?: (marker: CombinedMapMarker) => void;
  onStartNavigation?: (marker: CombinedMapMarker) => void;
}

export const MapBottomSheet: React.FC<MapBottomSheetProps> = ({
  isOpen,
  onClose,
  selectedMarker,
  onStartNavigation,
}) => {
  if (!isOpen || !selectedMarker) return null;

  const isAgent = selectedMarker.type === 'AGENT';
  const agentData = isAgent ? (selectedMarker.data as AgentLocation) : null;
  const agentCode = agentData?.code || selectedMarker.title;

  return (
    <div className="fixed inset-x-0 bottom-20 md:bottom-6 md:left-[26rem] md:right-auto md:w-[420px] z-30 p-4">
      <div className="bg-slate-900/95 border border-slate-700/90 backdrop-blur-2xl rounded-3xl p-5 shadow-2xl relative space-y-4">
        <div className="absolute top-0 left-6 right-6 h-1 rounded-b-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-black border border-emerald-500/30 uppercase">
            {isAgent ? `ID: ${agentCode}` : selectedMarker.type}
          </span>
          <span className="text-xs font-bold text-amber-400">
            📍 {selectedMarker.data.distanceKm} km de você
          </span>
        </div>

        <div>
          <h3 className="text-lg font-black text-slate-100">{selectedMarker.title}</h3>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              {selectedMarker.data.address.street}, {selectedMarker.data.address.city}
            </span>
          </p>
          {agentData?.contactPhone && (
            <p className="text-xs text-slate-300 font-mono flex items-center gap-1 mt-1">
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{agentData.contactPhone}</span>
            </p>
          )}
        </div>

        {/* Botão de Guia GPS Ao Vivo */}
        {onStartNavigation && (
          <button
            type="button"
            onClick={() => onStartNavigation(selectedMarker)}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-emerald-400 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
          >
            <Navigation className="w-4 h-4" />
            <span>Iniciar Guia GPS (Vire à Esquerda/Direita)</span>
          </button>
        )}

        {/* Botões Diretos Cash-In & Cash-Out com ID Preenchido */}
        {isAgent && (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Link
              href={`/financial-suite/ePay/agent/deposit?agentId=${encodeURIComponent(agentCode)}`}
              className="py-3 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Cash-In (Depositar)</span>
            </Link>

            <Link
              href={`/financial-suite/ePay/agent/withdraw?agentId=${encodeURIComponent(agentCode)}`}
              className="py-3 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-amber-500/20"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Cash-Out (Levantar)</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};