'use client';

import React from 'react';
import { MapCategory } from '../types';

export interface MobileMapBarProps {
  activeCategory?: MapCategory;
  onChangeCategory?: (category: MapCategory) => void;
  totalResults: number;
  onOpenList: () => void;
  onOpenSearch?: () => void;
  onOpenMenu?: () => void;
}

export const MobileMapBar: React.FC<MobileMapBarProps> = ({
  activeCategory,
  onChangeCategory,
  totalResults,
  onOpenList,
  onOpenSearch,
  onOpenMenu,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/90 border-t border-slate-800/80 backdrop-blur-xl p-3 shadow-2xl">
      {/* 🌟 Indicador de Identidade Visual ePay */}
      <div className="flex items-center justify-between px-1 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 ml-1">
            ePay Map
          </span>
        </div>
        {activeCategory && (
          <span className="text-[10px] text-slate-400 font-medium capitalize bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
            {activeCategory}
          </span>
        )}
      </div>

      {/* 📍 Layout Principal com Três Ações Rápidas */}
      <div className="flex items-center gap-2">
        {/* Botão de Pesquisa */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex-1 py-2.5 px-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-medium flex items-center gap-2 transition-all group"
        >
          <span className="text-sm group-hover:scale-110 transition-transform">🔎</span>
          <span className="truncate text-slate-400">Procurar no Mapa...</span>
        </button>

        {/* Botão de Contagem de Resultados / Abrir Lista (BottomSheet) */}
        <button
          type="button"
          onClick={onOpenList}
          className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-lg shadow-emerald-500/10"
        >
          <span className="text-sm">📍</span>
          <span>{totalResults} {totalResults === 1 ? 'ponto' : 'pontos'}</span>
        </button>

        {/* Botão de Menu Hambúrguer (☰) estilo ePay */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir opções e navegação"
          className="p-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-emerald-400 transition-all active:scale-95 flex items-center justify-center"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};