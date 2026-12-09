"use client";

import { FileDown, Loader2, ShieldAlert } from "lucide-react";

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
    agentId: string;
    agentName: string;
    agentPhone: string;
    agentWallet: string;
    cryptoAmount: number;
    usdValue: number;
    grossLocalAmount: number;
    netLocalToClient: number;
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

  const feeCrypto = data.cryptoAmount * 0.1;
  const netCryptoToAgent = data.cryptoAmount * 0.9;
  const decimals = data.asset === "ECOIN" ? 2 : 4;

  const handleDownloadWithdrawPdf = () => {
    const receiptId = `EPAY-WDR-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toLocaleString("pt-PT");

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8" />
        <title>Comprovativo de Levantamento ePay - ${receiptId}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
          .card { max-width: 620px; margin: 0 auto; background: #ffffff; border: 2px solid #e11d48; border-radius: 16px; padding: 28px; }
          .bar { display: flex; gap: 6px; margin-bottom: 12px; }
          .bar span { height: 6px; flex: 1; border-radius: 4px; }
          .title { font-size: 20px; font-weight: 900; margin: 0; color: #020617; }
          .sub { font-size: 11px; color: #e11d48; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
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
          <h1 class="title">ORDEM / COMPROVATIVO DE LEVANTAMENTO ePay</h1>
          <div class="sub">EPayAgentSystem • BNB Smart Chain</div>
          <div class="meta">
            <span><strong>Ref:</strong> ${receiptId}</span>
            <span><strong>Data:</strong> ${timestamp}</span>
          </div>
          <div class="row"><span>Agente Credenciado</span><span>${
            data.agentName || data.agentId
          }</span></div>
          <div class="row"><span>Carteira do Agente</span><span style="font-family:monospace;font-size:11px">${
            data.agentWallet
          }</span></div>
          ${
            data.agentPhone
              ? `<div class="row"><span>Contacto do Agente</span><span>${data.agentPhone}</span></div>`
              : ""
          }
          <div class="row"><span>Canal de Recebimento Local</span><span>${
            data.localBankingMethod
          }</span></div>
          <div class="row"><span>Débito da Carteira do Cliente</span><span>${data.cryptoAmount.toFixed(
            decimals
          )} ${data.asset} ($${data.usdValue.toFixed(2)})</span></div>
          <div class="row"><span>Taxa de Protocolo On-Chain (10%)</span><span>-${feeCrypto.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="row"><span>Líquido Enviado ao Agente (90%)</span><span>${netCryptoToAgent.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="total">
            <span>Valor a Receber (${data.localBankingMethod})</span>
            <span>${data.netLocalToClient.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} ${data.fiatCurrency}</span>
          </div>
          <div class="note">
            <strong>Status On-Chain:</strong> ${
              txHash ? `Liquidado • TX: ${txHash}` : "Pré-Assinatura On-Chain"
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
      <div className="bg-[#07111e] border border-rose-500/35 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
        <div className="text-center border-b border-slate-800 pb-3">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-rose-400 mb-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Assinatura On-Chain EPayAgentSystem</span>
          </div>
          <h3 className="text-lg font-black text-white">
            CONFIRMAR LEVANTAMENTO
          </h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Agente Credenciado</span>
            <span className="font-black text-rose-400">
              {data.agentName || data.agentId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Método de Recebimento</span>
            <span className="font-bold text-amber-300">
              {data.localBankingMethod}
            </span>
          </div>
          {data.agentPhone && (
            <div className="flex justify-between">
              <span className="text-slate-400">Contacto do Agente</span>
              <span className="font-mono text-slate-200">{data.agentPhone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-400">Débito da Sua Carteira</span>
            <span className="font-black text-white">
              {data.cryptoAmount.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Taxa de Protocolo (10%)</span>
            <span className="font-bold text-rose-400">
              -{feeCrypto.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <hr className="border-slate-800" />
          <div className="flex justify-between text-sm font-black pt-1">
            <span className="text-white">
              A Receber ({data.localBankingMethod})
            </span>
            <span className="text-emerald-400">
              {data.netLocalToClient.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {data.fiatCurrency}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadWithdrawPdf}
          className="w-full h-10 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>Baixar Comprovativo em PDF</span>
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
            className="h-11 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 disabled:opacity-60 text-white text-xs font-black rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{stepStatus || "Assinando..."}</span>
              </>
            ) : (
              <span>Confirmar On-Chain</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}