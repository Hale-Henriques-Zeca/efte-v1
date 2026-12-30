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

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateReceiptPngBlob(
  data: TransactionReceiptData
): Promise<{ blob: Blob; filename: string } | null> {
  if (typeof document === "undefined") return null;

  const t = getReceiptTranslations(data.fiatCurrency);
  const isWithdraw = data.operationType === "WITHDRAW";
  const prefix = isWithdraw ? "EPAY-WDR" : "EPAY-DEP";
  const receiptId = `${prefix}-${Date.now().toString().slice(-6)}`;
  const timestamp = new Date().toLocaleString("en-GB");
  const decimals = data.asset === "ECOIN" ? 2 : 4;

  const accent = isWithdraw ? "#e11d48" : "#10b981";
  const subColor = isWithdraw ? "#e11d48" : "#059669";
  const title = isWithdraw ? t.withdrawTitle : t.depositTitle;

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [];
  let totalLabel = "";
  let totalValue = "";

  if (isWithdraw) {
    const protocolFeeCrypto = Math.max(data.cryptoAmount * 0.1, 0);
    const netCryptoToAgent = Math.max(data.cryptoAmount * 0.9, 0);
    const formattedLocal = data.netLocalToClient.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    rows.push({ label: t.agentLabel, value: data.agentName || data.agentId });
    rows.push({
      label: t.agentWalletLabel,
      value: data.agentWallet || "N/A",
      mono: true,
    });
    if (data.agentPhone) {
      rows.push({ label: t.phoneLabel, value: data.agentPhone });
    }
    rows.push({ label: t.channelLabel, value: data.localBankingMethod });
    rows.push({
      label: t.debitLabel,
      value: `${data.cryptoAmount.toFixed(decimals)} ${data.asset} ($${data.usdValue.toFixed(2)})`,
    });
    rows.push({
      label: t.protocolFeeLabel,
      value: `-${protocolFeeCrypto.toFixed(decimals)} ${data.asset}`,
    });
    rows.push({
      label: t.netAgentLabel,
      value: `${netCryptoToAgent.toFixed(decimals)} ${data.asset}`,
    });

    totalLabel = `${t.receiveLocalLabel} (${data.localBankingMethod})`;
    totalValue = `${formattedLocal} ${data.fiatCurrency}`;
  } else {
    const protocolFeeCrypto = Math.max(data.cryptoGross * 0.1, 0);

    if (data.clientCode) {
      rows.push({ label: t.clientCodeLabel, value: data.clientCode });
    }
    rows.push({
      label: t.clientWalletLabel,
      value: data.clientWallet || "N/A",
      mono: true,
    });
    if (data.agentWallet) {
      rows.push({
        label: t.agentWalletLabel,
        value: data.agentWallet,
        mono: true,
      });
    }
    rows.push({ label: t.channelLabel, value: data.localBankingMethod });
    rows.push({
      label: t.localAmountLabel,
      value: `${data.localAmount.toFixed(2)} ${data.fiatCurrency} ($${data.usdEquivalent.toFixed(2)} USD)`,
    });
    rows.push({
      label: t.protocolFeeLabel,
      value: `-${protocolFeeCrypto.toFixed(decimals)} ${data.asset}`,
    });
    rows.push({
      label: t.agentCommissionLabel,
      value: `+$${data.agentCommissionUsd.toFixed(4)} USD`,
    });

    totalLabel = t.creditClientLabel;
    totalValue = `${data.clientNetCrypto.toFixed(decimals)} ${data.asset}`;
  }

  const width = 760;
  const pad = 36;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const rowH = 42;
  const headerH = 148;
  const totalH = 64;
  const txBoxH = 74;
  const cardH = headerH + rows.length * rowH + 24 + totalH + 20 + txBoxH + 36;
  const height = cardH + pad * 2;

  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * dpr;
  canvas.height = height * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(dpr, dpr);

  // Fundo externo
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, width, height);

  // Card principal
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Barra tricolor ePay
  const barX = cardX + 32;
  const barY = cardY + 28;
  const barTotalW = cardW - 64;
  const segW = (barTotalW - 12) / 3;
  const colors = ["#10b981", "#f59e0b", "#ef4444"];
  colors.forEach((color, idx) => {
    drawRoundedRect(ctx, barX + idx * (segW + 6), barY, segW, 7, 4);
    ctx.fillStyle = color;
    ctx.fill();
  });

  // Título
  ctx.fillStyle = "#020617";
  ctx.font = "900 22px Arial, Helvetica, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, barX, barY + 42, barTotalW);

  // Subtítulo
  ctx.fillStyle = subColor;
  ctx.font = "bold 12px Arial, Helvetica, sans-serif";
  ctx.fillText(t.subtitle.toUpperCase(), barX, barY + 64, barTotalW);

  // Meta (Ref / Date)
  ctx.fillStyle = "#475569";
  ctx.font = "12px Arial, Helvetica, sans-serif";
  const refPrefix = isWithdraw ? t.refLabel : t.receiptLabel;
  ctx.textAlign = "left";
  ctx.fillText(`${refPrefix}: ${receiptId}`, barX, barY + 96);
  ctx.textAlign = "right";
  ctx.fillText(`${t.dateLabel}: ${timestamp}`, barX + barTotalW, barY + 96);

  // Linha tracejada
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(barX, barY + 112);
  ctx.lineTo(barX + barTotalW, barY + 112);
  ctx.stroke();
  ctx.restore();

  // Linhas de dados
  let curY = cardY + headerH;
  rows.forEach((row) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "14px Arial, Helvetica, sans-serif";
    ctx.fillText(row.label, barX, curY + 24);

    ctx.textAlign = "right";
    ctx.fillStyle = "#0f172a";
    ctx.font = row.mono
      ? "bold 12px monospace"
      : "bold 14px Arial, Helvetica, sans-serif";
    const maxValW = barTotalW * 0.62;
    ctx.fillText(row.value, barX + barTotalW, curY + 24, maxValW);

    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(barX, curY + rowH);
    ctx.lineTo(barX + barTotalW, curY + rowH);
    ctx.stroke();

    curY += rowH;
  });

  // Box Total
  curY += 20;
  drawRoundedRect(ctx, barX, curY, barTotalW, totalH, 12);
  ctx.fillStyle = "#ecfdf5";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#10b981";
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#065f46";
  ctx.font = "900 15px Arial, Helvetica, sans-serif";
  ctx.fillText(totalLabel, barX + 18, curY + 38, barTotalW * 0.58);

  ctx.textAlign = "right";
  ctx.font = "900 18px Arial, Helvetica, sans-serif";
  ctx.fillText(totalValue, barX + barTotalW - 18, curY + 38, barTotalW * 0.38);

  // Box Status / TX
  curY += totalH + 18;
  drawRoundedRect(ctx, barX, curY, barTotalW, txBoxH, 10);
  ctx.fillStyle = "#f1f5f9";
  ctx.fill();

  ctx.textAlign = "left";
  ctx.fillStyle = "#334155";
  ctx.font = "bold 12px Arial, Helvetica, sans-serif";
  const txHeader = data.txHash ? `${t.statusLabel}: ${t.confirmedTx}` : `${t.statusLabel}: ${t.preSignTx}`;
  ctx.fillText(txHeader, barX + 16, curY + 28, barTotalW - 32);

  if (data.txHash) {
    ctx.fillStyle = "#0f172a";
    ctx.font = "11px monospace";
    ctx.fillText(data.txHash, barX + 16, curY + 52, barTotalW - 32);
  }

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(null);
        resolve({ blob, filename: `${receiptId}.png` });
      },
      "image/png",
      1
    );
  });
}

export async function downloadReceiptPng(
  data: TransactionReceiptData
): Promise<boolean> {
  const result = await generateReceiptPngBlob(data);
  if (!result) return false;

  const url = URL.createObjectURL(result.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = result.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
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