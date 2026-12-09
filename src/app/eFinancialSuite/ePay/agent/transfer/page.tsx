"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { QRCodeCanvas } from "qrcode.react";
import { formatUnits, isAddress } from "viem";
import { useDexWallet } from "@/contexts/DexWalletContext";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  QrCode,
  Copy,
  Check,
  Building2,
  Wallet,
  Users,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Info,
} from "lucide-react";

type AssetSymbol = "EUSD" | "USDT" | "ECOIN" | "BNB";
type TransferDirection = "send" | "receive";
type DestinationChannel = "EPAY_USER" | "CEX_EXCHANGE" | "DEX_WALLET";

interface MockReceipt {
  id: string;
  direction: "ENVIADO" | "RECEBIDO";
  asset: AssetSymbol;
  grossAmount: number;
  feeAmount: number;
  netAmount: number;
  channelLabel: string;
  counterparty: string;
  txHash: string;
  timestamp: string;
}

const SUPPORTED_EXCHANGES = [
  { id: "BINANCE", name: "Binance (BEP-20)", tag: "BNB Smart Chain • Instantâneo" },
  { id: "BYBIT", name: "Bybit (BSC)", tag: "Depósito Direto BEP-20" },
  { id: "OKX", name: "OKX Web3 / Exchange", tag: "Rede BSC • Zero Congestão" },
  { id: "BITGET", name: "Bitget Exchange", tag: "BEP-20 Suportado" },
  { id: "GATE", name: "Gate.io / KuCoin / MEXC", tag: "Compatível BEP-20" },
];

const DEX_WALLETS = [
  { id: "METAMASK", name: "MetaMask Wallet" },
  { id: "TRUST", name: "Trust Wallet" },
  { id: "SAFEPAL", name: "SafePal / Rabby" },
  { id: "OKX_WALLET", name: "OKX Web3 / Binance Web3 Wallet" },
];

const INITIAL_MOCK_HISTORY: MockReceipt[] = [
  {
    id: "EPAY-TR-9041",
    direction: "ENVIADO",
    asset: "USDT",
    grossAmount: 2500,
    feeAmount: 0.0025,
    netAmount: 2499.9975,
    channelLabel: "Binance (BEP-20)",
    counterparty: "0x84c2...91eB",
    txHash: "0x91a8f3c4e2b10984d7a1123f9910e4c8a7b2210f",
    timestamp: "Hoje, 14:22",
  },
  {
    id: "EPAY-TR-9038",
    direction: "RECEBIDO",
    asset: "ECOIN",
    grossAmount: 15000,
    feeAmount: 0.015,
    netAmount: 14999.985,
    channelLabel: "MetaMask DEX Wallet",
    counterparty: "0x3f91...44aD",
    txHash: "0x42d1a0b8c3f7e8129044d2a18f33c0981b7e551a",
    timestamp: "Ontem, 19:05",
  },
  {
    id: "EPAY-TR-9032",
    direction: "ENVIADO",
    asset: "EUSD",
    grossAmount: 1000,
    feeAmount: 0.001,
    netAmount: 999.999,
    channelLabel: "Agente / Utilizador ePay",
    counterparty: "0x77b0...12cE",
    txHash: "0x7c02e4b19a5d3f8821c047e1290a88b4f1d3e902",
    timestamp: "07/12/2026",
  },
];

