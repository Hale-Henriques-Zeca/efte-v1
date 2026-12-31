"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, DollarSign, Flame, Home, Repeat, Wallet } from "lucide-react";

const BASE = "/ecmBot";

export default function MobileBar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Mercados", href: BASE, icon: Home },
    { label: "Bots", href: `${BASE}/bot`, icon: Bot },
    { label: "Running", href: `${BASE}/runningBot`, icon: Repeat },
    { label: "Lucros", href: `${BASE}/profit`, icon: DollarSign },
    { label: "Gas", href: `${BASE}/gasHub`, icon: Flame },
    { label: "Ativos", href: `${BASE}/assets`, icon: Wallet },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#0B5ED7]/20 px-1.5 py-1.5">
      <div className="flex justify-around items-center max-w-md mx-auto">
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
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold transition-colors px-1.5 py-1 rounded-lg ${
                isActive ? "text-[#0B5ED7] font-extrabold bg-[#0B5ED7]/10" : "text-[#64748b]"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-[#0B5ED7] stroke-[2.5]" : "text-[#64748b]"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}