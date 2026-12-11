'use client';

import React from 'react';
import Link from 'next/link';
import {
  Coins,
  TrendingUp,
  Activity,
  LayoutGrid,
  LayoutDashboard,
  ArrowDownToLine,
  Crown,
  Percent,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useSalaryTab, SalaryTabType } from './SalaryTabContext';

export const SalarySidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useSalaryTab();

  const internalTabs: {
    id: SalaryTabType;
    label: string;
    subtitle: string;
    icon: React.ElementType;
    activeStyle: string;
  }[] = [
    {
      id: 'vaults',
      label: 'Cofres & Saque',
      subtitle: '4 Moedas • 90% Líquido',
      icon: Coins,
      activeStyle:
        'bg-purple-600/25 border border-purple-500/50 text-purple-200 shadow-md',
    },
    {
      id: 'overview',
      label: 'Score & Regras',
      subtitle: 'Mecânica & Stream 24h',
      icon: TrendingUp,
      activeStyle:
        'bg-emerald-500/20 border border-emerald-500/45 text-emerald-200 shadow-md',
    },
    {
      id: 'activity',
      label: 'EdenRegistry',
      subtitle: 'Recibos SALARY_CLAIM',
      icon: Activity,
      activeStyle:
        'bg-amber-500/20 border border-amber-500/45 text-amber-200 shadow-md',
    },
    {
      id: 'all',
      label: 'Visão Completa',
      subtitle: 'Todos os módulos juntos',
      icon: LayoutGrid,
      activeStyle:
        'bg-cyan-500/20 border border-cyan-500/45 text-cyan-200 shadow-md',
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
      label: 'Agent Leader Office',
      href: '/eFinancialSuite/ePay/agent/AgentLeaderOffice',
      icon: Crown,
    },
    {
      label: 'Comissões',
      href: '/eFinancialSuite/ePay/agent/commissions',
      icon: Percent,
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
        {/* Identidade do Módulo */}
        <div className="px-3.5 py-3 rounded-2xl bg-gradient-to-br from-purple-950/50 via-slate-900 to-emerald-950/30 border border-purple-500/30">
          <span className="text-[10px] font-black uppercase tracking-widest text-purple-300 block">
            EdenKingDom ePay
          </span>
          <h2 className="text-sm font-black text-white mt-0.5">
            Portal Salarial On-Chain
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            EPayAgentPrizePool • BSC
          </p>
        </div>

        {/* Módulos Internos */}
        <div className="space-y-1.5">
          <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500 block">
            Módulos Salariais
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

        {/* Atalhos do Ecossistema Agente */}
        <div className="space-y-1 pt-2 border-t border-slate-800/80">
          <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500 block">
            Navegação Rápida
          </span>
          {sidebarLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-emerald-300 hover:bg-slate-900/70 transition"
              >
                <Icon className="w-4 h-4 text-slate-500" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Rodapé da Sidebar */}
      <div className="p-3 rounded-2xl bg-[#030812] border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Auditoria Ativa</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Saques gravam <code className="text-amber-300">SALARY_CLAIM</code> no
          EdenActivityRegistry.
        </p>
      </div>
    </aside>
  );
};

export default SalarySidebar;