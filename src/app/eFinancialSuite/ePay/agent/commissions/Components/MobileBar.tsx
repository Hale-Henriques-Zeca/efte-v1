'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Coins,
  BarChart3,
  ScrollText,
  ArrowDownToLine,
  LayoutDashboard,
} from 'lucide-react';

export const MobileBar: React.FC = () => {
  const pathname = usePathname() || '';

  const navItems = [
    {
      label: 'Comissões',
      href: '/eFinancialSuite/ePay/agent/commissions',
      icon: Coins,
      isActive: pathname === '/eFinancialSuite/ePay/agent/commissions',
      activeColor: 'text-emerald-400',
    },
    {
      label: 'Instrumentos',
      href: '/eFinancialSuite/ePay/agent/commissions/instruments',
      icon: BarChart3,
      isActive:
        pathname.includes('/instruments') && !pathname.includes('/fee-policy'),
      activeColor: 'text-amber-400',
    },
    {
      label: 'Taxas',
      href: '/eFinancialSuite/ePay/agent/commissions/instruments/fee-policy',
      icon: ScrollText,
      isActive: pathname.includes('/fee-policy'),
      activeColor: 'text-cyan-400',
    },
    {
      label: 'Depositar',
      href: '/eFinancialSuite/ePay/agent/AgentDeposit',
      icon: ArrowDownToLine,
      isActive: pathname.includes('/AgentDeposit'),
      activeColor: 'text-purple-400',
    },
    {
      label: 'Painel ePay',
      href: '/eFinancialSuite/ePay/agent',
      icon: LayoutDashboard,
      isActive: pathname === '/eFinancialSuite/ePay/agent',
      activeColor: 'text-[#D4AF37]',
    },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#090a14]/95 border-t border-white/10 backdrop-blur-xl z-50 px-2 py-2 overflow-x-auto flex items-center justify-around gap-1 shadow-2xl [scrollbar-width:none]">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1 min-w-[68px] px-2 py-1.5 rounded-xl transition-all cursor-pointer ${
              item.isActive
                ? `${item.activeColor} bg-white/5`
                : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Icon
              size={18}
              className={item.isActive ? 'scale-110 transition-transform' : ''}
            />
            <span className="text-[9px] font-bold tracking-tight font-mono uppercase whitespace-nowrap">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBar;