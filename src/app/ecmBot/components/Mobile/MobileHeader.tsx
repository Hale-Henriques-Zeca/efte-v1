"use client";

import React from "react";
import { Bell, Fuel, ShieldCheck, Wallet } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
  gasRemainingUsd?: number;
  onOpenGasStore?: () => void;
}

export default function MobileHeader({
  title = "ECM Bot",
  subtitle = "EFTE · BSC Mobile",
  gasRemainingUsd = 0,
  onOpenGasStore,
}: MobileHeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-[#0B5ED7]/15 bg-[#0b1f3b] text-white sticky top-0 z-40">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0B5ED7] to-[#1E9B4B] p-0.5 flex items-center justify-center">
          <div className="w-full h-full bg-[#0b1f3b] rounded-[10px] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          </div>
        </div>
        <div>
          <h1 className="text-sm font-extrabold text-white leading-tight">{title}</h1>
          <p className="text-[10px] text-slate-300">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenGasStore}
          className="flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] cursor-pointer"
        >
          <Fuel className="w-3 h-3" />
          <span>${gasRemainingUsd.toFixed(0)}</span>
        </button>

        <button
          type="button"
          aria-label="Notificações"
          className="p-2 bg-white/10 rounded-xl text-slate-200 cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5" />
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
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-[#0B5ED7] rounded-xl text-[11px] font-bold text-white cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Conectar</span>
                  </button>
                ) : chain.unsupported ? (
                  <button
                    onClick={openChainModal}
                    type="button"
                    className="px-2 py-1.5 bg-red-500/20 border border-red-400 rounded-xl text-[11px] font-bold text-red-200 cursor-pointer"
                  >
                    Rede
                  </button>
                ) : (
                  <button
                    onClick={openAccountModal}
                    type="button"
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-white/10 border border-[#D4AF37]/50 rounded-xl text-[11px] font-bold text-[#D4AF37] cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5 text-[#1E9B4B]" />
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