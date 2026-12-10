'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowDownToLine,
  Crown,
  Coins,
  Percent,
  Settings,
  UserCheck,
} from 'lucide-react';

export const AgentPortalMenu: React.FC = () => {
  const portalItems = [
    {
      label: 'Client Deposit • Depositar',
      desc: 'Executar depósito cash-in para clientes',
      href: '/eFinancialSuite/ePay/agent/AgentDeposit',
      icon: ArrowDownToLine,
      style:
        'border-emerald-500/40 bg-emerald-950/25 text-emerald-400 hover:border-emerald-400',
    },
    {
      label: 'Escritório Agent Leader',
      desc: 'Gestão de equipa, rede e liderança',
      href: '/eFinancialSuite/ePay/agent/AgentLeaderOffice',
      icon: Crown,
      style:
        'border-amber-500/40 bg-amber-950/25 text-amber-300 hover:border-amber-400',
    },
    {
      label: 'Profile',
      desc: 'Identidade, credenciais e cartão do agente',
      href: '/profile',
      icon: UserCheck,
      style:
        'border-cyan-500/40 bg-cyan-950/25 text-cyan-400 hover:border-cyan-400',
    },
    {
      label: 'Weekly Salary',
      desc: 'Ganhos fixos semanais por meta',
      href: '/eFinancialSuite/ePay/agent/Salary',
      icon: Coins,
      style:
        'border-purple-500/40 bg-purple-950/20 text-purple-400 hover:border-purple-400',
    },
    {
      label: 'Comissões',
      desc: 'Taxas ganhas em Depósitos/Saques',
      href: '/eFinancialSuite/ePay/agent/commissions',
      icon: Percent,
      style:
        'border-teal-500/40 bg-teal-950/20 text-teal-400 hover:border-teal-400',
    },
    {
      label: 'Configurações',
      desc: 'Preferências e limites do agente',
      href: '/eFinancialSuite/ePay/agent/settings',
      icon: Settings,
      style:
        'border-rose-500/40 bg-rose-950/20 text-rose-400 hover:border-rose-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {portalItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`p-4 rounded-2xl border backdrop-blur-xl transition-all hover:scale-[1.02] flex items-center gap-3.5 shadow-lg ${item.style}`}
          >
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-slate-100 truncate">
                {item.label}
              </h3>
              <p className="text-[11px] text-slate-400 line-clamp-1">
                {item.desc}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
};