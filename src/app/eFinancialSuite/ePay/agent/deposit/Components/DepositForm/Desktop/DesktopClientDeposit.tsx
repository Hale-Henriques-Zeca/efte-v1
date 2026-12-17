"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import {
  EpayAssetSymbol,
  TokenStatusMap,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { EpayCalculatorHub } from "@/app/eFinancialSuite/ePay/Components/ePayCalculator";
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
import { ResolvedDepositAgent } from "../Components/AgentSelector";
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export interface ClientDepositViewProps {
  isConnected: boolean;
  address?: string;
  fiatCurrency: string;
  setFiatCurrency: (val: string) => void;
  localBankingMethod: string;
  setLocalBankingMethod: (val: string) => void;
  selectedAsset: EpayAssetSymbol;
  setSelectedAsset: (val: EpayAssetSymbol) => void;
  agentId: string;
  setAgentId: (val: string) => void;
  resolvedAgent: ResolvedDepositAgent | null;
  setResolvedAgent: (agent: ResolvedDepositAgent | null) => void;
  localAmount: string;
  setLocalAmount: (val: string) => void;
  isOpenReview: boolean;
  setIsOpenReview: (open: boolean) => void;
  tokenStatuses: TokenStatusMap;
  loadingTokenStatuses: boolean;
  refreshTokenStatuses: () => void;
  pricesUsd: Record<EpayAssetSymbol, number>;
  assetPriceUsd: number;
  fiatPerUsd: number;
  loadingRates: boolean;
  numericLocal: number;
  usdEquivalent: number;
  cryptoGross: number;
  netCryptoToClient: number;
}

type DesktopMenuItem =
  | {
      type: "tab";
      id: "simulator" | "wallet" | "calculator";
      label: string;
      icon: typeof Calculator;
    }
  | {
      type: "link";
      id: "liquidity";
      label: string;
      icon: typeof ShieldCheck;
      href: string;
    };

export default function DesktopClientDeposit(props: ClientDepositViewProps) {
  const [activeTab, setActiveTab] = useState<
    "simulator" | "wallet" | "calculator"
  >("simulator");

  const selectedCurrencyMeta =
    FIAT_CURRENCIES.find((c) => c.code === props.fiatCurrency) ||
    FIAT_CURRENCIES[0];

  const menuItems: DesktopMenuItem[] = [
    {
      type: "tab",
      id: "simulator",
      label: "Simulador & QR Pass",
      icon: QrCode,
    },
    {
      type: "tab",
      id: "wallet",
      label: "Carteira & QuickCheck",
      icon: Wallet,
    },
    {
      type: "tab",
      id: "calculator",
      label: "Calculator",
      icon: Calculator,
    },
    {
      type: "link",
      id: "liquidity",
      label: "Saldo do Agente",
      icon: ShieldCheck,
      href: "/eFinancialSuite/ePay/agent/ePayAgentBalanceCheck",
    },
  ];

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020617] text-slate-100 pt-24 lg:pt-28 p-6 lg:p-10 font-sans relative overflow-x-hidden"
    >
      {/* Glows Ambientais Tricolor ePay */}
      <div className="fixed -top-24 -right-20 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 -left-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-24 right-10 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-8 relative z-10">
        {/* SIDEBAR DESKTOP EPAY */}
        <aside className="flex flex-col w-64 shrink-0 bg-[#07111e]/90 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-4 h-fit sticky top-28 gap-2 shadow-2xl">
          <Link
            href="/eFinancialSuite/ePay"
            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar à ePay Suite</span>
          </Link>

          <div className="px-3 py-3 mb-2 border-y border-slate-800/80 flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-5 rounded-sm bg-emerald-500" />
              <span className="w-1.5 h-5 rounded-sm bg-amber-400" />
              <span className="w-1.5 h-5 rounded-sm bg-red-500" />
            </div>
            <div>
              <span className="font-black tracking-wider text-xs text-white block">
                ePay CLIENT HUB
              </span>
              <span className="text-[9px] text-emerald-400 font-mono">
                CASH-IN & PORTFOLIO
              </span>
            </div>
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            if (item.type === "link") {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between gap-2 w-full px-4 py-3.5 rounded-2xl text-xs font-black tracking-wide uppercase transition-all duration-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </span>
                  <ArrowUpRight size={15} />
                </Link>
              );
            }

            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl text-xs font-black tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-[0_4px_20px_rgba(16,185,129,0.25)]"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* CONTEÚDO PRINCIPAL */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* HEADER EPAY */}
          <div className="flex flex-wrap justify-between items-center gap-4 bg-[#07111e]/90 border border-slate-800/90 p-6 rounded-3xl backdrop-blur-xl">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  ePay Cash-In Hub • BNB Smart Chain
                </span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500">
                DEPÓSITO & CARTEIRA DO CLIENTE
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                Simule o depósito em moeda local, partilhe o seu QR Code com o
                Agente e verifique o saldo assim que cair na sua carteira.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={props.refreshTokenStatuses}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-bold text-slate-300 hover:text-emerald-400 transition cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    props.loadingTokenStatuses ? "animate-spin" : ""
                  }`}
                />
                <span>
                  {
                    Object.values(props.tokenStatuses).filter(Boolean).length
                  }
                  /4 Ativas
                </span>
              </button>
              <ConnectButton showBalance={false} />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "simulator" && (
              <motion.div
                key="desktop-sim"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* COLUNA ESQUERDA: SIMULADOR DE DEPÓSITO */}
                <div className="lg:col-span-7 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-6 space-y-5 shadow-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                        Moeda Local ({selectedCurrencyMeta?.name})
                      </label>
                      <div className="flex items-center gap-2.5">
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
                  </div>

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
                </div>

                {/* COLUNA DIREITA: PASSE QR DO CLIENTE + ATALHO QUICKCHECK */}
                <div className="lg:col-span-5 space-y-6">
                  <ClientQrPassport
                    selectedAsset={props.selectedAsset}
                    localAmount={props.numericLocal}
                    fiatCurrency={props.fiatCurrency}
                  />

                  <div className="rounded-3xl bg-[#07111e]/90 border border-amber-500/25 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
                      <QrCode className="w-4 h-4" />
                      <span>Como funciona o Depósito ePay?</span>
                    </div>
                    <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                      <li>
                        Simule acima o valor em{" "}
                        <strong>{props.fiatCurrency}</strong> que deseja
                        depositar.
                      </li>
                      <li>
                        Mostre ou envie o seu <strong>Passe QR</strong> ao
                        Agente ePay credenciado.
                      </li>
                      <li>
                        O Agente faz o scan, preenche o seu endereço{" "}
                        <code className="text-emerald-400">0x...</code> e envia
                        os ativos na BSC.
                      </li>
                      <li>
                        Clique em <strong>Carteira & QuickCheck</strong> para
                        confirmar o saldo na hora.
                      </li>
                    </ol>

                    <button
                      type="button"
                      onClick={() => setActiveTab("wallet")}
                      className="w-full h-11 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider transition cursor-pointer"
                    >
                      Verificar Saldo na Carteira (QuickCheck) →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "wallet" && (
              <motion.div
                key="desktop-wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl mx-auto"
              >
                <EpayWalletDashboard
                  fiatCurrency={props.fiatCurrency}
                  onSwitchToDeposit={() => setActiveTab("simulator")}
                />
              </motion.div>
            )}

            {activeTab === "calculator" && (
              <motion.div
                key="desktop-client-deposit-calculator"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl mx-auto"
              >
                <EpayCalculatorHub />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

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
    </div>
  );
}