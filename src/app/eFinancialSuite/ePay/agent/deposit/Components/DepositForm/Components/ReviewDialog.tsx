"use client";

import { CheckCircle2, FileDown, QrCode } from "lucide-react";

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToWalletQuickCheck?: () => void;
  data: {
    fiatCurrency: string;
    localBankingMethod: string;
    asset: string;
    agentId: string;
    agentName: string;
    agentPhone: string;
    localAmount: number;
    usdValue: number;
    grossCrypto: number;
    netCryptoToClient: number;
  };
}

export default function ReviewDialog({
  isOpen,
  onClose,
  onGoToWalletQuickCheck,
  data,
}: ReviewDialogProps) {
  if (!isOpen) return null;

  const fee = data.grossCrypto * 0.1;
  const decimals = data.asset === "ECOIN" ? 2 : 4;

  const handleDownloadSimulationPdf = () => {
    const receiptId = `EPAY-SIM-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toLocaleString("pt-PT");

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8" />
        <title>Ficha de Simulação ePay - ${receiptId}</title>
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
          .note { margin-top: 18px; font-size: 11px; color: #475569; background: #f1f5f9; padding: 12px; border-radius: 8px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="bar">
            <span style="background:#10b981"></span>
            <span style="background:#f59e0b"></span>
            <span style="background:#ef4444"></span>
          </div>
          <h1 class="title">FICHA DE SIMULAÇÃO DE DEPÓSITO ePay</h1>
          <div class="sub">EdenKingDom Financial Suite • BNB Smart Chain</div>
          <div class="meta">
            <span><strong>Ref:</strong> ${receiptId}</span>
            <span><strong>Data:</strong> ${timestamp}</span>
          </div>
          <div class="row"><span>Agente Credenciado</span><span>${
            data.agentName || data.agentId || "Qualquer Agente Credenciado"
          }</span></div>
          ${
            data.agentPhone
              ? `<div class="row"><span>Contacto / Conta Móvel</span><span>${data.agentPhone}</span></div>`
              : ""
          }
          <div class="row"><span>Canal de Pagamento Local</span><span>${
            data.localBankingMethod
          }</span></div>
          <div class="row"><span>Valor Local a Entregar</span><span>${data.localAmount.toFixed(
            2
          )} ${data.fiatCurrency} ($${data.usdValue.toFixed(2)} USD)</span></div>
          <div class="row"><span>Valor Bruto Convertido</span><span>${data.grossCrypto.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="row"><span>Taxa de Protocolo On-Chain (10%)</span><span>-${fee.toFixed(
            decimals
          )} ${data.asset}</span></div>
          <div class="total">
            <span>Líquido a Receber na Carteira (90%)</span>
            <span>${data.netCryptoToClient.toFixed(decimals)} ${data.asset}</span>
          </div>
          <div class="note">
            Documento informativo de pré-depósito. Apresente o seu Passe QR ePay ao Agente para liquidação on-chain imediata.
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
            <QrCode className="w-3.5 h-3.5" />
            <span>Simulação & Ficha de Depósito ePay</span>
          </div>
          <h3 className="text-lg font-black text-white">
            RESUMO DO DEPÓSITO VIA AGENTE
          </h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Agente Escolhido</span>
            <span className="font-black text-emerald-400">
              {data.agentName || data.agentId || "Qualquer Agente Credenciado"}
            </span>
          </div>
          {data.agentPhone && (
            <div className="flex justify-between">
              <span className="text-slate-400">Contacto / Conta Móvel</span>
              <span className="font-mono text-slate-200">{data.agentPhone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-400">Canal Local</span>
            <span className="font-bold text-amber-300">
              {data.localBankingMethod}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Valor a Entregar</span>
            <span className="font-bold text-slate-200">
              {data.localAmount.toFixed(2)} {data.fiatCurrency} ($
              {data.usdValue.toFixed(2)})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Taxa de Protocolo (10%)</span>
            <span className="font-bold text-rose-400">
              -{fee.toFixed(decimals)} {data.asset}
            </span>
          </div>
          <hr className="border-slate-800" />
          <div className="flex justify-between text-sm font-black pt-1">
            <span className="text-white">Receberá na Carteira</span>
            <span className="text-emerald-400">
              {data.netCryptoToClient.toFixed(decimals)} {data.asset}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300">
          Apresente o seu <strong>Passe QR</strong> ao Agente ePay. Assim que
          ele confirmar o depósito on-chain, verifique na aba{" "}
          <strong>Carteira & QuickCheck</strong>.
        </div>

        {/* Botão Download PDF da Simulação */}
        <button
          type="button"
          onClick={handleDownloadSimulationPdf}
          className="w-full h-10 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <FileDown className="w-4 h-4" />
          <span>Baixar Ficha em PDF</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToWalletQuickCheck?.();
            }}
            className="h-11 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Ir para QuickCheck</span>
          </button>
        </div>
      </div>
    </div>
  );
}