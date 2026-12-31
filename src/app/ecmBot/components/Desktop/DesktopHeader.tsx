"use client";

import React from "react";
import { Bell, Fuel, ShieldCheck, Wallet, Search } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";

interface DesktopHeaderProps {
  title?: string;
  subtitle?: string;
  gasRemainingUsd?: number;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenGasStore?: () => void;
}

export default function DesktopHeader({
  title = "ECM Bot Markets",
  subtitle = "EFTE Platform · BNB Smart Chain (Desktop)",
  gasRemainingUsd = 0,
  searchQuery = "",
  onSearchChange,
  onOpenGasStore,
}: DesktopHeaderProps) {
  const hasGas = gasRemainingUsd > 0;

  return (
    <header className="flex items-center justify-between px-6 py-3.5 border-b border-[#0B5ED7]/15 bg-[#0b1f3b] text-white sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0B5ED7] via-[#1E9B4B] to-[#D4AF37] p-0.5 flex items-center justify-center shadow-lg">
          <div className="w-full h-full bg-[#0b1f3b] rounded-[10px] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
          </div>
        </div>
        <div>
          <h1 className="text-base font-black text-white tracking-wide leading-tight">{title}</h1>
          <p className="text-[11px] text-slate-300 font-medium">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-56">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Buscar USDT, E-USD, BNB..."
            className="w-full bg-white/10 border border-white/15 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <button
          type="button"
          onClick={onOpenGasStore}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            hasGas
              ? "bg-[#1E9B4B]/20 border-[#1E9B4B]/60 text-[#7ef2a8]"
              : "bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#D4AF37]"
          }`}
        >
          <Fuel className="w-3.5 h-3.5" />
          <span>ecGas ${gasRemainingUsd.toFixed(2)}</span>
        </button>

        <button
          type="button"
          aria-label="Notificações"
          className="p-2 bg-white/10 border border-white/15 rounded-xl text-slate-200 hover:text-white transition cursor-pointer"
        >
          <Bell className="w-4 h-4" />
        </button>

        <ConnectButton.Custom>
          {({
            account,
            chain,
            openAccountModal,
            openChainModal,
            openConnectModal,
            authenticationStatus,
            mounted,
          }) => {
            const ready = mounted && authenticationStatus !== "loading";
            const connected =
              ready &&
              account &&
              chain &&
              (!authenticationStatus || authenticationStatus === "authenticated");

            return (
              <div
                {...(!ready && {
                  "aria-hidden": true,
                  style: { opacity: 0, pointerEvents: "none", userSelect: "none" },
                })}
              >
                {!connected ? (
                  <button
                    onClick={openConnectModal}
                    type="button"
                    className="flex items-center gap-2 px-3.5 py-2 bg-[#0B5ED7] hover:bg-[#094db3] border border-[#D4AF37]/40 rounded-xl text-xs font-bold text-white transition cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-[#D4AF37]" />
                    <span>Conectar Carteira</span>
                  </button>
                ) : chain.unsupported ? (
                  <button
                    onClick={openChainModal}
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 bg-red-500/20 border border-red-400 rounded-xl text-xs font-bold text-red-200 transition cursor-pointer"
                  >
                    Rede Incorreta
                  </button>
                ) : (
                  <button
                    onClick={openAccountModal}
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 bg-white/10 border border-[#D4AF37]/50 hover:border-[#D4AF37] rounded-xl text-xs font-bold text-[#D4AF37] transition cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-[#1E9B4B]" />
                    <span>{account.displayName}</span>
                  </button>
                )}
              </div>
            );
          }}
        </ConnectButton.Custom>
      </div>
    </header>
  );
}