"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAccount } from "wagmi";
import { DexWalletProvider } from "@/contexts/DexWalletContext";
import {
  useEpayAgentSystem,
  EpayAssetSymbol,
} from "@/hooks/ePayAgentSystem/useEpayAgentSystem";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import { ResolvedDepositAgent } from "./Components/AgentSelector";
import DesktopClientDeposit, {
  ClientDepositViewProps,
} from "./Desktop/DesktopClientDeposit";
import MobileClientDeposit from "./Mobile/MobileClientDeposit";

function DepositHubController() {
  const searchParams = useSearchParams();
  const { address, isConnected } = useAccount();

  const {
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
  } = useEpayAgentSystem();

  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [localBankingMethod, setLocalBankingMethod] = useState(
    "Dinheiro Físico (Balcão Agente)"
  );
  const [selectedAsset, setSelectedAsset] = useState<EpayAssetSymbol>("EUSD");
  const [agentId, setAgentId] = useState("");
  const [resolvedAgent, setResolvedAgent] =
    useState<ResolvedDepositAgent | null>(null);
  const [localAmount, setLocalAmount] = useState<string>("");
  const [isOpenReview, setIsOpenReview] = useState(false);

  useEffect(() => {
    const paramId = searchParams?.get("agentId");
    if (paramId) {
      setAgentId(decodeURIComponent(paramId).toUpperCase());
    }
  }, [searchParams]);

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
  const numericLocal = Number(localAmount) || 0;
  const usdEquivalent = fiatPerUsd > 0 ? numericLocal / fiatPerUsd : 0;
  const cryptoGross = assetPriceUsd > 0 ? usdEquivalent / assetPriceUsd : 0;
  const netCryptoToClient = cryptoGross * 0.9;

  const viewProps: ClientDepositViewProps = {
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
    localAmount,
    setLocalAmount,
    isOpenReview,
    setIsOpenReview,
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
    pricesUsd,
    assetPriceUsd,
    fiatPerUsd,
    loadingRates,
    numericLocal,
    usdEquivalent,
    cryptoGross,
    netCryptoToClient,
  };

  return (
    <>
      <div className="hidden lg:block">
        <DesktopClientDeposit {...viewProps} />
      </div>
      <div className="block lg:hidden">
        <MobileClientDeposit {...viewProps} />
      </div>
    </>
  );
}

export default function DepositForm() {
  return (
    <DexWalletProvider>
      <DepositHubController />
    </DexWalletProvider>
  );
}