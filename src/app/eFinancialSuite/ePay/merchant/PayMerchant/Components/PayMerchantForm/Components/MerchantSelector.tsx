"use client";

import { useEffect, useState } from "react";
import { isAddress } from "viem";
import { createClient } from "@supabase/supabase-js";
import ReferralQRScanner from "@/components/EdenKingDomReferralSystem/ReferralQRScanner";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  QrCode,
  Search,
  Store,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface ResolvedEpayMerchant {
  merchant_code: string;
  trading_name: string;
  owner_name: string;
  category: string;
  phone: string;
  city: string;
  province: string;
  address?: string;
  wallet_address: string;
  is_active: boolean;
}

interface MerchantSelectorProps {
  value: string;
  onChange: (val: string) => void;
  onMerchantResolved?: (merchant: ResolvedEpayMerchant | null) => void;
}

export default function MerchantSelector({
  value,
  onChange,
  onMerchantResolved,
}: MerchantSelectorProps) {
  const [merchantWallet, setMerchantWallet] = useState("");
  const [merchant, setMerchant] = useState<ResolvedEpayMerchant | null>(null);
  const [resolving, setResolving] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchMerchantRecord = async (params: {
    code?: string;
    wallet?: string;
  }): Promise<ResolvedEpayMerchant | null> => {
    if (params.wallet && isAddress(params.wallet)) {
      const { data } = await supabase
        .from("epay_merchants")
        .select(
          "merchant_code, trading_name, owner_name, category, phone, city, province, address, wallet_address, is_active"
        )
        .ilike("wallet_address", params.wallet)
        .eq("is_active", true)
        .maybeSingle();

      if (data && isAddress(data.wallet_address)) {
        return data as ResolvedEpayMerchant;
      }
    }

    if (params.code) {
      // 1. Busca exata por merchant_code (ex: "Crypto")
      const { data: byCode } = await supabase
        .from("epay_merchants")
        .select(
          "merchant_code, trading_name, owner_name, category, phone, city, province, address, wallet_address, is_active"
        )
        .ilike("merchant_code", params.code)
        .eq("is_active", true)
        .maybeSingle();

      if (byCode && isAddress(byCode.wallet_address)) {
        return byCode as ResolvedEpayMerchant;
      }

      // 2. Busca parcial por nome comercial do estabelecimento
      const { data: byName } = await supabase
        .from("epay_merchants")
        .select(
          "merchant_code, trading_name, owner_name, category, phone, city, province, address, wallet_address, is_active"
        )
        .ilike("trading_name", `%${params.code}%`)
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();

      if (byName && isAddress(byName.wallet_address)) {
        return byName as ResolvedEpayMerchant;
      }
    }

    return null;
  };

  useEffect(() => {
    const initial = value.trim();
    if (initial && !merchant && !merchantWallet && !resolving) {
      void executeSearch(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearResolvedState = () => {
    setMerchant(null);
    setMerchantWallet("");
    setErrorMsg(null);
    onMerchantResolved?.(null);
  };

  const executeSearch = async (rawInput?: string) => {
    const query = (rawInput ?? value).trim();
    if (!query) return;

    setErrorMsg(null);
    setMerchant(null);
    onMerchantResolved?.(null);
    setResolving(true);

    try {
      if (isAddress(query)) {
        setMerchantWallet(query);
        const foundByWallet = await fetchMerchantRecord({ wallet: query });
        if (foundByWallet) {
          setMerchant(foundByWallet);
          onMerchantResolved?.(foundByWallet);
        } else {
          // Permite pagar mesmo a uma carteira 0x válida ainda não listada, se o utilizador confirmar
          const directMerchant: ResolvedEpayMerchant = {
            merchant_code: "CARTEIRA DIRETA",
            trading_name: "Estabelecimento Web3",
            owner_name: "Comerciante BSC",
            category: "Pagamento Direto",
            phone: "",
            city: "BNB Smart Chain",
            province: "",
            wallet_address: query,
            is_active: true,
          };
          setMerchant(directMerchant);
          onMerchantResolved?.(directMerchant);
        }
        return;
      }

      const foundMerchant = await fetchMerchantRecord({ code: query });

      if (foundMerchant && isAddress(foundMerchant.wallet_address)) {
        setMerchantWallet(foundMerchant.wallet_address);
        setMerchant(foundMerchant);
        onMerchantResolved?.(foundMerchant);
        return;
      }

      setMerchantWallet("");
      setErrorMsg(
        `Comerciante "${query}" não encontrado no diretório ePay Merchant. Verifique o Código Comercial (ex: Crypto) ou insira o endereço 0x.`
      );
    } catch {
      setMerchantWallet("");
      setErrorMsg("Erro ao consultar o estabelecimento comercial.");
    } finally {
      setResolving(false);
    }
  };

  const handleManualWalletChange = async (nextWallet: string) => {
    const clean = nextWallet.trim();
    setMerchantWallet(nextWallet);
    setErrorMsg(null);

    if (!isAddress(clean)) {
      setMerchant(null);
      onMerchantResolved?.(null);
      return;
    }

    setResolving(true);
    try {
      const found = await fetchMerchantRecord({ wallet: clean });
      if (found) {
        setMerchant(found);
        onMerchantResolved?.(found);
      } else {
        const directMerchant: ResolvedEpayMerchant = {
          merchant_code: "CARTEIRA DIRETA",
          trading_name: "Estabelecimento Web3",
          owner_name: "Comerciante BSC",
          category: "Pagamento Direto",
          phone: "",
          city: "BNB Smart Chain",
          province: "",
          wallet_address: clean,
          is_active: true,
        };
        setMerchant(directMerchant);
        onMerchantResolved?.(directMerchant);
      }
    } finally {
      setResolving(false);
    }
  };

  const handleQrScanned = async (scannedValue: string) => {
    setShowScanner(false);
    setErrorMsg(null);

    const clean = scannedValue.trim();

    if (isAddress(clean)) {
      await handleManualWalletChange(clean);
      return;
    }

    try {
      const url = new URL(clean);
      const walletParam = url.searchParams.get("wallet") || url.searchParams.get("ref");
      const codeParam =
        url.searchParams.get("merchant") || url.searchParams.get("code");

      if (walletParam && isAddress(walletParam)) {
        await handleManualWalletChange(walletParam);
        return;
      }
      if (codeParam) {
        const formatted = codeParam.toUpperCase();
        onChange(formatted);
        await executeSearch(formatted);
        return;
      }
    } catch {
      const formatted = clean.toUpperCase();
      onChange(formatted);
      await executeSearch(formatted);
      return;
    }

    setErrorMsg("QR Code lido, mas não contém um endereço 0x ou Código Comercial válido.");
  };

  const hasValidBlockchainAddress = isAddress(merchantWallet.trim());

  return (
    <div className="space-y-3 rounded-2xl bg-[#040b14] border border-slate-800/80 p-4">
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
        IDENTIFICAÇÃO DO COMERCIANTE (CÓDIGO COMERCIAL, QR CODE OU CARTEIRA)
      </label>

      {/* Linha 1: Código Comercial (Ex: CRYPTO) + Botão Buscar */}
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value.toUpperCase());
            if (merchant || merchantWallet || errorMsg) {
              clearResolvedState();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void executeSearch();
            }
          }}
          placeholder="Código Comercial ou Nome da Loja (Ex: CRYPTO)"
          className="flex-1 h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-bold text-white uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="button"
          disabled={!value.trim() || resolving}
          onClick={() => void executeSearch()}
          className="px-4 h-11 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-black transition-all flex items-center gap-1.5 disabled:opacity-40 shrink-0 cursor-pointer"
        >
          {resolving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
          <span>Buscar</span>
        </button>
      </div>

      {/* Linha 2: Endereço da Carteira Blockchain do Comerciante */}
      <input
        type="text"
        value={merchantWallet}
        onChange={(e) => void handleManualWalletChange(e.target.value)}
        placeholder="Endereço da carteira do Comerciante 0x..."
        className="w-full h-11 px-4 rounded-xl bg-[#0b1726] border border-slate-800 text-xs font-mono text-emerald-300 placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
      />

      {/* Linha 3: Botão Leitor QR Code / Upload */}
      <button
        type="button"
        onClick={() => setShowScanner((prev) => !prev)}
        className="w-full h-10 rounded-xl border border-slate-700/80 bg-[#0b1726] hover:border-emerald-500/50 text-xs font-bold text-slate-300 hover:text-emerald-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <QrCode className="w-4 h-4 text-emerald-400" />
        <span>
          {showScanner
            ? "Fechar Leitor QR Code"
            : "Escanear QR Code do Estabelecimento ou Upload"}
        </span>
      </button>

      {showScanner && (
        <div className="pt-2">
          <ReferralQRScanner onScan={handleQrScanned} />
        </div>
      )}

      {/* Cartão de Confirmação do Estabelecimento Comercial */}
      {!resolving && hasValidBlockchainAddress && merchant && (
        <div className="bg-[#081322] border border-emerald-500/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-black text-emerald-300">
                {merchant.trading_name}
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-[10px] font-bold">
                {merchant.merchant_code}
              </span>
            </div>
            <div className="text-slate-400 flex items-center gap-1 text-[11px]">
              <Store className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>
                {merchant.category} • Resp.: {merchant.owner_name}
              </span>
            </div>
            {(merchant.city || merchant.phone) && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                {merchant.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    {merchant.city}
                    {merchant.province ? ` - ${merchant.province}` : ""}
                  </span>
                )}
                {merchant.phone && (
                  <span className="flex items-center gap-1 font-mono">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {merchant.phone}
                  </span>
                )}
              </div>
            )}
          </div>
          <span className="self-start sm:self-center px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold shrink-0">
            Loja Verificada
          </span>
        </div>
      )}

      {!resolving && errorMsg && (
        <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl p-2.5 flex items-center gap-2 text-[11px] text-amber-300">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}