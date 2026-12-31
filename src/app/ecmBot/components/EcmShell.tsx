"use client";

import React from "react";

export type EcmTab = "markets" | "bot" | "running" | "balances" | "gasHub" | "assets";

interface EcmShellProps {
  activeTab: EcmTab;
  onTabChange: (tab: EcmTab) => void;
  gasRemainingUsd?: number;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenGasStore?: () => void;
  children: React.ReactNode;
}

const TAB_ITEMS: { id: EcmTab; label: string }[] = [
  { id: "markets", label: "Mercados" },
  { id: "bot", label: "Bots & Setups" },
  { id: "running", label: "Running" },
  { id: "balances", label: "Lucros & Capital" },
  { id: "gasHub", label: "Loja ecGas" },
  { id: "assets", label: "Ativos" },
];

export function EcmShell({
  activeTab,
  onTabChange,
  children,
}: EcmShellProps) {
  return (
    <div className="w-full space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TAB_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                active
                  ? "bg-[#0B5ED7] text-white shadow-sm"
                  : "bg-white text-[#0b1f3b] border border-[#0B5ED7]/15 hover:border-[#0B5ED7]/40"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div>{children}</div>
    </div>
  );
}