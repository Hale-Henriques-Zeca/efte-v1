"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import { MerchantTokenSymbol } from "@/hooks/ePayMerchant/useEpayMerchant";
import ClientQrPassport from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/ClientQrPassport";
import EpayWalletDashboard from "@/app/eFinancialSuite/ePay/agent/deposit/Components/DepositForm/Components/EpayWalletDashboard";
import { MerchantTokenStatusMap } from "../PayMerchantForm";
import {
  CryptoAmountPreview,
  CurrencySelector,
  ExchangePreview,
  FeeBreakdown,
  LocalAmountInput,
  MerchantSelector,
  PreviewCard,
  ReviewDialog,
  SubmitButton,
} from "../Components";
import { ResolvedEpayMerchant } from "../Components/MerchantSelector";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  RefreshCw,
  Wallet,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export interface PayMerchantViewProps {
  isConnected: boolean;
  address?: string;
  fiatCurrency: string;
  setFiatCurrency: (val: string) => void;
  selectedAsset: MerchantTokenSymbol;
  setSelectedAsset: (val: MerchantTokenSymbol) => void;
  merchantCode: string;
  setMerchantCode: (val: string) => void;
  resolvedMerchant: ResolvedEpayMerchant | null;
  setResolvedMerchant: (merchant: ResolvedEpayMerchant | null) => void;
  cryptoAmount: string;
  setCryptoAmount: (val: string) => void;
  referenceMemo: string;
  setReferenceMemo: (val: string) => void;
  isOpenReview: boolean;
  setIsOpenReview: (open: boolean) => void;
  txHash: string | null;
  errorMsg: string | null;
  setErrorMsg: (msg: string | null) => void;
  tokenStatuses: MerchantTokenStatusMap;
  loadingTokenStatuses: boolean;
  refreshTokenStatuses: () => void;
  isPending: boolean;
  stepStatus: string;
  pricesUsd: Record<MerchantTokenSymbol, number>;
  assetPriceUsd: number;
  fiatPerUsd: number;
  loadingRates: boolean;
  balances: Record<MerchantTokenSymbol, bigint>;
  availableBalanceCrypto: number;
  maxPayableCrypto: number;
  numericCrypto: number;
  clientFeeCrypto: number;
  totalClientDebitedCrypto: number;
  merchantFeeCrypto: number;
  merchantNetReceivedCrypto: number;
  remainingBalanceCrypto: number;
  exceedsTotalWithFee: boolean;
  balanceWarningMessage: string | null;
  canSubmitPayment: boolean;
  grossUsdValue: number;
  grossLocalAmount: number;
  isSelectedAssetEnabled: boolean;
  anyAssetEnabled: boolean;
  hasValidMerchantWallet: boolean;
  handleConfirmOnChainPayment: () => Promise<void>;
}

