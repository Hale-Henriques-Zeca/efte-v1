"use client";

import React, { useState } from "react";
import { RefreshCw, Wallet } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useQueryClient } from "@tanstack/react-query";
import EpayWalletDashboard from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/EpayWalletDashboard";

export default function WalletAssetsPage() {
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await queryClient.invalidateQueries();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("eden:sync-wallet-assets"));
      }
      setSyncVersion((prev) => prev + 1);
    } finally {
      setTimeout(() => setIsSyncing(false), 600);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0b1f3b] text-white px-4 py-3 border border-[#D4AF37]/35">
        <div>
          <h1 className="text-sm font-extrabold tracking-wide">Ativos na Carteira</h1>
          <p className="text-[11px] text-slate-300">
            Saldos e operações via carteira conectada · BNB Smart Chain (56)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#1E9B4B]/20 hover:bg-[#1E9B4B]/30 border border-[#1E9B4B]/60 text-[#7ef2a8] transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Sincronizando..." : "Sincronizar"}</span>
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
      </div>

      <EpayWalletDashboard key={syncVersion} />
    </div>
  );
}