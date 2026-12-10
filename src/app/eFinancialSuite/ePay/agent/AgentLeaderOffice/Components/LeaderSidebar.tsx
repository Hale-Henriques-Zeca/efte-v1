'use client';

import React from 'react';
import Link from 'next/link';
import {
  Crown,
  Users,
  History,
  LayoutGrid,
  LayoutDashboard,
  ArrowDownToLine,
  Coins,
  Percent,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useLeaderTab, LeaderTabType } from './LeaderTabContext';

export const LeaderSidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useLeaderTab();

  const internalTabs: {
    id: LeaderTabType;
    label: string;
    subtitle: string;
    icon: React.ElementType;
    activeStyle: string;
  }[] = [
    {
      id: 'vaults',
      label: 'Cofres & Saques',
      subtitle: '4 Moedas • L1 / L2 / L3',
      icon: Crown,
      activeStyle:
        'bg-amber-500/20 border border-amber-500/50 text-amber-200 shadow-md',
    },
    {
      id: 'network',
      label: 'Rede de Agentes',
      subtitle: 'Árvore Recrutada L1–L3',
      icon: Users,
      activeStyle:
        'bg-emerald-500/20 border border-emerald-500/45 text-emerald-200 shadow-md',
    },
    {
      id: 'history',
      label: 'Extrato On-Chain',
      subtitle: 'Ops (1%) & Salários (30%)',
      icon: History,
      activeStyle:
        'bg-cyan-500/20 border border-cyan-500/45 text-cyan-200 shadow-md',
    },
    {
      id: 'all',
      label: 'Visão Completa',
      subtitle: 'Todos os módulos juntos',
      icon: LayoutGrid,
      activeStyle:
        'bg-purple-600/20 border border-purple-500/45 text-purple-200 shadow-md',
    },
  ];

  const sidebarLinks = [
    {
      label: 'Painel Geral ePay',
      href: '/eFinancialSuite/ePay/agent',
      icon: LayoutDashboard,
    },
    {
      label: 'Client Deposit',
      href: '/eFinancialSuite/ePay/agent/AgentDeposit',
      icon: ArrowDownToLine,
    },
    {
      label: 'Comissões Agente',
      href: '/eFinancialSuite/ePay/agent/commissions',
      icon: Percent,
    },
    {
      label: 'Salário & Score',
      href: '/eFinancialSuite/ePay/agent/AgentSalary',
      icon: Coins,
    },
    {
      label: 'Configurações',
      href: '/eFinancialSuite/ePay/agent/settings',
      icon: Settings,
    },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:shrink-0 bg-[#050d1a]/95 border-r border-slate-800/90 pt-24 pb-6 px-4 justify-between sticky top-0 h-screen z-30">
      <div className="space-y-5 overflow-y-auto pr-0.5 [scrollbar-width:none]">
        {/* Identidade */}
        <div className="px-3.5 py-3 rounded-2xl bg-gradient-to-br from-amber-950/50 via-slate-900 to-emerald-950/30 border border-amber-500/30">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
            EdenKingDom ePay
          </span>
          <h2 className="text-sm font-black text-white mt-0.5">
            Agent Leader Office
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            UnifiedReferralV2 • BSC
          </p>
        </div>

        {/* Módulos Internos */}
        <div className="space-y-1.5">
          <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500 block">
            Módulos de Liderança
          </span>

          {internalTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex flex-col text-left px-3.5 py-2.5 rounded-xl text-xs transition cursor-pointer ${
                  isActive
                    ? item.activeStyle
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/80 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 font-black">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                <span className="text-[10px] text-slate-400 pl-6.5 mt-0.5">
                  {item.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navegação Rápida */}
        <div className="space-y-1 pt-2 border-t border-slate-800/80">
          <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500 block">
            Ecossistema Agente
          </span>
          {sidebarLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-amber-300 hover:bg-slate-900/70 transition"
              >
                <Icon className="w-4 h-4 text-slate-500" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Rodapé */}
      <div className="p-3 rounded-2xl bg-[#030812] border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Split Automático 3 Níveis</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          1% nas operações (0.5/0.3/0.2%) + 30% da taxa de saque salarial
          (15/10/5%).
        </p>
      </div>
    </aside>
  );
};

export default LeaderSidebar;