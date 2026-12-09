"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import {
  useEpayAgentSystem,
  EpayAssetSymbol,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  ArrowLeft,
  Check,
  Copy,
  QrCode,
  Receipt,
  ShieldCheck,
  Store,
} from "lucide-react";

const FIAT_CURRENCIES = currencies.filter(
  (c) => !["BTC", "ETH", "BNB", "USDT", "E-COIN"].includes(c.code)
);

export default function EpayMerchantPage() {
  const { address, isConnected } = useAccount();
  const { tokenStatuses } = useEpayAgentSystem();

  const [storeName, setStoreName] = useState("");
  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [selectedAsset, setSelectedAsset] = useState<EpayAssetSymbol>("EUSD");
  const [fiatAmount, setFiatAmount] = useState("");
  const [invoiceMemo, setInvoiceMemo] = useState("");
  const [copied, setCopied] = useState(false);

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  const assetPriceUsd = useMemo(() => {
    if (selectedAsset === "EUSD") return eusdPriceUsd;
    if (selectedAsset === "USDT") return usdtPriceUsd;
    if (selectedAsset === "ECOIN") return ecoinPriceUsd;
    return bnbPriceUsd;
  }, [selectedAsset, eusdPriceUsd, usdtPriceUsd, ecoinPriceUsd, bnbPriceUsd]);

  const parsedFiat = Number(fiatAmount) || 0;
  const usdEquivalent = fiatPerUsd > 0 ? parsedFiat / fiatPerUsd : 0;
  const cryptoToReceive =
    assetPriceUsd > 0 ? usdEquivalent / assetPriceUsd : 0;

  const paymentPayload = useMemo(() => {
    if (!address || cryptoToReceive <= 0) return "";
    const params = new URLSearchParams({
      to: address,
      asset: selectedAsset,
      amount: cryptoToReceive.toFixed(selectedAsset === "ECOIN" ? 2 : 6),
      fiat: `${parsedFiat.toFixed(2)} ${fiatCurrency}`,
      ...(storeName.trim() ? { merchant: storeName.trim() } : {}),
      ...(invoiceMemo.trim() ? { memo: invoiceMemo.trim() } : {}),
    });
    return `https://efinance.edenkingdom.org/ePay/pay?${params.toString()}`;
  }, [
    address,
    cryptoToReceive,
    selectedAsset,
    parsedFiat,
    fiatCurrency,
    storeName,
    invoiceMemo,
  ]);

  const qrImageUrl = paymentPayload
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&bgcolor=07111e&color=10b981&data=${encodeURIComponent(
        paymentPayload
      )}`
    : "";

  const handleCopyPayload = () => {
    if (!paymentPayload) return;
    navigator.clipboard.writeText(paymentPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const assets: { id: EpayAssetSymbol; label: string; icon: string }[] = [
    { id: "EUSD", label: "eDollar", icon: "/crypto/edollar.png" },
    { id: "USDT", label: "USDT", icon: "/crypto/usdt2.png" },
    { id: "ECOIN", label: "eCoin", icon: "/crypto/ecoin1.png" },
    { id: "BNB", label: "BNB", icon: "/crypto/bnb.png" },
  ];

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      {/* Top Bar */}
      <div className="w-full max-w-5xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/eFinancialSuite/ePay"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à ePay Suite</span>
        </Link>
        <ConnectButton showBalance={false} />
      </div>

      {/* Assinatura Visual ePay Suite */}
      <div className="w-full max-w-5xl mb-8">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex items-center gap-1">
            <span className="w-2 h-5 rounded-sm bg-red-500" />
            <span className="w-2 h-5 rounded-sm bg-amber-500" />
            <span className="w-2 h-5 rounded-sm bg-emerald-500" />
          </div>
          <span className="text-xs font-black tracking-widest uppercase text-amber-400">
            ePay Merchant POS • BNB Smart Chain
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          Merchant <span className="text-amber-400">ePay</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Receba pagamentos instantâneos via QR Code no seu estabelecimento com
          conversão automática da moeda local para ativos digitais.
        </p>
      </div>

      {/* Grid Principal POS */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Coluna Esquerda: Configuração da Cobrança */}
        <div className="lg:col-span-7 rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider">
            <Store className="w-4 h-4" />
            <span>Terminal de Cobrança Comercial</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                Nome do Estabelecimento
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Ex: Eden Store Beira"
                className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                Referência / Fatura (Opcional)
              </label>
              <input
                type="text"
                value={invoiceMemo}
                onChange={(e) => setInvoiceMemo(e.target.value)}
                placeholder="Ex: Pedido #1042"
                className="w-full h-11 px-3.5 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
              Moeda Local da Venda
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <CurrencyDropdown
                value={fiatCurrency}
                onChange={setFiatCurrency}
              />
              <span className="text-xs font-bold text-slate-400">
                {loadingRates
                  ? "Atualizando câmbio..."
                  : `1 USD = ${fiatPerUsd.toFixed(2)} ${fiatCurrency}`}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
              Valor a Cobrar ({fiatCurrency})
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                min="0"
                value={fiatAmount}
                onChange={(e) => setFiatAmount(e.target.value)}
                placeholder="Ex: 1500"
                className="w-full h-12 px-4 pr-16 rounded-xl bg-[#0b1726] border border-slate-800 text-base font-black text-amber-400 placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
                {fiatCurrency}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Ativo de Liquidação na Carteira Merchant
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {assets.map((asset) => {
                const active = selectedAsset === asset.id;
                const enabled = tokenStatuses[asset.id];
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelectedAsset(asset.id)}
                    className={`p-3 rounded-xl border flex items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? "bg-amber-500/15 border-amber-400 text-amber-300"
                        : "bg-[#0b1726] border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <img
                      src={asset.icon}
                      alt={asset.label}
                      className="w-6 h-6 rounded-full object-contain bg-black/40 p-0.5"
                    />
                    <div className="text-left min-w-0">
                      <div className="text-xs font-black truncate">
                        {asset.label}
                      </div>
                      <div
                        className={`text-[9px] font-bold ${
                          enabled ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {enabled ? "Ativa" : "Pausada"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Coluna Direita: QR Code de Pagamento Instantâneo */}
        <div className="lg:col-span-5 rounded-3xl bg-[#07111e] border border-slate-800/90 p-6 sm:p-8 flex flex-col justify-between items-center text-center shadow-2xl space-y-5">
          <div className="w-full flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <QrCode className="w-3.5 h-3.5" />
              QR Code ePay Checkout
            </span>
            <span>USD ${usdEquivalent.toFixed(2)}</span>
          </div>

          {!isConnected ? (
            <div className="py-10 space-y-4">
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Conecte a carteira receptora do comerciante para gerar o QR Code
                de cobrança instantânea.
              </p>
              <div className="flex justify-center">
                <ConnectButton />
              </div>
            </div>
          ) : cryptoToReceive <= 0 ? (
            <div className="py-12 px-4 rounded-2xl bg-[#040b14] border border-dashed border-slate-800 w-full">
              <Receipt className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400">
                Informe o valor em {fiatCurrency} para gerar o código QR de
                recebimento.
              </p>
            </div>
          ) : (
            <div className="w-full space-y-4">
              <div className="p-4 rounded-2xl bg-[#040b14] border border-emerald-500/30 inline-block mx-auto">
                <img
                  src={qrImageUrl}
                  alt="ePay Merchant QR Code"
                  className="w-48 h-48 mx-auto rounded-xl"
                />
              </div>

              <div>
                <div className="text-xs text-slate-400">Total a Pagar</div>
                <div className="text-2xl font-black text-emerald-400">
                  {cryptoToReceive.toFixed(selectedAsset === "ECOIN" ? 2 : 4)}{" "}
                  {selectedAsset}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Equivalente a {parsedFiat.toFixed(2)} {fiatCurrency}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Link de Pagamento Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar Link de Cobrança ePay</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="w-full pt-3 border-t border-slate-800/80 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Liquidação direta peer-to-merchant na BSC Mainnet</span>
          </div>
        </div>
      </div>
    </main>
  );
}