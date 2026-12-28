"use client";

import { getReceiptTranslations } from "./receiptLocale";

export type ReceiptOperationType = "DEPOSIT" | "WITHDRAW";

export interface DepositReceiptData {
  operationType: "DEPOSIT";
  fiatCurrency: string;
  localBankingMethod: string;
  asset: string;
  clientCode?: string;
  clientWallet: string;
  agentWallet?: string;
  localAmount: number;
  usdEquivalent: number;
  cryptoGross: number;
  clientNetCrypto: number;
  agentCommissionUsd: number;
  txHash?: string | null;
}

export interface WithdrawReceiptData {
  operationType: "WITHDRAW";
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
  txHash?: string | null;
}

export type TransactionReceiptData = DepositReceiptData | WithdrawReceiptData;

export function generateReceiptHtml(data: TransactionReceiptData): {
  receiptId: string;
  timestamp: string;
  html: string;
  summaryText: string;
} {
  const t = getReceiptTranslations(data.fiatCurrency);
  const isWithdraw = data.operationType === "WITHDRAW";
  const prefix = isWithdraw ? "EPAY-WDR" : "EPAY-DEP";
  const receiptId = `${prefix}-${Date.now().toString().slice(-6)}`;
  const timestamp = new Date().toLocaleString("en-GB");
  const decimals = data.asset === "ECOIN" ? 2 : 4;
  const bscScanUrl = data.txHash ? `https://bscscan.com/tx/${data.txHash}` : "";

  if (isWithdraw) {
    const protocolFeeCrypto = Math.max(data.cryptoAmount * 0.1, 0);
    const netCryptoToAgent = Math.max(data.cryptoAmount * 0.9, 0);
    const formattedLocal = data.netLocalToClient.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    const summaryText = [
      `${t.withdrawTitle} (${receiptId})`,
      `${t.dateLabel}: ${timestamp}`,
      `${t.agentLabel}: ${data.agentName || data.agentId}`,
      `${t.agentWalletLabel}: ${data.agentWallet || "N/A"}`,
      data.agentPhone ? `${t.phoneLabel}: ${data.agentPhone}` : null,
      `${t.channelLabel}: ${data.localBankingMethod}`,
      `${t.debitLabel}: ${data.cryptoAmount.toFixed(decimals)} ${data.asset} ($${data.usdValue.toFixed(2)} USD)`,
      `${t.netAgentLabel}: ${netCryptoToAgent.toFixed(decimals)} ${data.asset}`,
      `${t.receiveLocalLabel}: ${formattedLocal} ${data.fiatCurrency}`,
      data.txHash ? `TX: ${data.txHash}` : `${t.statusLabel}: ${t.preSignTx}`,
      bscScanUrl ? `BscScan: ${bscScanUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${t.withdrawTitle} - ${receiptId}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
          .card { max-width: 620px; margin: 0 auto; background: #ffffff; border: 2px solid #e11d48; border-radius: 16px; padding: 28px; }
          .bar { display: flex; gap: 6px; margin-bottom: 12px; }
          .bar span { height: 6px; flex: 1; border-radius: 4px; }
          .title { font-size: 20px; font-weight: 900; margin: 0; color: #020617; }
          .sub { font-size: 11px; color: #e11d48; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
          .meta { display: flex; justify-content: space-between; font-size: 11px; color: #475569; margin: 16px 0; padding-bottom: 12px; border-bottom: 1px dashed #cbd5e1; }
          .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; border-bottom: 1px solid #f1f5f9; gap: 12px; }
          .row span:first-child { color: #64748b; }
          .row span:last-child { font-weight: 700; color: #0f172a; text-align: right; }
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
          <h1 class="title">${t.withdrawTitle}</h1>
          <div class="sub">${t.subtitle}</div>
          <div class="meta">
            <span><strong>${t.refLabel}:</strong> ${receiptId}</span>
            <span><strong>${t.dateLabel}:</strong> ${timestamp}</span>
          </div>
          <div class="row"><span>${t.agentLabel}</span><span>${data.agentName || data.agentId}</span></div>
          <div class="row"><span>${t.agentWalletLabel}</span><span style="font-family:monospace;font-size:11px">${data.agentWallet || "N/A"}</span></div>
          ${data.agentPhone ? `<div class="row"><span>${t.phoneLabel}</span><span>${data.agentPhone}</span></div>` : ""}
          <div class="row"><span>${t.channelLabel}</span><span>${data.localBankingMethod}</span></div>
          <div class="row"><span>${t.debitLabel}</span><span>${data.cryptoAmount.toFixed(decimals)} ${data.asset} ($${data.usdValue.toFixed(2)})</span></div>
          <div class="row"><span>${t.protocolFeeLabel}</span><span>-${protocolFeeCrypto.toFixed(decimals)} ${data.asset}</span></div>
          <div class="row"><span>${t.netAgentLabel}</span><span>${netCryptoToAgent.toFixed(decimals)} ${data.asset}</span></div>
          <div class="total">
            <span>${t.receiveLocalLabel} (${data.localBankingMethod})</span>
            <span>${formattedLocal} ${data.fiatCurrency}</span>
          </div>
          <div class="note">
            <strong>${t.statusLabel}:</strong> ${
              data.txHash
                ? `${t.confirmedTx}: ${data.txHash}${bscScanUrl ? ` • <a href="${bscScanUrl}" target="_blank">${t.viewBscScan}</a>` : ""}`
                : t.preSignTx
            }
          </div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `;

    return { receiptId, timestamp, html, summaryText };
  }

  const protocolFeeCrypto = Math.max(data.cryptoGross * 0.1, 0);

  const summaryText = [
    `${t.depositTitle} (${receiptId})`,
    `${t.dateLabel}: ${timestamp}`,
    data.clientCode ? `${t.clientCodeLabel}: ${data.clientCode}` : null,
    `${t.clientWalletLabel}: ${data.clientWallet || "N/A"}`,
    `${t.channelLabel}: ${data.localBankingMethod}`,
    `${t.localAmountLabel}: ${data.localAmount.toFixed(2)} ${data.fiatCurrency} ($${data.usdEquivalent.toFixed(2)} USD)`,
    `${t.creditClientLabel}: ${data.clientNetCrypto.toFixed(decimals)} ${data.asset}`,
    `${t.agentCommissionLabel}: +$${data.agentCommissionUsd.toFixed(4)} USD`,
    data.txHash ? `TX: ${data.txHash}` : `${t.statusLabel}: ${t.preSignTx}`,
    bscScanUrl ? `BscScan: ${bscScanUrl}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>${t.depositTitle} - ${receiptId}</title>
      <style>
        body { font-family: Arial, Helvetica, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
        .card { max-width: 620px; margin: 0 auto; background: #ffffff; border: 2px solid #10b981; border-radius: 16px; padding: 28px; }
        .bar { display: flex; gap: 6px; margin-bottom: 12px; }
        .bar span { height: 6px; flex: 1; border-radius: 4px; }
        .title { font-size: 20px; font-weight: 900; margin: 0; color: #020617; }
        .sub { font-size: 11px; color: #059669; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
        .meta { display: flex; justify-content: space-between; font-size: 11px; color: #475569; margin: 16px 0; padding-bottom: 12px; border-bottom: 1px dashed #cbd5e1; }
        .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; border-bottom: 1px solid #f1f5f9; gap: 12px; }
        .row span:first-child { color: #64748b; }
        .row span:last-child { font-weight: 700; color: #0f172a; text-align: right; }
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
        <h1 class="title">${t.depositTitle}</h1>
        <div class="sub">${t.subtitle}</div>
        <div class="meta">
          <span><strong>${t.receiptLabel}:</strong> ${receiptId}</span>
          <span><strong>${t.dateLabel}:</strong> ${timestamp}</span>
        </div>
        ${data.clientCode ? `<div class="row"><span>${t.clientCodeLabel}</span><span>${data.clientCode}</span></div>` : ""}
        <div class="row"><span>${t.clientWalletLabel}</span><span style="font-family:monospace;font-size:11px">${data.clientWallet || "N/A"}</span></div>
        ${data.agentWallet ? `<div class="row"><span>${t.agentWalletLabel}</span><span style="font-family:monospace;font-size:11px">${data.agentWallet}</span></div>` : ""}
        <div class="row"><span>${t.channelLabel}</span><span>${data.localBankingMethod}</span></div>
        <div class="row"><span>${t.localAmountLabel}</span><span>${data.localAmount.toFixed(2)} ${data.fiatCurrency} ($${data.usdEquivalent.toFixed(2)} USD)</span></div>
        <div class="row"><span>${t.protocolFeeLabel}</span><span>-${protocolFeeCrypto.toFixed(decimals)} ${data.asset}</span></div>
        <div class="row"><span>${t.agentCommissionLabel}</span><span>+$${data.agentCommissionUsd.toFixed(4)} USD</span></div>
        <div class="total">
          <span>${t.creditClientLabel}</span>
          <span>${data.clientNetCrypto.toFixed(decimals)} ${data.asset}</span>
        </div>
        <div class="note">
          <strong>${t.statusLabel}:</strong> ${
            data.txHash
              ? `${t.confirmedTx}: ${data.txHash}${bscScanUrl ? ` • <a href="${bscScanUrl}" target="_blank">${t.viewBscScan}</a>` : ""}`
              : t.preSignTx
          }
        </div>
      </div>
      <script>window.onload = function() { window.print(); };</script>
    </body>
    </html>
  `;

  return { receiptId, timestamp, html, summaryText };
}

export function openReceiptPrintWindow(data: TransactionReceiptData): void {
  if (typeof window === "undefined") return;
  const { html } = generateReceiptHtml(data);
  const printWindow = window.open("", "_blank", "width=760,height=840");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  }
}

export async function shareReceiptToClient(
  data: TransactionReceiptData
): Promise<"shared" | "copied" | "none"> {
  const t = getReceiptTranslations(data.fiatCurrency);
  const { receiptId, summaryText } = generateReceiptHtml(data);

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: `${t.shareTitlePrefix} ${receiptId}`,
        text: summaryText,
      });
      return "shared";
    } catch {
      return "none";
    }
  }
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(summaryText);
    return "copied";
  }
  return "none";
}