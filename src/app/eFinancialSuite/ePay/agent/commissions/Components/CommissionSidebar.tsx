'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Wallet,
  TrendingUp,
  History,
  LayoutGrid,
  BarChart3,
  ScrollText,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import {
  useCommissionTab,
  CommissionTabType,
} from './CommissionTabContext';

interface CommissionSidebarProps {
  currentPath?: string;
}

export const CommissionSidebar: React.FC<CommissionSidebarProps> = () => {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { activeTab, setActiveTab } = useCommissionTab();

  const isMainCommissionsPage =
    pathname === '/eFinancialSuite/ePay/agent/commissions';

  const internalTabs: {
    id: CommissionTabType;
    label: string;
    subtitle: string;
    icon: React.ElementType;
    activeStyle: string;
  }[] = [
    {
      id: 'resumo',
      label: 'Saldos & Saque',
      subtitle: '4 Moedas + Conversão Local',
      icon: Wallet,
      activeStyle:
        'bg-emerald-500 text-slate-950 shadow-[0_4px_20px_rgba(16,185,129,0.28)] font-bold',
    },
    {
      id: 'rendimentos',
      label: 'Desempenho',
      subtitle: 'Gráfico 7D & Ações Rápidas',
      icon: TrendingUp,
      activeStyle:
        'bg-amber-500 text-slate-950 shadow-[0_4px_20px_rgba(245,158,11,0.28)] font-bold',
    },
    {
      id: 'historico',
      label: 'Histórico On-Chain',
      subtitle: 'Cash-In & Cash-Out Audit',
      icon: History,
      activeStyle:
        'bg-cyan-500 text-slate-950 shadow-[0_4px_20px_rgba(6,182,212,0.28)] font-bold',
    },
    {
      id: 'todas',
      label: 'Visão Completa',
      subtitle: 'Todos os módulos juntos',
      icon: LayoutGrid,
      activeStyle:
        'bg-purple-600 text-white shadow-[0_4px_20px_rgba(147,51,234,0.28)] font-bold',
    },
  ];

  const handleSelectTab = (tabId: CommissionTabType) => {
    setActiveTab(tabId);
    if (!isMainCommissionsPage) {
      router.push('/eFinancialSuite/ePay/agent/commissions');
    }
  };

  return (
    <aside className="w-68 bg-[#090a14] border-r border-white/10 p-4 flex flex-col justify-between h-full">
      <div className="space-y-5">
        {/* Cabeçalho da Sidebar */}
        <div className="flex items-center gap-3 px-2 pb-3 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-black text-xs">
            eP
          </div>
          <div>
            <h2 className="text-xs font-black text-white uppercase tracking-wider font-mono">
              ePay Agent
            </h2>
            <p className="text-[10px] text-slate-400">Commissions Suite</p>
          </div>
        </div>

        {/* Seções Internas (Evita Long Scroll) */}
        <div className="space-y-1.5">
          <span className="px-2 text-[10px] font-black uppercase tracking-widest text-slate-500 block">
            Módulos da Página
          </span>

          {internalTabs.map((item) => {
            const Icon = item.icon;
            const isActive = isMainCommissionsPage && activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex flex-col text-left w-full px-3.5 py-2.5 rounded-xl text-xs tracking-wide transition-all duration-200 cursor-pointer ${
                  isActive
                    ? item.activeStyle
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 font-bold uppercase">
                  <Icon size={15} />
                  <span>{item.label}</span>
                </div>
                <span
                  className={`text-[10px] mt-0.5 font-sans font-normal ${
                    isActive
                      ? item.id === 'todas'
                        ? 'text-white/90'
                        : 'text-slate-950/80'
                      : 'text-slate-500'
                  }`}
                >
                  {item.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sub-rotas & Navegação */}
        <div className="space-y-1.5 pt-3 border-t border-white/10">
          <span className="px-2 text-[10px] font-black uppercase tracking-widest text-slate-500 block">
            Sub-Painéis
          </span>

          <Link
            href="/eFinancialSuite/ePay/agent/commissions/instruments"
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname.includes('/instruments') &&
              !pathname.includes('/fee-policy')
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BarChart3 size={15} className="text-emerald-400" />
            <span>Instrumentos</span>
          </Link>

          <Link
            href="/eFinancialSuite/ePay/agent/commissions/instruments/fee-policy"
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname.includes('/fee-policy')
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ScrollText size={15} className="text-amber-400" />
            <span>Política de Taxas</span>
          </Link>

          <Link
            href="/eFinancialSuite/ePay/agent"
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:bg-white/5 hover:text-[#D4AF37] transition-all"
          >
            <ArrowLeft size={15} />
            <span>Voltar ao Agente</span>
          </Link>
        </div>
      </div>

      {/* Rodapé da Sidebar */}
      <div className="p-3 bg-slate-900/70 border border-white/10 rounded-xl text-[10px] text-slate-400 space-y-1">
        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
          <ShieldCheck size={13} />
          <span>On-Chain Register</span>
        </div>
        <div>Comissão por operação: 5%</div>
      </div>
    </aside>
  );
};

export default CommissionSidebar;