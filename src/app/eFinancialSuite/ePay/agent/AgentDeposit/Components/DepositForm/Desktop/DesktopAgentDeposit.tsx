"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { isAddress } from "viem";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import {
  EpayAssetSymbol,
  TokenStatusMap,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import EpayWalletDashboard from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/EpayWalletDashboard";
import { EpayCalculatorHub } from "@/app/eFinancialSuite/ePay/Components/ePayCalculator";
import {
  AgentQrPassport,
  ClientIdentifierInput,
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
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  CheckCircle2,
  ExternalLink,
  QrCode,
  RefreshCw,
  Send,
  Wallet,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export interface AgentDepositViewProps {
  isConnected: boolean;
  address?: string;
  fiatCurrency: string;
  setFiatCurrency: (val: string) => void;
  localBankingMethod: string;
  setLocalBankingMethod: (val: string) => void;
  selectedAsset: EpayAssetSymbol;
  setSelectedAsset: (val: EpayAssetSymbol) => void;
  clientCode: string;
  setClientCode: (val: string) => void;
  clientWallet: string;
  setClientWallet: (val: string) => void;
  localAmount: string;
  setLocalAmount: (val: string) => void;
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
  parsedLocal: number;
  usdEquivalent: number;
  cryptoGross: number;
  clientNetCrypto: number;
  agentCommissionUsd: number;
  isSelectedAssetEnabled: boolean;
  anyAssetEnabled: boolean;
  handleConfirmAgentDeposit: () => Promise<void>;
}

export default function DesktopAgentDeposit(props: AgentDepositViewProps) {
  const [activeTab, setActiveTab] = useState<
    "terminal" | "wallet" | "calculator"
  >("terminal");

  const selectedCurrencyMeta =
    FIAT_CURRENCIES.find((c) => c.code === props.fiatCurrency) ||
    FIAT_CURRENCIES[0];

  const menuItems = [
    { id: "terminal" as const, label: "Terminal Cash-In", icon: Send },
    { id: "wallet" as const, label: "Carteira & Liquidez", icon: Wallet },
    { id: "calculator" as const, label: "Calculator", icon: Calculator },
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
        {/* SIDEBAR DESKTOP AGENTE EPAY */}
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
                ePay AGENT POS
              </span>
              <span className="text-[9px] text-emerald-400 font-mono">
                CASH-IN & LIQUIDITY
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
          {/* HEADER EPAY AGENTE */}
          <div className="flex flex-wrap justify-between items-center gap-4 bg-[#07111e]/90 border border-slate-800/90 p-6 rounded-3xl backdrop-blur-xl">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  ePay Agent Gateway • BNB Smart Chain
                </span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500">
                DEPÓSITO PARA O CLIENTE
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                Receba em moeda local do cliente e envie ativos digitais
                diretamente da sua carteira de Agente com liquidação instantânea
                na BSC.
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
            {activeTab === "terminal" && (
              <motion.div
                key="desktop-agent-terminal"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* COLUNA ESQUERDA: TERMINAL POS DO AGENTE */}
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
                      <span>Moedas pausadas no contrato EPayAgentSystem.</span>
                    </div>
                  )}

                  <ClientIdentifierInput
                    clientCode={props.clientCode}
                    onClientCodeChange={props.setClientCode}
                    clientWallet={props.clientWallet}
                    onClientWalletChange={props.setClientWallet}
                    onError={props.setErrorMsg}
                  />

                  <LocalAmountInput
                    value={props.localAmount}
                    onChange={props.setLocalAmount}
                    fiatCurrency={props.fiatCurrency}
                    selectedAsset={props.selectedAsset}
                    cryptoGross={props.cryptoGross}
                  />

                  <PreviewCard
                    localAmount={props.parsedLocal}
                    usdAmount={props.usdEquivalent}
                    clientNetCrypto={props.clientNetCrypto}
                    localSymbol={props.fiatCurrency}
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

                  <CryptoAmountPreview
                    clientNetCrypto={props.clientNetCrypto}
                    agentCommissionUsd={props.agentCommissionUsd}
                    cryptoSymbol={props.selectedAsset}
                    localBankingMethod={props.localBankingMethod}
                  />

                  {props.errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300">
                      {props.errorMsg}
                    </div>
                  )}

                  {props.txHash && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between gap-2">
                      <div className="flex items-start gap-2 font-bold">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>Depósito liquidado on-chain!</span>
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
                      !props.anyAssetEnabled ||
                      !props.isSelectedAssetEnabled ||
                      !isAddress(props.clientWallet.trim()) ||
                      props.cryptoGross <= 0
                    }
                    isPending={props.isPending}
                    stepStatus={props.stepStatus}
                    onClick={() => props.setIsOpenReview(true)}
                    label={
                      !props.isConnected
                        ? "Conecte a Carteira do Agente"
                        : "Revisar & Confirmar Depósito"
                    }
                  />
                </div>

                {/* COLUNA DIREITA: QR DO AGENTE + INSTRUÇÕES */}
                <div className="lg:col-span-5 space-y-6">
                  <AgentQrPassport />

                  <div className="rounded-3xl bg-[#07111e]/90 border border-emerald-500/25 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                      <QrCode className="w-4 h-4" />
                      <span>Fluxo Cash-In do Agente ePay</span>
                    </div>
                    <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                      <li>
                        Confirme a receção de{" "}
                        <strong>
                          {props.parsedLocal.toFixed(2)} {props.fiatCurrency}
                        </strong>{" "}
                        via <strong>{props.localBankingMethod}</strong>.
                      </li>
                      <li>
                        Leia o QR Code do cliente ou insira o ID / carteira{" "}
                        <code className="text-emerald-400">0x...</code>.
                      </li>
                      <li>
                        Aprove e confirme o envio on-chain (90% líquido ao
                        cliente + 5% comissão instantânea ao Agente).
                      </li>
                    </ol>

                    <button
                      type="button"
                      onClick={() => setActiveTab("wallet")}
                      className="w-full h-11 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-black uppercase tracking-wider transition cursor-pointer"
                    >
                      Gerir Liquidez da Carteira do Agente →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "wallet" && (
              <motion.div
                key="desktop-agent-wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl mx-auto"
              >
                <EpayWalletDashboard
                  fiatCurrency={props.fiatCurrency}
                  onSwitchToDeposit={() => setActiveTab("terminal")}
                />
              </motion.div>
            )}

            {activeTab === "calculator" && (
              <motion.div
                key="desktop-agent-deposit-calculator"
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
        onConfirm={props.handleConfirmAgentDeposit}
        isPending={props.isPending}
        stepStatus={props.stepStatus}
        txHash={props.txHash}
        data={{
          fiatCurrency: props.fiatCurrency,
          localBankingMethod: props.localBankingMethod,
          asset: props.selectedAsset,
          clientCode: props.clientCode,
          clientWallet: props.clientWallet,
          localAmount: props.parsedLocal,
          usdEquivalent: props.usdEquivalent,
          cryptoGross: props.cryptoGross,
          clientNetCrypto: props.clientNetCrypto,
          agentCommissionUsd: props.agentCommissionUsd,
        }}
      />
    </div>
  );
}