export default function DesktopPayMerchant(props: PayMerchantViewProps) {
  const [activeTab, setActiveTab] = useState<"pay" | "wallet">("pay");

  const selectedCurrencyMeta =
    FIAT_CURRENCIES.find((c) => c.code === props.fiatCurrency) ||
    FIAT_CURRENCIES[0];

  const menuItems = [
    { id: "pay" as const, label: "Pagar ao Comerciante", icon: QrCode },
    { id: "wallet" as const, label: "Carteira & QuickCheck", icon: Wallet },
  ];

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020617] text-slate-100 pt-24 lg:pt-28 p-6 lg:p-10 font-sans relative overflow-x-hidden"
    >
      <div className="fixed -top-24 -right-20 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 -left-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-24 right-10 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-8 relative z-10">
        {/* SIDEBAR DESKTOP */}
        <aside className="flex flex-col w-64 shrink-0 bg-[#07111e]/90 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-4 h-fit sticky top-28 gap-2 shadow-2xl">
          <Link
            href="/eFinancialSuite/ePay/merchant"
            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao ePay Merchant</span>
          </Link>

          <div className="px-3 py-3 mb-2 border-y border-slate-800/80 flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-5 rounded-sm bg-emerald-500" />
              <span className="w-1.5 h-5 rounded-sm bg-amber-400" />
              <span className="w-1.5 h-5 rounded-sm bg-red-500" />
            </div>
            <div>
              <span className="font-black tracking-wider text-xs text-white block">
                ePay PAGA FÁCIL
              </span>
              <span className="text-[9px] text-emerald-400 font-mono">
                PAGAMENTO COMERCIAL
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
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-[0_4px_20px_rgba(16,185,129,0.25)]"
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
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  Paga Fácil • BNB Smart Chain
                </span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-300 to-cyan-400">
                PAGAR AO COMERCIANTE (PAGA FÁCIL)
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                Envie pagamentos diretos para estabelecimentos credenciados em
                eDollar, USDT, eCoin ou BNB com liquidação instantânea
                (99.9999% na carteira do comerciante).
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
                  {Object.values(props.tokenStatuses).filter(Boolean).length}/4
                  Ativas
                </span>
              </button>
              <ConnectButton showBalance={false} />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "pay" ? (
              <motion.div
                key="desktop-pay-merchant"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* COLUNA ESQUERDA: FORMULÁRIO DE PAGAMENTO AO COMERCIANTE */}
                <div className="lg:col-span-7 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-6 space-y-5 shadow-2xl">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                      Moeda Local de Referência ({selectedCurrencyMeta?.name})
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
                        Todos os pagamentos comerciais estão temporariamente
                        pausados no contrato EPayMerchantSystem.
                      </span>
                    </div>
                  )}

                  <MerchantSelector
                    value={props.merchantCode}
                    onChange={props.setMerchantCode}
                    onMerchantResolved={props.setResolvedMerchant}
                  />

                  <LocalAmountInput
                    value={props.cryptoAmount}
                    onChange={props.setCryptoAmount}
                    referenceMemo={props.referenceMemo}
                    onReferenceChange={props.setReferenceMemo}
                    selectedAsset={props.selectedAsset}
                    fiatCurrency={props.fiatCurrency}
                    assetPriceUsd={props.assetPriceUsd}
                    fiatPerUsd={props.fiatPerUsd}
                    availableBalance={props.availableBalanceCrypto}
                    maxPayable={props.maxPayableCrypto}
                    exceedsTotalWithFee={props.exceedsTotalWithFee}
                    warningMessage={props.balanceWarningMessage}
                  />

                  <PreviewCard
                    cryptoAmount={props.numericCrypto}
                    usdAmount={props.grossUsdValue}
                    localAmount={props.grossLocalAmount}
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
                    clientFeeCrypto={props.clientFeeCrypto}
                    totalClientDebitedCrypto={props.totalClientDebitedCrypto}
                    remainingBalanceCrypto={props.remainingBalanceCrypto}
                    cryptoSymbol={props.selectedAsset}
                  />

                  <CryptoAmountPreview
                    grossCrypto={props.numericCrypto}
                    merchantFeeCrypto={props.merchantFeeCrypto}
                    merchantNetReceivedCrypto={props.merchantNetReceivedCrypto}
                    grossLocalAmount={props.grossLocalAmount}
                    cryptoSymbol={props.selectedAsset}
                    localSymbol={props.fiatCurrency}
                  />

                  {props.errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs font-bold text-rose-300">
                      {props.errorMsg}
                    </div>
                  )}

                  {props.txHash && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Pagamento enviado diretamente para a carteira do
                        comerciante e registado no histórico!
                      </span>
                    </div>
                  )}

                  <SubmitButton
                    disabled={
                      props.isPending ||
                      !props.isConnected ||
                      !props.canSubmitPayment ||
                      !props.hasValidMerchantWallet ||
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
                        : !props.hasValidMerchantWallet
                        ? "Busque um Comerciante Válido"
                        : props.exceedsTotalWithFee
                        ? "Saldo Insuficiente p/ Taxa de 0.05%"
                        : props.numericCrypto <= 0
                        ? "Informe o Valor a Pagar"
                        : "Revisar & Pagar ao Comerciante"
                    }
                  />
                </div>

                {/* COLUNA DIREITA: PASSE QR + ATALHO QUICKCHECK */}
                <div className="lg:col-span-5 space-y-6">
                  <ClientQrPassport
                    selectedAsset={props.selectedAsset}
                    localAmount={props.grossLocalAmount}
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
            ) : (
              <motion.div
                key="desktop-pay-merchant-wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl mx-auto"
              >
                <EpayWalletDashboard
                  fiatCurrency={props.fiatCurrency}
                  onSwitchToDeposit={() => setActiveTab("pay")}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <ReviewDialog
        isOpen={props.isOpenReview}
        onClose={() => props.setIsOpenReview(false)}
        onConfirm={props.handleConfirmOnChainPayment}
        isPending={props.isPending}
        stepStatus={props.stepStatus}
        txHash={props.txHash}
        data={{
          fiatCurrency: props.fiatCurrency,
          asset: props.selectedAsset,
          merchantCode:
            props.resolvedMerchant?.merchant_code || props.merchantCode,
          merchantName: props.resolvedMerchant?.trading_name || "",
          merchantPhone: props.resolvedMerchant?.phone || "",
          merchantWallet: props.resolvedMerchant?.wallet_address || "",
          referenceMemo: props.referenceMemo,
          cryptoAmount: props.numericCrypto,
          clientFeeCrypto: props.clientFeeCrypto,
          totalClientDebitedCrypto: props.totalClientDebitedCrypto,
          merchantNetReceivedCrypto: props.merchantNetReceivedCrypto,
          usdValue: props.grossUsdValue,
          grossLocalAmount: props.grossLocalAmount,
        }}
      />
    </div>
  );
}