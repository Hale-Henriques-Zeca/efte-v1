"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  Check,
  Copy,
  Download,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface ClientQrPassportProps {
  selectedAsset?: string;
  localAmount?: number;
  fiatCurrency?: string;
}

export default function ClientQrPassport({
  selectedAsset,
  localAmount,
  fiatCurrency,
}: ClientQrPassportProps) {
  const { address, isConnected } = useAccount();
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Payload limpo com endereço blockchain pronto para leitura instantânea pelo scanner do Agente
  const qrPayload = address ? address : "";

  const qrImageUrl = qrPayload
    ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&bgcolor=040b14&color=10b981&data=${encodeURIComponent(
        qrPayload
      )}`
    : "";

  const handleCopyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = async () => {
    if (!qrImageUrl || !address) return;
    setDownloading(true);
    try {
      const response = await fetch(qrImageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `ePay-Wallet-QR-${address.slice(0, 6)}-${address.slice(
        -4
      )}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(qrImageUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-[#081526] to-[#040b14] border border-emerald-500/30 p-5 sm:p-6 shadow-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">
              Passe QR de Recebimento ePay
            </h3>
            <p className="text-[10px] text-slate-400">
              Mostre ao Agente para preenchimento automático
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-black text-emerald-400">
          BSC Mainnet
        </span>
      </div>

      {!isConnected || !address ? (
        <div className="py-8 px-4 rounded-2xl bg-[#030811] border border-dashed border-slate-800 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
          <div className="space-y-1">
            <p className="text-xs font-black text-white">
              Conecte a sua carteira para gerar o seu QR Code
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
              O Agente ePay fará o scan deste código para enviar eDollar, USDT,
              eCoin ou BNB direto para si.
            </p>
          </div>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Moldura Tricolor ePay ao redor do QR Code */}
          <div className="relative mx-auto w-fit p-3 rounded-2xl bg-[#040b14] border-2 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
            <img
              src={qrImageUrl}
              alt="QR Code Carteira ePay"
              className="w-48 h-48 sm:w-52 sm:h-52 rounded-xl object-contain"
            />
          </div>

          {/* Endereço On-Chain completo */}
          <div className="p-3 rounded-xl bg-[#030811] border border-slate-800/90 text-center space-y-1">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block">
              Endereço Blockchain do Cliente (BEP-20)
            </span>
            <p className="text-[11px] sm:text-xs font-mono font-bold text-emerald-400 break-all">
              {address}
            </p>
            {localAmount && localAmount > 0 && selectedAsset && fiatCurrency && (
              <p className="text-[10px] text-amber-400 font-bold pt-1">
                Simulação ativa: {localAmount.toFixed(2)} {fiatCurrency} →{" "}
                {selectedAsset}
              </p>
            )}
          </div>

          {/* Botões: Baixar QR Code + Copiar Endereço */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={downloading}
              className="h-11 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{downloading ? "Baixando..." : "Baixar QR Code"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="h-11 px-3 rounded-xl bg-[#0b1726] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Copiar 0x...</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              Compatível com a câmara e upload do Terminal de Agente ePay
            </span>
          </div>
        </div>
      )}
    </div>
  );
}