export default function EPayTransferPage() {
  const { address, isConnected, balances, refresh, isLoading } = useDexWallet();
  const { ecoinPriceUsd, eusdPriceUsd, usdtPriceUsd, bnbPriceUsd } =
    useEpayLiveRates("MZN");

  const [direction, setDirection] = useState<TransferDirection>("send");
  const [channel, setChannel] = useState<DestinationChannel>("CEX_EXCHANGE");
  const [selectedAsset, setSelectedAsset] = useState<AssetSymbol>("USDT");
  const [selectedExchange, setSelectedExchange] = useState<string>("BINANCE");
  const [selectedDexWallet, setSelectedDexWallet] = useState<string>("METAMASK");
  const [recipientAddress, setRecipientAddress] = useState<string>("");
  const [memoNote, setMemoNote] = useState<string>("");
  const [amountInput, setAmountInput] = useState<string>("100");
  const [copiedAddr, setCopiedAddr] = useState<boolean>(false);

  // Simulação Mock de Submissão On-Chain
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [lastSimulatedReceipt, setLastSimulatedReceipt] =
    useState<MockReceipt | null>(null);
  const [mockHistory, setMockHistory] =
    useState<MockReceipt[]>(INITIAL_MOCK_HISTORY);

  const assetsMeta: Record<
    AssetSymbol,
    {
      name: string;
      icon: string;
      priceUsd: number;
      balanceRaw: bigint;
      accent: string;
    }
  > = {
    EUSD: {
      name: "eDollar",
      icon: "/crypto/edollar.png",
      priceUsd: eusdPriceUsd,
      balanceRaw: balances.eusd,
      accent: "emerald",
    },
    USDT: {
      name: "Tether USD",
      icon: "/crypto/usdt2.png",
      priceUsd: usdtPriceUsd,
      balanceRaw: balances.usdt,
      accent: "cyan",
    },
    ECOIN: {
      name: "eCoin",
      icon: "/crypto/ecoin1.png",
      priceUsd: ecoinPriceUsd,
      balanceRaw: balances.ecoin,
      accent: "amber",
    },
    BNB: {
      name: "BNB Smart Chain",
      icon: "/crypto/bnb.png",
      priceUsd: bnbPriceUsd,
      balanceRaw: balances.bnb,
      accent: "rose",
    },
  };

  const currentAsset = assetsMeta[selectedAsset];
  const walletBalance = Number(formatUnits(currentAsset.balanceRaw, 18));

  // Taxa oficial do protocolo: 0.0001% (0.000001)
  const FEE_RATE = 0.000001; // 0.0001%
  const numericAmount = useMemo(() => {
    const parsed = parseFloat(amountInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [amountInput]);

  const feeAmount = numericAmount * FEE_RATE;
  const netAmount = Math.max(0, numericAmount - feeAmount);
  const usdEstimate = numericAmount * currentAsset.priceUsd;

  const isRecipientValid = isAddress(recipientAddress.trim());

  const handleCopyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleSimulateTransfer = async () => {
    if (numericAmount <= 0 || !isRecipientValid) return;

    setIsSimulating(true);
    setLastSimulatedReceipt(null);

    await new Promise((r) => setTimeout(r, 950));

    const channelLabel =
      channel === "CEX_EXCHANGE"
        ? SUPPORTED_EXCHANGES.find((e) => e.id === selectedExchange)?.name ||
          "Exchange CEX"
        : channel === "DEX_WALLET"
        ? DEX_WALLETS.find((d) => d.id === selectedDexWallet)?.name ||
          "Carteira DEX"
        : "Utilizador / Agente ePay";

    const cleanAddr = recipientAddress.trim();
    const shortAddr = `${cleanAddr.slice(0, 6)}...${cleanAddr.slice(-4)}`;
    const randomHex = Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");

    const newReceipt: MockReceipt = {
      id: `EPAY-TR-${Math.floor(1000 + Math.random() * 9000)}`,
      direction: "ENVIADO",
      asset: selectedAsset,
      grossAmount: numericAmount,
      feeAmount,
      netAmount,
      channelLabel,
      counterparty: shortAddr,
      txHash: `0x${randomHex}`,
      timestamp: "Agora mesmo (Simulação)",
    };

    setLastSimulatedReceipt(newReceipt);
    setMockHistory((prev) => [newReceipt, ...prev]);
    setIsSimulating(false);
  };

  return (
    <div
      translate="no"
      className="notranslate min-h-screen bg-[#020617] text-slate-100 pt-24 lg:pt-28 pb-16 px-4 sm:px-6 lg:px-10 font-sans relative overflow-x-hidden"
    >
      {/* Ambient Glows */}
      <div className="fixed -top-24 -right-20 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 -left-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-24 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        {/* TOP BAR */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#07111e]/90 border border-slate-800/90 p-5 sm:p-6 rounded-3xl backdrop-blur-xl">
          <div className="space-y-1">
            <Link
              href="/eFinancialSuite/ePay/agent"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-cyan-400 transition mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Painel ePay</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-cyan-500/15 border border-cyan-500/40 text-cyan-300">
                EPayMultiTransferRouter • Taxa 0.0001%
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-300">
                PREVIEW MOCK UI
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400">
              TRANSFERÊNCIAS ON-CHAIN, CEX & DEX
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Envie e receba <strong>EUSD, USDT, ECOIN e BNB</strong> diretamente
              para Exchanges (Binance, Bybit, OKX), Carteiras DEX ou Agentes
              ePay com taxa fixa ultrabaixa de <strong>0.0001%</strong> via
              contrato inteligente.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refresh}
              className="p-2.5 rounded-xl bg-[#040b14] border border-slate-800 text-slate-300 hover:text-cyan-400 transition cursor-pointer"
              title="Atualizar Saldos"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </button>
            <ConnectButton showBalance={false} />
          </div>
        </div>

        {/* GRID PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* COLUNA ESQUERDA: TERMINAL ENVIAR / RECEBER */}
          <div className="lg:col-span-7 bg-[#07111e]/95 border border-slate-800/90 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl">
            {/* TABS ENVIAR vs RECEBER */}
            <div className="grid grid-cols-2 gap-2 bg-[#040b14] p-1.5 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => setDirection("send")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  direction === "send"
                    ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow-lg"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Enviar Crypto</span>
              </button>

              <button
                type="button"
                onClick={() => setDirection("receive")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  direction === "receive"
                    ? "bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 shadow-lg"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Receber de Exchange / DEX</span>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {direction === "send" ? (
                <motion.div
                  key="send-tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-5"
                >
                  {/* 1. SELETOR DE CANAL DE DESTINO */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                      1. Destino da Transferência
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setChannel("CEX_EXCHANGE")}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          channel === "CEX_EXCHANGE"
                            ? "bg-amber-500/15 border-amber-400 text-white"
                            : "bg-[#040b14] border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <Building2 className="w-4 h-4 text-amber-400 mb-1.5" />
                        <span className="block text-xs font-black">
                          Exchange CEX
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Binance, Bybit, OKX
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setChannel("DEX_WALLET")}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          channel === "DEX_WALLET"
                            ? "bg-cyan-500/15 border-cyan-400 text-white"
                            : "bg-[#040b14] border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <Wallet className="w-4 h-4 text-cyan-400 mb-1.5" />
                        <span className="block text-xs font-black">
                          Carteira DEX
                        </span>
                        <span className="text-[10px] text-slate-400">
                          MetaMask, Trust, SafePal
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setChannel("EPAY_USER")}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          channel === "EPAY_USER"
                            ? "bg-emerald-500/15 border-emerald-400 text-white"
                            : "bg-[#040b14] border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <Users className="w-4 h-4 text-emerald-400 mb-1.5" />
                        <span className="block text-xs font-black">
                          Rede ePay
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Agente ou Cliente
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* PLATAFORMA ESPECÍFICA (EXCHANGE OU DEX) */}
                  {channel === "CEX_EXCHANGE" && (
                    <div className="bg-[#040b14] border border-amber-500/25 rounded-2xl p-3.5 space-y-2.5">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-amber-400">
                        Selecione a Exchange de Destino (Rede BSC / BEP-20)
                      </label>
                      <select
                        value={selectedExchange}
                        onChange={(e) => setSelectedExchange(e.target.value)}
                        className="w-full h-11 bg-[#0b1726] border border-slate-800 rounded-xl px-3 text-xs font-bold text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                      >
                        {SUPPORTED_EXCHANGES.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name} — {ex.tag}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>
                          Certifique-se de que o endereço copiado da Exchange
                          está na rede <strong>BNB Smart Chain (BEP-20)</strong>.
                        </span>
                      </p>
                    </div>
                  )}

                  {channel === "DEX_WALLET" && (
                    <div className="bg-[#040b14] border border-cyan-500/25 rounded-2xl p-3.5 space-y-2">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-cyan-400">
                        Carteira Web3 / DEX de Destino
                      </label>
                      <select
                        value={selectedDexWallet}
                        onChange={(e) => setSelectedDexWallet(e.target.value)}
                        className="w-full h-11 bg-[#0b1726] border border-slate-800 rounded-xl px-3 text-xs font-bold text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
                      >
                        {DEX_WALLETS.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name} (BEP-20)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* 2. SELETOR DAS 4 MOEDAS DO ECOSSISTEMA */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        2. Escolha o Ativo (Taxa 0.0001%)
                      </label>
                      <span className="text-[11px] font-mono text-slate-400">
                        Saldo:{" "}
                        <strong className="text-white">
                          {walletBalance.toFixed(
                            selectedAsset === "ECOIN" ? 2 : 4
                          )}{" "}
                          {selectedAsset}
                        </strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(Object.keys(assetsMeta) as AssetSymbol[]).map((sym) => {
                        const meta = assetsMeta[sym];
                        const active = selectedAsset === sym;
                        return (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => setSelectedAsset(sym)}
                            className={`p-3 rounded-2xl border flex items-center gap-2.5 transition cursor-pointer ${
                              active
                                ? "bg-emerald-500/15 border-emerald-400 text-white shadow-md"
                                : "bg-[#040b14] border-slate-800 text-slate-400 hover:border-slate-700"
                            }`}
                          >
                            <Image
                              src={meta.icon}
                              alt={sym}
                              width={26}
                              height={26}
                              className="rounded-full"
                            />
                            <div className="text-left">
                              <span className="block text-xs font-black">
                                {sym}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                ${meta.priceUsd.toFixed(sym === "ECOIN" ? 5 : 2)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. ENDEREÇO DE DESTINO */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                        3. Endereço de Destino BEP-20 (0x...)
                      </label>
                      <input
                        type="text"
                        value={recipientAddress}
                        onChange={(e) => setRecipientAddress(e.target.value)}
                        placeholder="Cole o endereço 0x... da Binance, carteira DEX ou utilizador"
                        className="w-full h-12 bg-[#0b1726] border border-slate-800 rounded-xl px-4 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      {recipientAddress.trim().length > 0 &&
                        !isRecipientValid && (
                          <p className="text-[11px] text-rose-400 font-bold mt-1.5 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Endereço EVM/BSC inválido.</span>
                          </p>
                        )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                        Referência / Nota On-Chain (Opcional)
                      </label>
                      <input
                        type="text"
                        value={memoNote}
                        onChange={(e) => setMemoNote(e.target.value)}
                        placeholder="Ex: Liquidação Binance Spot / Reposição Agente"
                        className="w-full h-10 bg-[#040b14] border border-slate-800 rounded-xl px-3.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-slate-600"
                      />
                    </div>
                  </div>

                  {/* 4. MONTANTE & BOTÕES PERCENTUAIS */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        4. Montante a Transferir ({selectedAsset})
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[25, 50, 75, 100].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() =>
                              setAmountInput(
                                ((walletBalance * pct) / 100).toFixed(4)
                              )
                            }
                            className="px-2 py-0.5 rounded-lg bg-[#040b14] border border-slate-800 hover:border-cyan-400 text-[10px] font-bold text-slate-300 cursor-pointer"
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="w-full h-14 bg-[#0b1726] border border-slate-800 rounded-2xl px-4 pr-24 text-xl font-black font-mono text-white focus:outline-none focus:border-emerald-400"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-emerald-400">
                        {selectedAsset}
                      </span>
                    </div>
                  </div>

                  {/* RESUMO DA TAXA 0.0001% */}
                  <div className="bg-[#040b14] border border-emerald-500/25 rounded-2xl p-4 space-y-2.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Valor Bruto ({selectedAsset}):</span>
                      <span className="font-mono font-bold text-white">
                        {numericAmount.toFixed(6)} {selectedAsset} (≈ $
                        {usdEstimate.toFixed(2)})
                      </span>
                    </div>
                    <div className="flex justify-between text-amber-300">
                      <span>Taxa Inteligente ePay (0.0001%):</span>
                      <span className="font-mono font-bold">
                        {feeAmount.toFixed(8)} {selectedAsset}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-black text-emerald-400">
                      <span>Valor Líquido Recebido:</span>
                      <span className="font-mono">
                        {netAmount.toFixed(6)} {selectedAsset}
                      </span>
                    </div>
                  </div>

                  {/* BOTÃO DE SIMULAÇÃO */}
                  <button
                    type="button"
                    disabled={
                      isSimulating || numericAmount <= 0 || !isRecipientValid
                    }
                    onClick={handleSimulateTransfer}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-cyan-500 via-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isSimulating
                        ? "Simulando Roteamento On-Chain..."
                        : `Simular Envio de ${numericAmount.toFixed(
                            2
                          )} ${selectedAsset}`}
                    </span>
                  </button>

                  {lastSimulatedReceipt && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-200 space-y-1.5">
                      <div className="flex items-center justify-between font-black text-emerald-400">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Comprovativo Mock Gerado ({lastSimulatedReceipt.id})
                        </span>
                        <span className="font-mono text-[10px]">
                          Taxa: {lastSimulatedReceipt.feeAmount.toFixed(8)}{" "}
                          {lastSimulatedReceipt.asset}
                        </span>
                      </div>
                      <p className="text-slate-300">
                        Destino:{" "}
                        <strong>{lastSimulatedReceipt.channelLabel}</strong> (
                        <code className="text-cyan-300">
                          {lastSimulatedReceipt.counterparty}
                        </code>
                        ) • Líquido:{" "}
                        <strong>
                          {lastSimulatedReceipt.netAmount.toFixed(6)}{" "}
                          {lastSimulatedReceipt.asset}
                        </strong>
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                /* ABA RECEBER DE EXCHANGES / CARTEIRAS DEX */
                <motion.div
                  key="receive-tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-5"
                >
                  <div className="bg-[#040b14] border border-emerald-500/30 rounded-3xl p-6 text-center space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-black text-emerald-300">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>REDE DE DEPÓSITO: BNB SMART CHAIN (BEP-20)</span>
                    </div>

                    <div className="mx-auto w-fit p-4 bg-white rounded-2xl shadow-xl">
                      <QRCodeCanvas
                        value={
                          address ||
                          "0x0000000000000000000000000000000000000000"
                        }
                        size={176}
                        level="H"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                        Seu Endereço Oficial para Receber (Binance, Bybit, OKX,
                        DEX)
                      </span>
                      <div className="flex items-center justify-between gap-2 bg-[#0b1726] border border-slate-800 rounded-xl px-3.5 py-3">
                        <code className="text-xs font-mono text-emerald-300 truncate">
                          {isConnected && address
                            ? address
                            : "Conecte a sua carteira para gerar o endereço"}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyAddress}
                          disabled={!address}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold shrink-0 cursor-pointer"
                        >
                          {copiedAddr ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                      {(["EUSD", "USDT", "ECOIN", "BNB"] as AssetSymbol[]).map(
                        (sym) => (
                          <div
                            key={sym}
                            className="p-2.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-black text-slate-200"
                          >
                            {sym} • BEP-20
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* COLUNA DIREITA: EXCHANGES COMPATÍVEIS & HISTÓRICO MOCK */}
          <div className="lg:col-span-5 space-y-6">
            {/* CARD DE INTEGRAÇÃO CEX & DEX */}
            <div className="bg-[#07111e]/90 border border-amber-500/25 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
                <Sparkles className="w-4 h-4" />
                <span>Pontes Diretas CEX & DEX (BEP-20)</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                O contrato <strong>EPayMultiTransferRouter</strong> valida e
                regista recibos auditáveis on-chain com taxa fixa de{" "}
                <strong className="text-emerald-400">0.0001%</strong> para
                qualquer saque ou depósito envolvendo Exchanges globais ou
                carteiras Web3.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {SUPPORTED_EXCHANGES.slice(0, 4).map((ex) => (
                  <div
                    key={ex.id}
                    className="p-2.5 rounded-xl bg-[#040b14] border border-slate-800 text-[11px] font-bold text-slate-300"
                  >
                    ✓ {ex.name}
                  </div>
                ))}
              </div>
            </div>

            {/* HISTÓRICO RECENTE (MOCK) */}
            <div className="bg-[#07111e]/90 border border-slate-800/90 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Últimas Transferências (Mock)
                </span>
                <span className="text-[10px] font-mono text-cyan-400">
                  Taxa 0.0001%
                </span>
              </div>

              <div className="space-y-2.5">
                {mockHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#040b14] border border-slate-800/90 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          item.direction === "ENVIADO"
                            ? "bg-cyan-500/15 text-cyan-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {item.direction} • {item.asset}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {item.timestamp}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">
                        {item.channelLabel}
                      </span>
                      <span className="font-mono font-black text-emerald-400">
                        {item.netAmount.toFixed(4)} {item.asset}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>Taxa: {item.feeAmount.toFixed(6)}</span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        {item.counterparty}
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Liquidação não-custodial protegida por Smart Contract.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}