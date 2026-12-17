"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import { EpayCalculatorHub } from "@/app/eFinancialSuite/ePay/Components/ePayCalculator";
import { ClientDepositViewProps } from "../Desktop/DesktopClientDeposit";
import {
  AgentSelector,
  ClientQrPassport,
  CryptoAmountPreview,
  CurrencySelector,
  EpayWalletDashboard,
  ExchangePreview,
  FeeBreakdown,
  LocalAmountInput,
  LocalBankingSelector,
  PreviewCard,
  ReviewDialog,
  SubmitButton,
} from "../Components";
import {
  ArrowLeft,
  Calculator,
  QrCode,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

type MobileMenuItem =
  | {
      type: "tab";
      id: "qr" | "simulator" | "wallet" | "calculator";
      label: string;
      icon: typeof QrCode;
    }
  | {
      type: "link";
      id: "liquidity";
      label: string;
      icon: typeof ShieldCheck;
      href: string;
    };

export default function MobileClientDeposit(props: ClientDepositViewProps) {
  const [activeTab, setActiveTab] = useState<
    "qr" | "simulator" | "wallet" | "calculator"
  >("qr");

  const selectedCurrencyMeta =
    FIAT_CURRENCIES.find((c) => c.code === props.fiatCurrency) ||
    FIAT_CURRENCIES[0];

  const menuItems: MobileMenuItem[] = [
    { type: "tab", id: "qr", label: "Meu QR", icon: QrCode },
    { type: "tab", id: "simulator", label: "Simular", icon: QrCode },
    { type: "tab", id: "wallet", label: "Carteira", icon: Wallet },
    { type: "tab", id: "calculator", label: "Calc", icon: Calculator },
    {
      type: "link",
      id: "liquidity",
      label: "Liquidez",
      icon: ShieldCheck,
      href: "/eFinancialSuite/ePay/agent/ePayAgentBalanceCheck",
    },
  ];

  return (
    <main
      translate="no"
      className="notranslate min-h-[100dvh] bg-[#020617] text-slate-100 pb-28 pt-4 px-4 relative overflow-x-hidden"
    >
      {/* Glows Ambientais Tricolor ePay */}
      <div className="fixed -top-20 -right-16 w-64 h-64 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 -left-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* HEADER MOBILE */}
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/eFinancialSuite/ePay"
            className="p-2 rounded-xl bg-[#07111e] border border-slate-800 text-slate-400 hover:text-emerald-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <h1 className="text-sm font-black tracking-wide text-white truncate">
                ePay Depósito
              </h1>
            </div>
            <p className="text-[10px] text-slate-400 truncate">
              QR Pass • Simulador • QuickCheck • Calc
            </p>
          </div>
        </div>

        <ConnectButton showBalance={false} accountStatus="avatar" />
      </div>

      {/* CONTEÚDO PRINCIPAL */}
      <div className="relative z-10 max-w-lg mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === "qr" && (
            <motion.div
              key="mobile-qr"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <ClientQrPassport
                selectedAsset={props.selectedAsset}
                localAmount={props.numericLocal}
                fiatCurrency={props.fiatCurrency}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("simulator")}
                  className="h-11 rounded-xl bg-[#07111e] border border-slate-800 text-xs font-black text-emerald-300 flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Simular Valor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("wallet")}
                  className="h-11 rounded-xl bg-[#07111e] border border-amber-500/30 text-xs font-black text-amber-300 flex items-center justify-center gap-1.5"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Ver Saldos</span>
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "simulator" && (
            <motion.div
              key="mobile-sim"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-4 space-y-4 shadow-2xl"
            >
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                  Moeda Local ({selectedCurrencyMeta?.name})
                </label>
                <div className="flex items-center justify-between gap-2">
                  <CurrencyDropdown
                    value={props.fiatCurrency}
                    onChange={props.setFiatCurrency}
                  />
                  <span className="text-[11px] font-bold text-slate-400">
                    {props.loadingRates
                      ? "..."
                      : `1 USD = ${props.fiatPerUsd.toFixed(2)} ${
                          props.fiatCurrency
                        }`}
                  </span>
                </div>
              </div>

              <LocalBankingSelector
                fiatCurrency={props.fiatCurrency}
                value={props.localBankingMethod}
                onChange={props.setLocalBankingMethod}
              />

              <CurrencySelector
                value={props.selectedAsset}
                onChange={props.setSelectedAsset}
                tokenStatuses={props.tokenStatuses}
                pricesUsd={props.pricesUsd}
              />

              <LocalAmountInput
                value={props.localAmount}
                onChange={props.setLocalAmount}
                fiatCurrency={props.fiatCurrency}
                selectedAsset={props.selectedAsset}
                cryptoGross={props.cryptoGross}
              />

              <PreviewCard
                localAmount={props.numericLocal}
                usdAmount={props.usdEquivalent}
                netCryptoToClient={props.netCryptoToClient}
                fiatCurrency={props.fiatCurrency}
                cryptoSymbol={props.selectedAsset}
              />

              <ExchangePreview
                selectedAsset={props.selectedAsset}
                assetPriceUsd={props.assetPriceUsd}
                fiatCurrency={props.fiatCurrency}
                fiatPerUsd={props.fiatPerUsd}
                loadingRates={props.loadingRates}
              />

              <FeeBreakdown
                grossCrypto={props.cryptoGross}
                feePercentage={10}
                cryptoSymbol={props.selectedAsset}
              />

              <AgentSelector
                value={props.agentId}
                onChange={props.setAgentId}
                onAgentResolved={props.setResolvedAgent}
              />

              <CryptoAmountPreview
                usdAmount={props.usdEquivalent}
                netCryptoAmount={props.netCryptoToClient}
                cryptoSymbol={props.selectedAsset}
                localBankingMethod={props.localBankingMethod}
              />

              <SubmitButton
                disabled={props.numericLocal <= 0}
                onClick={() => props.setIsOpenReview(true)}
              />
            </motion.div>
          )}

          {activeTab === "wallet" && (
            <motion.div
              key="mobile-wallet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <EpayWalletDashboard
                fiatCurrency={props.fiatCurrency}
                onSwitchToDeposit={() => setActiveTab("qr")}
              />
            </motion.div>
          )}

          {activeTab === "calculator" && (
            <motion.div
              key="mobile-client-deposit-calculator"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <EpayCalculatorHub />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BARRA DE NAVEGAÇÃO INFERIOR MOBILE (5 ÍCONES) */}
      <nav
        aria-label="Navegação ePay Cliente"
        className="fixed bottom-0 left-0 right-0 z-50 bg-[#07111e]/95 backdrop-blur-xl border-t border-slate-800 px-2 py-2.5 grid grid-cols-5 items-center shadow-2xl"
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          if (item.type === "link") {
            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex flex-col items-center gap-1 text-amber-300 hover:text-amber-200 transition-all"
              >
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 transition-all">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-black uppercase tracking-wider truncate">
                  {item.label}
                </span>
              </Link>
            );
          }

          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 transition-all ${
                isActive
                  ? "text-emerald-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <div
                className={`p-2 rounded-xl transition-all ${
                  isActive
                    ? "bg-emerald-500/15 border border-emerald-500/30"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider truncate">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <ReviewDialog
        isOpen={props.isOpenReview}
        onClose={() => props.setIsOpenReview(false)}
        onGoToWalletQuickCheck={() => setActiveTab("wallet")}
        data={{
          fiatCurrency: props.fiatCurrency,
          localBankingMethod: props.localBankingMethod,
          asset: props.selectedAsset,
          agentId: props.resolvedAgent?.agent_id || props.agentId,
          agentName: props.resolvedAgent?.trading_name || "",
          agentPhone: props.resolvedAgent?.phone || "",
          localAmount: props.numericLocal,
          usdValue: props.usdEquivalent,
          grossCrypto: props.cryptoGross,
          netCryptoToClient: props.netCryptoToClient,
        }}
      />
    </main>
  );
}