"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAccount } from "wagmi";
import { isAddress } from "viem";
import { DexWalletProvider } from "@/contexts/DexWalletContext";
import { getLocalBankingMethods } from "@/data/localBankingMethods";
import {
  useEpayAgentSystem,
  EpayAssetSymbol,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import type { WithdrawReceiptData } from "./Components";
import { ResolvedEpayAgent } from "./Components/AgentSelector";
import DesktopWithdraw, {
  WithdrawViewProps,
} from "./Desktop/DesktopWithdraw";
import MobileWithdraw from "./Mobile/MobileWithdraw";

function WithdrawController() {
  const searchParams = useSearchParams();
  const { address, isConnected } = useAccount();

  const {
    executeClientWithdrawViaAgent,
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
  const [agentId, setAgentId] = useState("");
  const [resolvedAgent, setResolvedAgent] =
    useState<ResolvedEpayAgent | null>(null);
  const [cryptoAmount, setCryptoAmount] = useState<string>("");
  const [isOpenReview, setIsOpenReview] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<WithdrawReceiptData | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const paramId = searchParams?.get("agentId");
    if (paramId) {
      setAgentId(decodeURIComponent(paramId).toUpperCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (loadingTokenStatuses) return;
    if (!tokenStatuses[selectedAsset]) {
      const order: EpayAssetSymbol[] = ["EUSD", "USDT", "ECOIN", "BNB"];
      const firstActive = order.find((sym) => tokenStatuses[sym]);
      if (firstActive) setSelectedAsset(firstActive);
    }
  }, [tokenStatuses, loadingTokenStatuses, selectedAsset]);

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
  const numericCrypto = Number(cryptoAmount) || 0;
  const grossUsdValue = numericCrypto * assetPriceUsd;
  const grossLocalAmount = grossUsdValue * fiatPerUsd;
  const netCryptoToAgent = numericCrypto * 0.9;
  const netLocalToClient = grossLocalAmount * 0.9;

  const isSelectedAssetEnabled = tokenStatuses[selectedAsset];
  const anyAssetEnabled = Object.values(tokenStatuses).some(Boolean);
  const hasValidAgentWallet = Boolean(
    resolvedAgent && isAddress(resolvedAgent.wallet_address)
  );

  const countryRailsSummary = useMemo(() => {
    const rails = getLocalBankingMethods(fiatCurrency);
    return rails.map((r) => r.label).join(", ");
  }, [fiatCurrency]);

  const handleConfirmOnChainWithdraw = async () => {
    setErrorMsg(null);
    setTxHash(null);

    try {
      if (!isConnected || !address) {
        throw new Error(
          "Conecte a sua carteira Web3 para autorizar o levantamento."
        );
      }
      if (!resolvedAgent || !isAddress(resolvedAgent.wallet_address)) {
        throw new Error(
          "Busque o código do Agente ou escaneie o QR Code para preencher uma carteira BSC válida."
        );
      }
      if (!isSelectedAssetEnabled) {
        throw new Error(
          `A moeda ${selectedAsset} está temporariamente pausada no contrato EPayAgentSystem.`
        );
      }
      if (numericCrypto <= 0) {
        throw new Error("Informe um valor válido para levantamento.");
      }

      const res = await executeClientWithdrawViaAgent({
        agentAddress: resolvedAgent.wallet_address as `0x${string}`,
        asset: selectedAsset,
        grossCryptoAmount: numericCrypto.toFixed(6),
      });

      // Congela os dados reais da transação antes de limpar o input
      setLastReceipt({
        operationType: "WITHDRAW",
        fiatCurrency,
        localBankingMethod,
        asset: selectedAsset,
        agentId: resolvedAgent.agent_id || agentId,
        agentName: resolvedAgent.trading_name || "",
        agentPhone: resolvedAgent.phone || "",
        agentWallet: resolvedAgent.wallet_address || "",
        cryptoAmount: numericCrypto,
        usdValue: grossUsdValue,
        grossLocalAmount,
        netLocalToClient,
        txHash: res.hash,
      });

      setTxHash(res.hash);
      setCryptoAmount("");
      setIsOpenReview(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erro ao processar levantamento on-chain."
      );
      setIsOpenReview(false);
    }
  };

  const viewProps: WithdrawViewProps = {
    isConnected,
    address,
    fiatCurrency,
    setFiatCurrency,
    localBankingMethod,
    setLocalBankingMethod,
    selectedAsset,
    setSelectedAsset,
    agentId,
    setAgentId,
    resolvedAgent,
    setResolvedAgent,
    cryptoAmount,
    setCryptoAmount,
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
    numericCrypto,
    grossUsdValue,
    grossLocalAmount,
    netCryptoToAgent,
    netLocalToClient,
    isSelectedAssetEnabled,
    anyAssetEnabled,
    hasValidAgentWallet,
    handleConfirmOnChainWithdraw,
  };

  return (
    <>
      <div className="hidden lg:block">
        <DesktopWithdraw {...viewProps} />
      </div>
      <div className="block lg:hidden">
        <MobileWithdraw {...viewProps} />
      </div>
    </>
  );
}

export default function WithdrawForm() {
  return (
    <DexWalletProvider>
      <WithdrawController />
    </DexWalletProvider>
  );
}