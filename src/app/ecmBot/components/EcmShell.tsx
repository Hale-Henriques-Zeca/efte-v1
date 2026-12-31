"use client";

import React from "react";
import DesktopHeader from "./Desktop/DesktopHeader";
import MobileHeader from "./Mobile/MobileHeader";

export type EcmTab = "markets" | "bot" | "running" | "balances" | "gasHub" | "assets";

interface EcmShellProps {
  activeTab: EcmTab;
  onTabChange: (tab: EcmTab) => void;
  gasRemainingUsd: number;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenGasStore: () => void;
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
  gasRemainingUsd,
  searchQuery = "",
  onSearchChange,
  onOpenGasStore,
  children,
}: EcmShellProps) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#0b1f3b] flex flex-col">
      <div className="hidden md:block">
        <DesktopHeader
          title="ECM Bot · EFTE"
          subtitle="Pool Direto V2 & Infinity CL · BNB Smart Chain"
          gasRemainingUsd={gasRemainingUsd}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenGasStore={onOpenGasStore}
        />
      </div>

      <div className="md:hidden">
        <MobileHeader
          title="ECM Bot · EFTE"
          subtitle="BSC Mainnet"
          gasRemainingUsd={gasRemainingUsd}
          onOpenGasStore={onOpenGasStore}
        />
      </div>

      <div className="max-w-7xl w-full mx-auto px-4 pt-3 pb-24 md:pb-8 space-y-4">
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

        <main>{children}</main>
      </div>
    </div>
  );
}