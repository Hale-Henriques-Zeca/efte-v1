'use client';

import React from 'react';
import Link from 'next/link';
import {
  Coins,
  TrendingUp,
  Activity,
  LayoutGrid,
  LayoutDashboard,
} from 'lucide-react';
import { useSalaryTab, SalaryTabType } from './SalaryTabContext';

export const SalaryMobileBar: React.FC = () => {
  const { activeTab, setActiveTab } = useSalaryTab();

  const items: {
    id: SalaryTabType;
    label: string;
    icon: React.ElementType;
    activeColor: string;
  }[] = [
    {
      id: 'vaults',
      label: 'Cofres',
      icon: Coins,
      activeColor: 'text-purple-400',
    },
    {
      id: 'overview',
      label: 'Regras',
      icon: TrendingUp,
      activeColor: 'text-emerald-400',
    },
    {
      id: 'activity',
      label: 'Registry',
      icon: Activity,
      activeColor: 'text-amber-400',
    },
    {
      id: 'all',
      label: 'Tudo',
      icon: LayoutGrid,
      activeColor: 'text-cyan-400',
    },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#050c17]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex items-center justify-around gap-1 shadow-2xl">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center gap-1 min-w-[60px] px-2 py-1.5 rounded-xl transition-all cursor-pointer ${
              isActive
                ? `${item.activeColor} bg-white/5`
                : 'text-white/45 hover:text-white/80'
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

      <Link
        href="/eFinancialSuite/ePay/agent"
        className="flex flex-col items-center justify-center gap-1 min-w-[60px] px-2 py-1.5 rounded-xl text-white/45 hover:text-[#D4AF37] transition-all"
      >
        <LayoutDashboard size={18} />
        <span className="text-[9px] font-bold tracking-tight font-mono uppercase whitespace-nowrap">
          Agente
        </span>
      </Link>
    </nav>
  );
};

export default SalaryMobileBar;