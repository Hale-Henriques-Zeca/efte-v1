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
import ClientQrPassport from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/ClientQrPassport";
import EpayWalletDashboard from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/EpayWalletDashboard";
import { EpayCalculatorHub } from "@/app/eFinancialSuite/ePay/Components/ePayCalculator";
import {
  AgentSelector,
  CryptoAmountPreview,
  CurrencySelector,
  ExchangePreview,
  FeeBreakdown,
  LocalAmountInput,
  LocalBankingSelector,
  PreviewCard,
  ReviewDialog,
  SubmitButton,
} from "../Components";
import { ResolvedEpayAgent } from "../Components/AgentSelector";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Wallet,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export interface WithdrawViewProps {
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
  resolvedAgent: ResolvedEpayAgent | null;
  setResolvedAgent: (agent: ResolvedEpayAgent | null) => void;
  cryptoAmount: string;
  setCryptoAmount: (val: string) => void;
  isOpenReview: boolean;
  setIsOpenReview: (open: boolean) => void;
  txHash: string | null;
  errorMsg: string | null;
  setErrorMsg: (msg: string | null) => void;
  tokenStatuses: TokenStatusMap;
  loadingTokenStatuses: boolean;
  refreshTokenStatuses: () => void;
  isPending: boolean;
  stepStatus: string;
  pricesUsd: Record<EpayAssetSymbol, number>;
  assetPriceUsd: number;
  fiatPerUsd: number;
  loadingRates: boolean;
  countryRailsSummary: string;
  numericCrypto: number;
  grossUsdValue: number;
  grossLocalAmount: number;
  netCryptoToAgent: number;
  netLocalToClient: number;
  isSelectedAssetEnabled: boolean;
  anyAssetEnabled: boolean;
  hasValidAgentWallet: boolean;
  handleConfirmOnChainWithdraw: () => Promise<void>;
}

