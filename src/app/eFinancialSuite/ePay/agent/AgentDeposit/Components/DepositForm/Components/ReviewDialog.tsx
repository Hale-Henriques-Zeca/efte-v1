"use client";

import { FileDown, Loader2, ShieldCheck } from "lucide-react";

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isPending: boolean;
  stepStatus: string;
  txHash?: string | null;
  data: {
    fiatCurrency: string;
    localBankingMethod: string;
    asset: string;
    clientCode: string;
    clientWallet: string;
    localAmount: number;
    usdEquivalent: number;
    cryptoGross: number;
    clientNetCrypto: number;
    agentCommissionUsd: number;
  };
}

export default function ReviewDialog({
  isOpen,
  onClose,
  onConfirm,
  isPending,
  stepStatus,
  txHash,
  data,
}: ReviewDialogProps) {
  if (!isOpen) return null;

  const decimals = data.asset === "ECOIN" ? 2 : 4;
  const protocolFeeCrypto = data.cryptoGross * 0.1;

  const handleDownloadAgentDepositPdf = () => {
    const receiptId = `EPAY-AGT-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toLocaleString("pt-PT");

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8" />
        <title>Recibo de Depósito Agente ePay - ${receiptId}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
          .card { max-width: 620px; margin: 0 auto; background: #ffffff; border: 2px solid #10b981; border-radius: 16px; padding: 28px; }
          .bar { display: flex; gap: 6px; margin-bottom: 12px; }
          .bar span { height: 6px; flex: 1; border-radius: 4px; }
          .title { font-size: 20px; font-weight: 900; margin: 0; color: #020617; }
          .sub { font-size: 11px; color: #059669; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
          .meta { display: flex; justify-content: space-between; font-size: 11px; color: #475569; margin: 16px 0; padding-bottom: 12px; border-bottom: 1px dashed #cbd5e1; }
          .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; border-bottom: 1px solid #f1f5f9; }
          .row span:first-child { color: #64748b; }
          .row span:last-child { font-weight: 700; color: #0f172a; }
          .total { display: flex; justify-content: space-between; padding: 14px; margin-top: 14px; background: #ecfdf5; border: 1px solid #10b981; border-radius: 10px; font-size: 15px; font-weight: 900; color: #065f46; }
          .note { margin-top: 18px; font-size: 11px; color: #475569; background: #f1f5f9; padding: 12px; border-radius: 8px; word-break: break-all; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="bar">
            <span style="background:#10b981"></span>
            <span style="background:#f59e0b"></span>
            <span style="background:#ef4444"></span>
          </div>
          <h1 class="title">RECIBO OFICIAL DE DEPÓSITO AO CLIENTE ePay</h1>
          <div class="sub">Terminal de Agente Credenciado • BNB Smart Chain</div>
          <div class="meta">
            <span><strong>Recibo:</strong> ${receiptId}</span>
            <span><strong>Data:</strong> ${timestamp}</span>
          </div>
          ${
            data.clientCode
              ? `<div class="row"><span>Código do Cliente</span><span>${data.clientCode}</span></div>`
              : ""
          }
          <div class="row"><span>Carteira do Cliente</span><span style="font-family:monospace;font-size:11px">${
            data.clientWallet
          }</span></div>
          <div class="row"><span>Canal Local Recebido</span><span>${
            data.localBankingMethod
          }</span></div>
          <div class="row"><span>Valor Local Recebido</span><span>${data.localAmount.toFixed(
            2
          )} ${data.fiatCurrency} ($${data.usdEquivalent.toFixed(
      2
    )} USD)</span></div>
          <div class="row"><span>Taxa de Protocolo On-Chain (10%)</span><span>-${protocolFeeCrypto.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="row"><span>Comissão Instantânea do Agente (5%)</span><span>+$${data.agentCommissionUsd.toFixed(
            4
          )} USD</span></div>
          <div class="total">
            <span>Creditado ao Cliente (90%)</span>
            <span>${data.clientNetCrypto.toFixed(decimals)} ${data.asset}</span>
          </div>
          <div class="note">
            <strong>Status On-Chain:</strong> ${
              txHash ? `Confirmado • TX: ${txHash}` : "Pré-Assinatura On-Chain"
            }
          </div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=760,height=840");
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#07111e] border border-emerald-500/35 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
        <div className="text-center border-b border-slate-800 pb-3">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Assinatura On-Chain EPayAgentSystem</span>
          </div>
          <h3 className="text-lg font-black text-white">
            CONFIRMAR DEPÓSITO AO CLIENTE
          </h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Carteira do Cliente</span>
            <span className="font-mono text-emerald-300">
              {data.clientWallet
                ? `${data.clientWallet.slice(0, 6)}...${data.clientWallet.slice(
                    -4
                  )}`
                : "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Canal Local Recebido</span>
            <span className="font-bold text-amber-300">
              {data.localBankingMethod}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Valor Local</span>
            <span className="font-bold text-white">
              {data.localAmount.toFixed(2)} {data.fiatCurrency} ($
              {data.usdEquivalent.toFixed(2)})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Sua Comissão (5%)</span>
            <span className="font-bold text-emerald-400">
              +${data.agentCommissionUsd.toFixed(4)} USD
            </span>
          </div>
          <hr className="border-slate-800" />
          <div className="flex justify-between text-sm font-black pt-1">
            <span className="text-white">Cliente Recebe (90%)</span>
            <span className="text-emerald-400">
              {data.clientNetCrypto.toFixed(decimals)} {data.asset}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadAgentDepositPdf}
          className="w-full h-10 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>Baixar Recibo em PDF</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="h-11 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className="h-11 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-black rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{stepStatus || "Assinando..."}</span>
              </>
            ) : (
              <span>Confirmar Depósito</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}