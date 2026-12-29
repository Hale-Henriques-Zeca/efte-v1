"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import ClientQrPassport from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/ClientQrPassport";
import EpayWalletDashboard from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/EpayWalletDashboard";
import { EpayCalculatorHub } from "@/app/eFinancialSuite/ePay/Components/ePayCalculator";
import { WithdrawViewProps } from "../Desktop/DesktopWithdraw";
import {
  AgentSelector,
  CryptoAmountPreview,
  CurrencySelector,
  ExchangePreview,
  FeeBreakdown,
  LocalAmountInput,
  LocalBankingSelector,
  PostTxReceiptActions,
  PreviewCard,
  ReviewDialog,
  SubmitButton,
  type WithdrawReceiptData,
} from "../Components";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  QrCode,
  Wallet,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export default function MobileWithdraw(props: WithdrawViewProps) {
  const [activeTab, setActiveTab] = useState<
    "withdraw" | "qr" | "wallet" | "calculator"
  >("withdraw");

  const selectedCurrencyMeta =
    FIAT_CURRENCIES.find((c) => c.code === props.fiatCurrency) ||
    FIAT_CURRENCIES[0];

  const menuItems = [
    { id: "withdraw" as const, label: "Levantar", icon: ArrowUpRight },
    { id: "qr" as const, label: "Meu QR", icon: QrCode },
    { id: "wallet" as const, label: "Carteira", icon: Wallet },
    { id: "calculator" as const, label: "Calc", icon: Calculator },
  ];

  const receiptData: WithdrawReceiptData = props.lastReceipt ?? {
    operationType: "WITHDRAW",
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
    txHash: props.txHash,
  };

  return (
    <main
      translate="no"
      className="notranslate min-h-[100dvh] bg-[#020617] text-slate-100 pb-28 pt-4 px-4 relative overflow-x-hidden"
    >
      <div className="fixed -top-20 -right-16 w-64 h-64 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 -left-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/eFinancialSuite/ePay"
            className="p-2 rounded-xl bg-[#07111e] border border-slate-800 text-slate-400 hover:text-rose-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <h1 className="text-sm font-black tracking-wide text-white truncate">
                ePay Levantamento
              </h1>
            </div>
            <p className="text-[10px] text-slate-400 truncate">
              Cash-Out • Meu QR • Carteira • Calc
            </p>
          </div>
        </div>

        <ConnectButton showBalance={false} accountStatus="avatar" />
      </div>

      <div className="relative z-10 max-w-lg mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === "withdraw" && (
            <motion.div
              key="mobile-withdraw"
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
                  <span>Levantamentos pausados no contrato.</span>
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
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300">
                  {props.errorMsg}
                </div>
              )}

              {props.txHash && (
                <PostTxReceiptActions
                  statusLabel="Levantamento liquidado on-chain!"
                  receipt={receiptData}
                />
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
                    : "Revisar & Executar Levantamento"
                }
              />
            </motion.div>
          )}

          {activeTab === "qr" && (
            <motion.div
              key="mobile-withdraw-qr"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <ClientQrPassport
                selectedAsset={props.selectedAsset}
                localAmount={props.netLocalToClient}
                fiatCurrency={props.fiatCurrency}
              />
            </motion.div>
          )}

          {activeTab === "wallet" && (
            <motion.div
              key="mobile-withdraw-wallet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <EpayWalletDashboard
                fiatCurrency={props.fiatCurrency}
                onSwitchToDeposit={() => setActiveTab("withdraw")}
              />
            </motion.div>
          )}

          {activeTab === "calculator" && (
            <motion.div
              key="mobile-withdraw-calculator"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <EpayCalculatorHub />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav
        aria-label="Navegação Levantamento ePay"
        className="fixed bottom-0 left-0 right-0 z-50 bg-[#07111e]/95 backdrop-blur-xl border-t border-slate-800 px-6 py-2.5 flex items-center justify-around shadow-2xl"
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 transition-all ${
                isActive ? "text-rose-400" : "text-slate-400 hover:text-white"
              }`}
            >
              <div
                className={`p-2 rounded-xl transition-all ${
                  isActive ? "bg-rose-500/15 border border-rose-500/30" : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <ReviewDialog
        isOpen={props.isOpenReview}
        onClose={() => props.setIsOpenReview(false)}
        onConfirm={props.handleConfirmOnChainWithdraw}
        isPending={props.isPending}
        stepStatus={props.stepStatus}
        txHash={props.txHash}
        lastReceipt={props.lastReceipt}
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
    </main>
  );
}