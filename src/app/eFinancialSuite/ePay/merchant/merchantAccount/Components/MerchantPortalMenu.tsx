'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  Crown,
  Coins,
  Trophy,
  QrCode,
  History,
} from 'lucide-react';

export const MerchantPortalMenu: React.FC = () => {
  const portalItems = [
    {
      label: 'Merchant Office',
      desc: 'Gestão do ponto comercial e vendas',
      href: '/eFinancialSuite/ePay/merchant/PayMerchant/MerchantOffice',
      icon: Building2,
      style:
        'border-emerald-500/40 bg-emerald-950/25 text-emerald-400 hover:border-emerald-400',
    },
    {
      label: 'Escritório Merchant Leader',
      desc: 'Rede de comerciantes e 20% das taxas',
      href: '/eFinancialSuite/ePay/merchant/PayMerchant/MerchantLeaderOffice',
      icon: Crown,
      style:
        'border-amber-500/40 bg-amber-950/25 text-amber-300 hover:border-amber-400',
    },
    {
      label: 'Comissões (10%)',
      desc: 'Saque de comissões acumuladas',
      href: '/eFinancialSuite/ePay/merchant/PayMerchant/MerchantCommissions',
      icon: Coins,
      style:
        'border-teal-500/40 bg-teal-950/20 text-teal-400 hover:border-teal-400',
    },
    {
      label: 'Prize Pool & Recompensas',
      desc: 'Prémios proporcionais ao volume',
      href: '/eFinancialSuite/ePay/merchant/PayMerchant/MerchantSalary',
      icon: Trophy,
      style:
        'border-purple-500/40 bg-purple-950/20 text-purple-400 hover:border-purple-400',
    },
    {
      label: 'Paga Fácil • Cobrar / Pagar',
      desc: 'Receber ou enviar pagamentos diretos',
      href: '/eFinancialSuite/ePay/merchant/PayMerchant',
      icon: QrCode,
      style:
        'border-cyan-500/40 bg-cyan-950/25 text-cyan-400 hover:border-cyan-400',
    },
    {
      label: 'Histórico On-Chain',
      desc: 'Extrato completo de entradas e saídas',
      href: '/eFinancialSuite/ePay/merchant/merchantHistory',
      icon: History,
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