export default function DesktopWithdraw(props: WithdrawViewProps) {
  const [activeTab, setActiveTab] = useState<
    "withdraw" | "wallet" | "calculator"
  >("withdraw");

  const selectedCurrencyMeta =
    FIAT_CURRENCIES.find((c) => c.code === props.fiatCurrency) ||
    FIAT_CURRENCIES[0];

  const menuItems = [
    { id: "withdraw" as const, label: "Levantar via Agente", icon: ArrowUpRight },
    { id: "wallet" as const, label: "Carteira & QuickCheck", icon: Wallet },
    { id: "calculator" as const, label: "Calculator", icon: Calculator },
  ];

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020617] text-slate-100 pt-24 lg:pt-28 p-6 lg:p-10 font-sans relative overflow-x-hidden"
    >
      <div className="fixed -top-24 -right-20 w-96 h-96 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 -left-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-24 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-8 relative z-10">
        {/* SIDEBAR DESKTOP */}
        <aside className="flex flex-col w-64 shrink-0 bg-[#07111e]/90 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-4 h-fit sticky top-28 gap-2 shadow-2xl">
          <Link
            href="/eFinancialSuite/ePay"
            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-400 hover:text-rose-400 transition-colors"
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
                ePay CASH-OUT
              </span>
              <span className="text-[9px] text-rose-400 font-mono">
                LEVANTAMENTO AGENTE
              </span>
            </div>
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl text-xs font-black tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-[0_4px_20px_rgba(225,29,72,0.25)]"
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
          <div className="flex flex-wrap justify-between items-center gap-4 bg-[#07111e]/90 border border-slate-800/90 p-6 rounded-3xl backdrop-blur-xl">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-rose-400">
                  ePay Cash-Out • BNB Smart Chain
                </span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400">
                LEVANTAMENTO VIA AGENTE ePay
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                Converta eDollar, USDT, eCoin ou BNB em dinheiro físico, conta
                móvel ou transferência bancária junto a um Agente credenciado.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={props.refreshTokenStatuses}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#040b14] border border-slate-800 text-xs font-bold text-slate-300 hover:text-rose-400 transition cursor-pointer"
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
            {activeTab === "withdraw" && (
              <motion.div
                key="desktop-withdraw"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* COLUNA ESQUERDA: FORMULÁRIO DE LEVANTAMENTO */}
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
                    onChange={(asset) => {
                      props.setErrorMsg(null);
                      props.setSelectedAsset(asset);
                    }}
                    tokenStatuses={props.tokenStatuses}
                    pricesUsd={props.pricesUsd}
                  />

                  {!props.loadingTokenStatuses && !props.anyAssetEnabled && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                      <span>
                        Todos os levantamentos estão temporariamente pausados no
                        contrato EPayAgentSystem.
                      </span>
                    </div>
                  )}

                  <AgentSelector
                    value={props.agentId}
                    onChange={props.setAgentId}
                    onAgentResolved={props.setResolvedAgent}
                  />

                  <LocalAmountInput
                    value={props.cryptoAmount}
                    onChange={props.setCryptoAmount}
                    selectedAsset={props.selectedAsset}
                    fiatCurrency={props.fiatCurrency}
                    assetPriceUsd={props.assetPriceUsd}
                    fiatPerUsd={props.fiatPerUsd}
                  />

                  <PreviewCard
                    cryptoAmount={props.numericCrypto}
                    usdAmount={props.grossUsdValue}
                    localAmount={props.netLocalToClient}
                    cryptoSymbol={props.selectedAsset}
                    localSymbol={props.fiatCurrency}
                  />

                  <ExchangePreview
                    selectedAsset={props.selectedAsset}
                    assetPriceUsd={props.assetPriceUsd}
                    fiatCurrency={props.fiatCurrency}
                    fiatPerUsd={props.fiatPerUsd}
                    loadingRates={props.loadingRates}
                  />

                  <FeeBreakdown
                    cryptoAmount={props.numericCrypto}
                    feePercentage={10}
                    cryptoSymbol={props.selectedAsset}
                  />

                  <CryptoAmountPreview
                    grossCrypto={props.numericCrypto}
                    netCryptoToAgent={props.netCryptoToAgent}
                    netLocalToClient={props.netLocalToClient}
                    cryptoSymbol={props.selectedAsset}
                    localSymbol={props.fiatCurrency}
                    localBankingMethod={props.localBankingMethod}
                  />

                  {props.errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300">
                      {props.errorMsg}
                    </div>
                  )}

                  {props.txHash && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between gap-2">
                      <div className="flex items-start gap-2 font-bold">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          Levantamento liquidado on-chain! Apresente o
                          comprovativo ao Agente para receber via{" "}
                          <strong>{props.localBankingMethod}</strong> (
                          {props.countryRailsSummary}).
                        </span>
                      </div>
                      <a
                        href={`https://bscscan.com/tx/${props.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 underline font-black shrink-0"
                      >
                        <span>BscScan</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  <SubmitButton
                    disabled={
                      props.isPending ||
                      !props.isConnected ||
                      props.numericCrypto <= 0 ||
                      !props.hasValidAgentWallet ||
                      !props.anyAssetEnabled ||
                      !props.isSelectedAssetEnabled
                    }
                    isPending={props.isPending}
                    stepStatus={props.stepStatus}
                    onClick={() => props.setIsOpenReview(true)}
                    label={
                      !props.isConnected
                        ? "Conecte a Carteira Web3"
                        : !props.isSelectedAssetEnabled
                        ? `Moeda ${props.selectedAsset} Pausada On-Chain`
                        : !props.hasValidAgentWallet
                        ? "Busque um Agente ePay Válido"
                        : props.numericCrypto <= 0
                        ? "Informe o Valor a Levantar"
                        : "Revisar & Executar Levantamento"
                    }
                  />
                </div>

                {/* COLUNA DIREITA: PASSE QR DO CLIENTE + ATALHO QUICKCHECK */}
                <div className="lg:col-span-5 space-y-6">
                  <ClientQrPassport
                    selectedAsset={props.selectedAsset}
                    localAmount={props.netLocalToClient}
                    fiatCurrency={props.fiatCurrency}
                  />

                  <button
                    type="button"
                    onClick={() => setActiveTab("wallet")}
                    className="w-full h-12 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider transition cursor-pointer"
                  >
                    Conferir Saldos Disponíveis (QuickCheck) →
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "wallet" && (
              <motion.div
                key="desktop-withdraw-wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl mx-auto"
              >
                <EpayWalletDashboard
                  fiatCurrency={props.fiatCurrency}
                  onSwitchToDeposit={() => setActiveTab("withdraw")}
                />
              </motion.div>
            )}

            {activeTab === "calculator" && (
              <motion.div
                key="desktop-withdraw-calculator"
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
        onConfirm={props.handleConfirmOnChainWithdraw}
        isPending={props.isPending}
        stepStatus={props.stepStatus}
        txHash={props.txHash}
        data={{
          fiatCurrency: props.fiatCurrency,
          localBankingMethod: props.localBankingMethod,
          asset: props.selectedAsset,
          agentId: props.resolvedAgent?.agent_id || props.agentId,
          agentName: props.resolvedAgent?.trading_name || "",
          agentPhone: props.resolvedAgent?.phone || "",
          agentWallet: props.resolvedAgent?.wallet_address || "",
          cryptoAmount: props.numericCrypto,
          usdValue: props.grossUsdValue,
          grossLocalAmount: props.grossLocalAmount,
          netLocalToClient: props.netLocalToClient,
        }}
      />
    </div>
  );
}