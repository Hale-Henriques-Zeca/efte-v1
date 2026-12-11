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
  LayoutDashboard,
} from 'lucide-react';
import {
  useCommissionTab,
  CommissionTabType,
} from './CommissionTabContext';

export const MobileBar: React.FC = () => {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { activeTab, setActiveTab } = useCommissionTab();

  const isMainCommissionsPage =
    pathname === '/eFinancialSuite/ePay/agent/commissions';

  const tabButtons: {
    id: CommissionTabType;
    label: string;
    icon: React.ElementType;
    activeColor: string;
  }[] = [
    {
      id: 'resumo',
      label: 'Saldos',
      icon: Wallet,
      activeColor: 'text-emerald-400',
    },
    {
      id: 'rendimentos',
      label: 'Gráfico',
      icon: TrendingUp,
      activeColor: 'text-amber-400',
    },
    {
      id: 'historico',
      label: 'Histórico',
      icon: History,
      activeColor: 'text-cyan-400',
    },
    {
      id: 'todas',
      label: 'Tudo',
      icon: LayoutGrid,
      activeColor: 'text-purple-400',
    },
  ];

  const handleTabClick = (tabId: CommissionTabType) => {
    setActiveTab(tabId);
    if (!isMainCommissionsPage) {
      router.push('/eFinancialSuite/ePay/agent/commissions');
    }
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#090a14]/95 border-t border-white/10 backdrop-blur-xl z-50 px-2 py-2 overflow-x-auto flex items-center justify-around gap-1 shadow-2xl [scrollbar-width:none]">
      {tabButtons.map((item) => {
        const Icon = item.icon;
        const isActive = isMainCommissionsPage && activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleTabClick(item.id)}
            className={`flex flex-col items-center justify-center gap-1 min-w-[60px] px-2 py-1.5 rounded-xl transition-all cursor-pointer ${
              isActive
                ? `${item.activeColor} bg-white/5`
                : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Icon
              size={18}
              className={isActive ? 'scale-110 transition-transform' : ''}
            />
            <span className="text-[9px] font-bold tracking-tight font-mono uppercase whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}

      {/* Atalho para Instrumentos */}
      <Link
        href="/eFinancialSuite/ePay/agent/commissions/instruments"
        className={`flex flex-col items-center justify-center gap-1 min-w-[64px] px-2 py-1.5 rounded-xl transition-all cursor-pointer ${
          pathname.includes('/instruments')
            ? 'text-amber-400 bg-white/5'
            : 'text-white/40 hover:text-white/75'
        }`}
      >
        <BarChart3 size={18} />
        <span className="text-[9px] font-bold tracking-tight font-mono uppercase whitespace-nowrap">
          Instrum.
        </span>
      </Link>

      {/* Atalho para Painel Agente */}
      <Link
        href="/eFinancialSuite/ePay/agent"
        className="flex flex-col items-center justify-center gap-1 min-w-[60px] px-2 py-1.5 rounded-xl text-white/40 hover:text-[#D4AF37] transition-all cursor-pointer"
      >
        <LayoutDashboard size={18} />
        <span className="text-[9px] font-bold tracking-tight font-mono uppercase whitespace-nowrap">
          Agente
        </span>
      </Link>
    </nav>
  );
};

export default MobileBar;