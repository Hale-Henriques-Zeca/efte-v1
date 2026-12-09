'use client';

import React from 'react';
import Link from 'next/link';
import { Coins, Percent, Settings } from 'lucide-react';

export const AgentPortalMenu: React.FC = () => {
  const portalItems = [
    {
      label: 'Weekly Salary',
      desc: 'Ganhos fixos semanais por meta',
      href: '/financial-suite/ePay/agent/Salary',
      icon: Coins,
      style: 'border-purple-500/40 bg-purple-950/20 text-purple-400 hover:border-purple-400',
    },
    {
      label: 'Comissões',
      desc: 'Taxas ganhas em Depósitos/Saques',
      href: '/financial-suite/ePay/agent/commissions',
      icon: Percent,
      style: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400 hover:border-emerald-400',
    },
    {
      label: 'Configurações',
      desc: 'Preferências e limites do agente',
      href: '/financial-suite/ePay/agent/settings',
      icon: Settings,
      style: 'border-amber-500/40 bg-amber-950/20 text-amber-400 hover:border-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      {portalItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`p-4 rounded-2xl border backdrop-blur-xl transition-all hover:scale-[1.02] flex items-center gap-3.5 shadow-lg ${item.style}`}
          >
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-100">{item.label}</h3>
              <p className="text-[11px] text-slate-400">{item.desc}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
};