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
    asset: string;
    merchantCode: string;
    merchantName: string;
    merchantPhone: string;
    merchantWallet: string;
    referenceMemo: string;
    cryptoAmount: number;
    clientFeeCrypto: number;
    totalClientDebitedCrypto: number;
    merchantNetReceivedCrypto: number;
    usdValue: number;
    grossLocalAmount: number;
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

  const decimals = data.asset === "ECOIN" ? 4 : 6;
  const formattedLocalAmount = data.grossLocalAmount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handleDownloadReceiptPdf = () => {
    const receiptId = `EPAY-MER-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toLocaleString("pt-PT");

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8" />
        <title>Recibo Paga Fácil ePay Merchant - ${receiptId}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
          .card { max-width: 620px; margin: 0 auto; background: #ffffff; border: 2px solid #10b981; border-radius: 16px; padding: 28px; }
          .bar { display: flex; gap: 6px; margin-bottom: 12px; }
          .bar span { height: 6px; flex: 1; border-radius: 4px; }
          .title { font-size: 20px; font-weight: 900; margin: 0; color: #020617; }
          .sub { font-size: 11px; color: #10b981; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
          .meta { display: flex; justify-content: space-between; font-size: 11px; color: #475569; margin: 16px 0; padding-bottom: 12px; border-bottom: 1px dashed #cbd5e1; }
          .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; border-bottom: 1px solid #f1f5f9; }
          .row span:first-child { color: #64748b; }
          .row span:last-child { font-weight: 700; color: #0f172a; }
          .total { display: flex; justify-content: space-between; padding: 14px; margin-top: 14px; background: #ecfdf5; border: 1px solid #10b981; border-radius: 10px; font-size: 15px; font-weight: 900; color: #065f46; }
          .local-box { display: flex; justify-content: space-between; padding: 12px 14px; margin-top: 8px; background: #ecfeff; border: 1px solid #06b6d4; border-radius: 10px; font-size: 14px; font-weight: 900; color: #0e7490; }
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
          <h1 class="title">RECIBO DE PAGAMENTO COMERCIAL (PAGA FÁCIL)</h1>
          <div class="sub">EPayMerchantSystem • BNB Smart Chain</div>
          <div class="meta">
            <span><strong>Ref:</strong> ${receiptId}</span>
            <span><strong>Data:</strong> ${timestamp}</span>
          </div>
          <div class="row"><span>Estabelecimento Comercial</span><span>${
            data.merchantName
          } (${data.merchantCode})</span></div>
          <div class="row"><span>Carteira do Comerciante</span><span style="font-family:monospace;font-size:11px">${
            data.merchantWallet
          }</span></div>
          ${
            data.referenceMemo
              ? `<div class="row"><span>Referência / Fatura</span><span>${data.referenceMemo}</span></div>`
              : ""
          }
          <div class="row"><span>Valor Nominal Pago</span><span>${data.cryptoAmount.toFixed(
            decimals
          )} ${data.asset} ($${data.usdValue.toFixed(2)})</span></div>
          <div class="row"><span>Taxa Cliente (0.05%)</span><span>+${data.clientFeeCrypto.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="row"><span>Total Debitado do Cliente</span><span>${data.totalClientDebitedCrypto.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="total">
            <span>Líquido Recebido pelo Comerciante (99.9999%)</span>
            <span>${data.merchantNetReceivedCrypto.toFixed(decimals)} ${
      data.asset
    }</span>
          </div>
          <div class="local-box">
            <span>Equivalente Comercial (Liquidação Instantânea)</span>
            <span>${formattedLocalAmount} ${data.fiatCurrency}</span>
          </div>
          <div class="note">
            <strong>Status On-Chain:</strong> ${
              txHash ? `Liquidado com Sucesso` : "Pré-Assinatura On-Chain"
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
            <span>Assinatura On-Chain EPayMerchantSystem</span>
          </div>
          <h3 className="text-lg font-black text-white">
            CONFIRMAR PAGAMENTO AO COMERCIANTE
          </h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Estabelecimento</span>
            <span className="font-black text-emerald-400">
              {data.merchantName} ({data.merchantCode})
            </span>
          </div>
          {data.referenceMemo && (
            <div className="flex justify-between">
              <span className="text-slate-400">Referência</span>
              <span className="font-bold text-slate-200">
                {data.referenceMemo}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-400">Valor Nominal</span>
            <span className="font-black text-white">
              {data.cryptoAmount.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Taxa Cliente (0.05%)</span>
            <span className="font-bold text-amber-400">
              +{data.clientFeeCrypto.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total Debitado</span>
            <span className="font-black text-white">
              {data.totalClientDebitedCrypto.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <hr className="border-slate-800" />
          <div className="flex justify-between text-sm font-black pt-1">
            <span className="text-white">Comerciante Recebe (99.9999%)</span>
            <span className="text-emerald-400">
              {data.merchantNetReceivedCrypto.toFixed(decimals)} {data.asset}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Equivalente Comercial (
                {data.cryptoAmount > 0
                  ? "Liquidação Instantânea"
                  : "Paga Fácil"}
                ):
              </span>
            </span>
            <span className="text-sm font-black text-cyan-400 shrink-0">
              {formattedLocalAmount} {data.fiatCurrency}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadReceiptPdf}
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
            className="h-11 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60 text-slate-950 text-xs font-black rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{stepStatus || "Assinando..."}</span>
              </>
            ) : (
              <span>Confirmar Pagamento</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}