"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { isAddress } from "viem";
import { DexWalletProvider } from "@/contexts/DexWalletContext";
import { getLocalBankingMethods } from "@/data/localBankingMethods";
import {
  useEpayAgentSystem,
  EpayAssetSymbol,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import type { DepositReceiptData } from "./Components";
import DesktopAgentDeposit, {
  AgentDepositViewProps,
} from "./Desktop/DesktopAgentDeposit";
import MobileAgentDeposit from "./Mobile/MobileAgentDeposit";

function AgentDepositController() {
  const { address, isConnected } = useAccount();
  const {
    executeAgentDepositToClient,
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
    isPending,
    stepStatus,
  } = useEpayAgentSystem();

  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [localBankingMethod, setLocalBankingMethod] = useState(
    "Dinheiro Físico (Balcão Agente)"
  );
  const [selectedAsset, setSelectedAsset] = useState<EpayAssetSymbol>("EUSD");
  const [clientCode, setClientCode] = useState("");
  const [clientWallet, setClientWallet] = useState("");
  const [localAmount, setLocalAmount] = useState("");
  const [isOpenReview, setIsOpenReview] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<DepositReceiptData | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (loadingTokenStatuses) return;
    if (!tokenStatuses[selectedAsset]) {
      const order: EpayAssetSymbol[] = ["EUSD", "USDT", "ECOIN", "BNB"];
      const firstActive = order.find((sym) => tokenStatuses[sym]);
      if (firstActive) setSelectedAsset(firstActive);
    }
  }, [tokenStatuses, loadingTokenStatuses, selectedAsset]);

  const isSelectedAssetEnabled = tokenStatuses[selectedAsset];
  const anyAssetEnabled = Object.values(tokenStatuses).some(Boolean);

  const countryRailsSummary = useMemo(() => {
    const rails = getLocalBankingMethods(fiatCurrency);
    return rails.map((r) => r.label).join(", ");
  }, [fiatCurrency]);

  const {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd,
    fiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  const pricesUsd = useMemo(
    () => ({
      EUSD: eusdPriceUsd,
      USDT: usdtPriceUsd,
      ECOIN: ecoinPriceUsd,
      BNB: bnbPriceUsd,
    }),
    [eusdPriceUsd, usdtPriceUsd, ecoinPriceUsd, bnbPriceUsd]
  );

  const assetPriceUsd = pricesUsd[selectedAsset];
  const parsedLocal = Number(localAmount) || 0;
  const usdEquivalent = fiatPerUsd > 0 ? parsedLocal / fiatPerUsd : 0;
  const cryptoGross = assetPriceUsd > 0 ? usdEquivalent / assetPriceUsd : 0;
  const clientNetCrypto = cryptoGross * 0.9;
  const agentCommissionUsd = usdEquivalent * 0.05;

  const handleConfirmAgentDeposit = async () => {
    setErrorMsg(null);
    setTxHash(null);

    try {
      if (!isConnected || !address) {
        throw new Error(
          "Conecte a carteira do Agente para executar o depósito."
        );
      }
      if (!isSelectedAssetEnabled) {
        throw new Error(
          `A moeda ${selectedAsset} está pausada no contrato EPayAgentSystem. Selecione outra moeda ativa.`
        );
      }

      const targetWallet = clientWallet.trim();
      if (!isAddress(targetWallet)) {
        throw new Error(
          "Busque o código do cliente, escaneie o QR Code ou insira a carteira 0x... válida."
        );
      }
      if (cryptoGross <= 0) {
        throw new Error("Informe um valor válido em moeda local.");
      }

      const res = await executeAgentDepositToClient({
        clientAddress: targetWallet as `0x${string}`,
        asset: selectedAsset,
        usdAmount: cryptoGross.toFixed(6),
      });

      // Congela os dados reais da transação antes de limpar o formulário
      setLastReceipt({
        operationType: "DEPOSIT",
        fiatCurrency,
        localBankingMethod,
        asset: selectedAsset,
        clientCode,
        clientWallet: targetWallet,
        agentWallet: address,
        localAmount: parsedLocal,
        usdEquivalent,
        cryptoGross,
        clientNetCrypto,
        agentCommissionUsd,
        txHash: res.hash,
      });

      setTxHash(res.hash);
      setLocalAmount("");
      setIsOpenReview(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erro ao processar depósito on-chain."
      );
      setIsOpenReview(false);
    }
  };

  const viewProps: AgentDepositViewProps = {
    isConnected,
    address,
    fiatCurrency,
    setFiatCurrency,
    localBankingMethod,
    setLocalBankingMethod,
    selectedAsset,
    setSelectedAsset,
    clientCode,
    setClientCode,
    clientWallet,
    setClientWallet,
    localAmount,
    setLocalAmount,
    isOpenReview,
    setIsOpenReview,
    txHash,
    lastReceipt,
    errorMsg,
    setErrorMsg,
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
    isPending,
    stepStatus,
    pricesUsd,
    assetPriceUsd,
    fiatPerUsd,
    loadingRates,
    countryRailsSummary,
    parsedLocal,
    usdEquivalent,
    cryptoGross,
    clientNetCrypto,
    agentCommissionUsd,
    isSelectedAssetEnabled,
    anyAssetEnabled,
    handleConfirmAgentDeposit,
  };

  return (
    <>
      <div className="hidden lg:block">
        <DesktopAgentDeposit {...viewProps} />
      </div>
      <div className="block lg:hidden">
        <MobileAgentDeposit {...viewProps} />
      </div>
    </>
  );
}

export default function DepositForm() {
  return (
    <DexWalletProvider>
      <AgentDepositController />
    </DexWalletProvider>
  );
}