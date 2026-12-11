"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAccount, usePublicClient } from "wagmi";
import { isAddress } from "viem";
import { DexWalletProvider } from "@/contexts/DexWalletContext";
import {
  useEpayMerchant,
  MerchantTokenSymbol,
} from "@/hooks/ePayMerchant/useEpayMerchant";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import {
  EPAY_MERCHANT_CONTRACTS,
  EPAY_MERCHANT_SYSTEM_ABI,
} from "@/lib/contracts/epayMerchant";
import { ResolvedEpayMerchant } from "./Components/MerchantSelector";
import DesktopPayMerchant, {
  PayMerchantViewProps,
} from "./Desktop/DesktopPayMerchant";
import MobilePayMerchant from "./Mobile/MobilePayMerchant";

export type MerchantTokenStatusMap = Record<MerchantTokenSymbol, boolean>;

function PayMerchantController() {
  const searchParams = useSearchParams();
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const {
    balances,
    simulatePayment,
    executePayMerchant,
    txPending,
    refreshAll,
  } = useEpayMerchant();

  const [fiatCurrency, setFiatCurrency] = useState("MZN");
  const [selectedAsset, setSelectedAsset] =
    useState<MerchantTokenSymbol>("EUSD");
  const [merchantCode, setMerchantCode] = useState("");
  const [resolvedMerchant, setResolvedMerchant] =
    useState<ResolvedEpayMerchant | null>(null);
  const [cryptoAmount, setCryptoAmount] = useState<string>("");
  const [referenceMemo, setReferenceMemo] = useState<string>("");
  const [isOpenReview, setIsOpenReview] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stepStatus, setStepStatus] = useState<string>("");

  const [tokenStatuses, setTokenStatuses] = useState<MerchantTokenStatusMap>({
    EUSD: true,
    USDT: true,
    ECOIN: true,
    BNB: true,
  });
  const [loadingTokenStatuses, setLoadingTokenStatuses] = useState(false);

  const refreshTokenStatuses = async () => {
    if (
      !publicClient ||
      EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM ===
        "0x0000000000000000000000000000000000000000"
    ) {
      return;
    }
    setLoadingTokenStatuses(true);
    try {
      const [usdtActive, eusdActive, ecoinActive, bnbActive] =
        (await publicClient.readContract({
          address: EPAY_MERCHANT_CONTRACTS.MERCHANT_SYSTEM,
          abi: EPAY_MERCHANT_SYSTEM_ABI,
          functionName: "getEnabledTokens",
        })) as [boolean, boolean, boolean, boolean];

      setTokenStatuses({
        USDT: usdtActive,
        EUSD: eusdActive,
        ECOIN: ecoinActive,
        BNB: bnbActive,
      });
    } catch {
      // Mantém padrão ativo caso o contrato ainda não esteja configurado
    } finally {
      setLoadingTokenStatuses(false);
    }
  };

  useEffect(() => {
    void refreshTokenStatuses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicClient]);

  useEffect(() => {
    const paramMerchant =
      searchParams?.get("merchant") || searchParams?.get("code");
    if (paramMerchant) {
      setMerchantCode(decodeURIComponent(paramMerchant).toUpperCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (loadingTokenStatuses) return;
    if (!tokenStatuses[selectedAsset]) {
      const order: MerchantTokenSymbol[] = ["EUSD", "USDT", "ECOIN", "BNB"];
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

  const sim = simulatePayment(selectedAsset, cryptoAmount);

  const assetPriceUsd = pricesUsd[selectedAsset];
  const numericCrypto = Number(cryptoAmount) || 0;
  const clientFeeCrypto = Number(sim.clientFeeFormatted) || 0;
  const totalClientDebitedCrypto = Number(sim.totalRequiredFormatted) || 0;
  const merchantFeeCrypto = Number(sim.merchantFeeFormatted) || 0;
  const merchantNetReceivedCrypto =
    Number(sim.merchantNetReceivedFormatted) || 0;
  const remainingBalanceCrypto = Number(sim.remainingAfterFormatted) || 0;
  const availableBalanceCrypto = Number(sim.availableBalanceFormatted) || 0;
  const maxPayableCrypto = Number(sim.maxPayableFormatted) || 0;

  const grossUsdValue = numericCrypto * assetPriceUsd;
  const grossLocalAmount = grossUsdValue * fiatPerUsd;

  const isSelectedAssetEnabled = tokenStatuses[selectedAsset];
  const anyAssetEnabled = Object.values(tokenStatuses).some(Boolean);
  const hasValidMerchantWallet = Boolean(
    resolvedMerchant && isAddress(resolvedMerchant.wallet_address)
  );

  const handleConfirmOnChainPayment = async () => {
    setErrorMsg(null);
    setTxHash(null);

    try {
      if (!isConnected || !address) {
        throw new Error(
          "Conecte a sua carteira Web3 para autorizar o pagamento ao comerciante."
        );
      }
      if (!resolvedMerchant || !isAddress(resolvedMerchant.wallet_address)) {
        throw new Error(
          "Busque o código do Comerciante ou escaneie o QR Code para preencher uma carteira BSC válida."
        );
      }
      if (!isSelectedAssetEnabled) {
        throw new Error(
          `A moeda ${selectedAsset} está temporariamente pausada no contrato EPayMerchantSystem.`
        );
      }
      if (!sim.canSubmit) {
        throw new Error(
          sim.warningMessage ||
            "Saldo insuficiente para cobrir o pagamento + taxa de 0.05% no restante."
        );
      }

      setStepStatus("Autorizando pagamento na blockchain...");
      await executePayMerchant(
        resolvedMerchant.wallet_address,
        selectedAsset,
        cryptoAmount,
        referenceMemo.trim() || `Paga Fácil - ${resolvedMerchant.merchant_code}`
      );

      setTxHash("confirmed");
      setCryptoAmount("");
      setReferenceMemo("");
      setIsOpenReview(false);
      await refreshAll();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erro ao processar pagamento ao comerciante."
      );
      setIsOpenReview(false);
    } finally {
      setStepStatus("");
    }
  };

  const viewProps: PayMerchantViewProps = {
    isConnected,
    address,
    fiatCurrency,
    setFiatCurrency,
    selectedAsset,
    setSelectedAsset,
    merchantCode,
    setMerchantCode,
    resolvedMerchant,
    setResolvedMerchant,
    cryptoAmount,
    setCryptoAmount,
    referenceMemo,
    setReferenceMemo,
    isOpenReview,
    setIsOpenReview,
    txHash,
    errorMsg,
    setErrorMsg,
    tokenStatuses,
    loadingTokenStatuses,
    refreshTokenStatuses,
    isPending: txPending,
    stepStatus,
    pricesUsd,
    assetPriceUsd,
    fiatPerUsd,
    loadingRates,
    balances,
    availableBalanceCrypto,
    maxPayableCrypto,
    numericCrypto,
    clientFeeCrypto,
    totalClientDebitedCrypto,
    merchantFeeCrypto,
    merchantNetReceivedCrypto,
    remainingBalanceCrypto,
    exceedsTotalWithFee: sim.exceedsTotalWithFee,
    balanceWarningMessage: sim.warningMessage,
    canSubmitPayment: sim.canSubmit,
    grossUsdValue,
    grossLocalAmount,
    isSelectedAssetEnabled,
    anyAssetEnabled,
    hasValidMerchantWallet,
    handleConfirmOnChainPayment,
  };

  return (
    <>
      <div className="hidden lg:block">
        <DesktopPayMerchant {...viewProps} />
      </div>
      <div className="block lg:hidden">
        <MobilePayMerchant {...viewProps} />
      </div>
    </>
  );
}

export default function PayMerchantForm() {
  return (
    <DexWalletProvider>
      <PayMerchantController />
    </DexWalletProvider>
  );
}