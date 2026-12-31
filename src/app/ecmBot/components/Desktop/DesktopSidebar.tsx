"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, ChevronRight, DollarSign, Flame, Home, Repeat, Wallet } from "lucide-react";

const BASE = "/ecmBot";

export default function DesktopSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Mercados", href: BASE, icon: Home },
    { label: "Bots & Setups", href: `${BASE}/bot`, icon: Bot },
    { label: "Running Bot", href: `${BASE}/runningBot`, icon: Repeat },
    { label: "Lucros (Auto)", href: `${BASE}/profit`, icon: DollarSign },
    { label: "Loja ecGas", href: `${BASE}/gasHub`, icon: Flame },
    { label: "Ativos", href: `${BASE}/assets`, icon: Wallet },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#0B5ED7]/15 min-h-screen p-4 flex-col justify-between hidden md:flex shrink-0">
      <div>
        <div className="flex items-center gap-2 mb-8 px-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1E9B4B]" />
          <span className="text-xs font-mono text-[#0B5ED7] uppercase tracking-widest font-extrabold">
            EFTE · ECM Bot
          </span>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === BASE
                ? pathname === BASE
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-[#0B5ED7] text-white shadow-sm"
                    : "text-[#0b1f3b] hover:bg-[#0B5ED7]/10"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#D4AF37]" : "text-[#0B5ED7]"}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 bg-[#f4f7fb] rounded-xl border border-[#D4AF37]/40 text-center">
        <span className="text-[10px] text-[#64748b] block">Status da Rede</span>
        <span className="text-xs font-extrabold text-[#1E9B4B] flex items-center justify-center gap-1.5 mt-0.5">
          <span className="w-2 h-2 rounded-full bg-[#1E9B4B]" />
          BNB Smart Chain (56)
        </span>
      </div>
    </aside>
  );
}