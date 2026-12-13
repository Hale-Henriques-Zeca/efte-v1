import {
  AgentBrandingProfile,
  BRANDING_TEMPLATES,
  BrandingKitTemplate,
} from "./types";

function drawRoundRect(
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

async function loadQrImageElement(qrImageUrl: string): Promise<HTMLImageElement | null> {
  if (!qrImageUrl) return null;
  try {
    const response = await fetch(qrImageUrl);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Falha ao carregar QR"));
      img.src = objectUrl;
    });
    return img;
  } catch {
    return null;
  }
}

export async function renderBrandingCanvas(
  template: BrandingKitTemplate,
  profile: AgentBrandingProfile,
  qrImageUrl: string,
  activeAssetsLine: string
): Promise<HTMLCanvasElement> {
  const meta =
    BRANDING_TEMPLATES.find((t) => t.id === template) || BRANDING_TEMPLATES[0];

  const canvas = document.createElement("canvas");
  canvas.width = meta.width;
  canvas.height = meta.height;
  const ctx = canvas.getContext("2d")!;

  const qrImg = await loadQrImageElement(qrImageUrl);

  const codeText = (profile.agentId || "ID EM VERIFICAÇÃO").toUpperCase();
  const nameText = (
    profile.tradingName || "AGENTE CREDENCIADO EPAY"
  ).toUpperCase();
  const locationText = [profile.city, profile.province]
    .filter(Boolean)
    .join(" • ")
    .toUpperCase();
  const assetsFooter = activeAssetsLine || "E-USD • USDT • eCoin • BNB";

  // 1. PLACA DE BALCÃO / CAVALETE (ALTO CONTRASTE)
  if (template === "counter_plaque") {
    ctx.fillStyle = "#040d1a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const headerGrad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    headerGrad.addColorStop(0, "#059669");
    headerGrad.addColorStop(0.5, "#10b981");
    headerGrad.addColorStop(1, "#047857");
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, canvas.width, 235);

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 235, canvas.width / 3, 16);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(canvas.width / 3, 235, canvas.width / 3, 16);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect((canvas.width / 3) * 2, 235, canvas.width / 3, 16);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 66px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(profile.roleLabel, canvas.width / 2, 118);

    ctx.fillStyle = "#ecfdf5";
    ctx.font = "700 30px Arial, sans-serif";
    ctx.fillText(
      "DEPÓSITOS • LEVANTAMENTOS • PAGAMENTOS INSTANTÂNEOS",
      canvas.width / 2,
      178
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("CÓDIGO DO AGENTE", 90, 318);

    drawRoundRect(ctx, 80, 338, canvas.width - 160, 155, 24);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#f59e0b";
    ctx.stroke();

    ctx.fillStyle = "#020617";
    ctx.font = "900 94px Courier New, monospace";
    ctx.textAlign = "center";
    ctx.fillText(codeText, canvas.width / 2, 444);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NOME DO AGENTE / ESTABELECIMENTO", 90, 558);

    drawRoundRect(ctx, 80, 578, canvas.width - 160, 130, 24);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();

    ctx.fillStyle = "#020617";
    const fontSize = nameText.length > 24 ? 44 : 56;
    ctx.font = `900 ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(nameText, canvas.width / 2, 660);

    drawRoundRect(ctx, 310, 755, 620, 620, 36);
    ctx.fillStyle = "#040b14";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();

    if (qrImg) {
      ctx.drawImage(qrImg, 345, 790, 550, 550);
    }

    ctx.fillStyle = "#34d399";
    ctx.font = "900 34px Arial, sans-serif";
    ctx.fillText(
      "ESCANEIE O QR CODE PARA LEVANTAR OU DEPOSITAR",
      canvas.width / 2,
      1445
    );

    drawRoundRect(ctx, 80, 1485, canvas.width - 160, 195, 24);
    ctx.fillStyle = "#0b1726";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#1e293b";
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.fillText(
      `MOEDAS ATIVAS:  ${assetsFooter}`,
      canvas.width / 2,
      1548
    );

    ctx.fillStyle = "#34d399";
    ctx.font = "700 24px Courier New, monospace";
    ctx.fillText(
      `CARTEIRA BSC: ${profile.walletAddress || "0x..."}`,
      canvas.width / 2,
      1602
    );

    ctx.fillStyle = "#64748b";
    ctx.font = "700 24px Arial, sans-serif";
    ctx.fillText(
      `${locationText || "EDENKINGDOM"}  |  EDENKINGDOM FINANCIAL SUITE (ePay)`,
      canvas.width / 2,
      1650
    );
    return canvas;
  }

  // 2. TABELA DE TARIFÁRIO OFICIAL ePay
  if (template === "tariff_poster") {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#042f2e";
    ctx.fillRect(0, 0, canvas.width, 210);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 210, canvas.width, 14);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 72px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("TARIFÁRIO OFICIAL", 75, 115);

    ctx.fillStyle = "#34d399";
    ctx.font = "900 30px Arial, sans-serif";
    ctx.fillText("TABELA DE SERVIÇOS & COMISSÕES • AGENTE ePay", 75, 168);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 68px Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("ePay", canvas.width - 75, 130);

    const tableX = 65;
    const tableW = canvas.width - 130;
    ctx.fillStyle = "#059669";
    ctx.fillRect(tableX, 260, tableW, 74);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 30px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("OPERAÇÃO / SERVIÇO", tableX + 28, 308);
    ctx.textAlign = "center";
    ctx.fillText("LIMITE", tableX + 660, 308);
    ctx.textAlign = "right";
    ctx.fillText("TARIFA CLIENTE", tableX + tableW - 28, 308);

    const rows = [
      ["Depósito em Dinheiro (Cash-In)", "50 a 250.000 MT", "GRÁTIS (0%)"],
      ["Pagamento em Comerciante (ePay POS)", "10 a 500.000 MT", "GRÁTIS (0%)"],
      ["Transferência entre Carteiras ePay", "10 a 500.000 MT", "GRÁTIS (0%)"],
      ["Levantamento (Cash-Out) Faixa 1", "100 a 2.500 MT", "15 MT"],
      ["Levantamento (Cash-Out) Faixa 2", "2.501 a 10.000 MT", "45 MT"],
      ["Levantamento (Cash-Out) Faixa 3", "10.001 a 50.000 MT", "120 MT"],
      ["Levantamento (Cash-Out) Faixa 4", "50.001 a 250.000 MT", "0.5%"],
      ["Liquidação On-Chain (E-USD / USDT)", "Ilimitado BEP-20", "0.5% Rede"],
      ["Compra & Venda de eCoin / BNB", "Ilimitado BEP-20", "Taxa DEX"],
      ["Remessas Internacionais (E-USD)", "Global 24/7", "GRÁTIS"],
    ];

    rows.forEach((row, idx) => {
      const y = 334 + idx * 96;
      ctx.fillStyle = idx % 2 === 0 ? "#ffffff" : "#ecfdf5";
      ctx.fillRect(tableX, y, tableW, 96);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(tableX, y, tableW, 96);

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 28px Arial, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(row[0], tableX + 28, y + 58);

      ctx.fillStyle = "#334155";
      ctx.font = "700 26px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(row[1], tableX + 660, y + 58);

      const isFree = row[2].includes("GRÁTIS");
      ctx.fillStyle = isFree ? "#059669" : "#d97706";
      ctx.font = "900 28px Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(row[2], tableX + tableW - 28, y + 58);
    });

    drawRoundRect(ctx, tableX, 1345, tableW, 335, 28);
    ctx.fillStyle = "#040d1a";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();

    if (qrImg) {
      drawRoundRect(ctx, tableX + 35, 1380, 265, 265, 20);
      ctx.fillStyle = "#040b14";
      ctx.fill();
      ctx.drawImage(qrImg, tableX + 48, 1393, 239, 239);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#10b981";
    ctx.font = "900 28px Arial, sans-serif";
    ctx.fillText(profile.roleLabel, tableX + 335, 1430);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 54px Courier New, monospace";
    ctx.fillText(`ID: ${codeText}`, tableX + 335, 1500);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 34px Arial, sans-serif";
    ctx.fillText(nameText, tableX + 335, 1560);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 24px Arial, sans-serif";
    ctx.fillText(
      `${locationText || "EDENKINGDOM"}${profile.phone ? ` • TEL: ${profile.phone}` : ""}`,
      tableX + 335,
      1615
    );
    return canvas;
  }

  // 3. CARTAZ EDUCATIVO "O QUE É ePay?"
  if (template === "what_is_epay") {
    ctx.fillStyle = "#04101f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRoundRect(ctx, 0, 60, 820, 175, 24);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();

    ctx.fillStyle = "#020617";
    ctx.font = "900 72px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("O que é ePay?", 75, 172);

    ctx.fillStyle = "#10b981";
    ctx.font = "900 76px Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("ePay", canvas.width - 75, 155);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 24px Arial, sans-serif";
    ctx.fillText("EDENKINGDOM SUITE", canvas.width - 75, 195);

    drawRoundRect(ctx, 65, 285, canvas.width - 130, 810, 36);
    ctx.fillStyle = "#064e3b";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 42px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("A carteira digital híbrida da EdenKingDom", 115, 368);
    ctx.fillText("que te permite aqui no Agente:", 115, 422);

    const benefits = [
      "Depositar moeda local e receber saldo digital na hora",
      "Levantar dinheiro vivo sem burocracia",
      "Pagar compras e serviços via QR Code",
      "Guardar poupança protegida em Dólar Digital",
      "Enviar e receber valores 24/7 sem filas",
    ];

    benefits.forEach((item, i) => {
      const y = 520 + i * 106;
      ctx.fillStyle = "#34d399";
      ctx.font = "900 42px Arial, sans-serif";
      ctx.fillText("✓", 115, y);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 32px Arial, sans-serif";
      ctx.fillText(item, 175, y);
    });

    drawRoundRect(ctx, 65, 1140, canvas.width - 130, 540, 36);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    if (qrImg) {
      ctx.drawImage(qrImg, 110, 1205, 410, 410);
    }

    ctx.fillStyle = "#059669";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.fillText("ATENDIMENTO OFICIAL AQUI:", 560, 1265);

    ctx.fillStyle = "#020617";
    ctx.font = "900 68px Courier New, monospace";
    ctx.fillText(codeText, 560, 1355);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 36px Arial, sans-serif";
    ctx.fillText(nameText, 560, 1425);

    ctx.fillStyle = "#475569";
    ctx.font = "700 28px Arial, sans-serif";
    ctx.fillText(locationText, 560, 1485);

    drawRoundRect(ctx, 560, 1525, 560, 82, 18);
    ctx.fillStyle = "#020617";
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 28px Arial, sans-serif";
    ctx.fillText("ESCANEIE E FAÇA A SUA OPERAÇÃO", 585, 1576);

    return canvas;
  }

  // 4. BANNER "DEPOSITA E LEVANTA AQUI"
  if (template === "deposit_withdraw_banner") {
    const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGrad.addColorStop(0, "#022c22");
    bgGrad.addColorStop(0.55, "#065f46");
    bgGrad.addColorStop(1, "#020617");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#34d399";
    ctx.font = "900 44px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ePay • EDENKINGDOM FINANCIAL SUITE", canvas.width / 2, 115);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 116px Arial, sans-serif";
    ctx.fillText("Deposita", canvas.width / 2, 265);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("e levanta", canvas.width / 2, 385);

    ctx.fillStyle = "#ecfdf5";
    ctx.font = "700 40px Arial, sans-serif";
    ctx.fillText(
      "dinheiro vivo e ativos digitais na hora!",
      canvas.width / 2,
      465
    );

    drawRoundRect(ctx, 160, 535, canvas.width - 320, 960, 44);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#fbbf24";
    ctx.stroke();

    ctx.fillStyle = "#059669";
    ctx.font = "900 36px Arial, sans-serif";
    ctx.fillText(profile.roleLabel, canvas.width / 2, 615);

    if (qrImg) {
      ctx.drawImage(qrImg, 345, 650, 550, 550);
    }

    drawRoundRect(ctx, 230, 1230, canvas.width - 460, 120, 22);
    ctx.fillStyle = "#020617";
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 72px Courier New, monospace";
    ctx.fillText(`ID: ${codeText}`, canvas.width / 2, 1312);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 38px Arial, sans-serif";
    ctx.fillText(nameText, canvas.width / 2, 1415);

    ctx.fillStyle = "#475569";
    ctx.font = "700 28px Arial, sans-serif";
    ctx.fillText(locationText, canvas.width / 2, 1465);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.fillText(assetsFooter, canvas.width / 2, 1605);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 26px Arial, sans-serif";
    ctx.fillText("efte.edenkingdom.org", canvas.width / 2, 1665);

    return canvas;
  }

  // 5. PAINEL / LONA DE PAREDE REPETIDO
  if (template === "step_repeat_backdrop") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = 6;
    const rows = 4;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isEmerald = (r + c) % 2 === 0;
        const x = c * cellW;
        const y = r * cellH;

        ctx.fillStyle = isEmerald ? "#059669" : "#ffffff";
        ctx.fillRect(x, y, cellW, cellH);

        ctx.textAlign = "center";
        if (isEmerald) {
          ctx.fillStyle = "#ffffff";
          ctx.font = "900 44px Arial, sans-serif";
          ctx.fillText("ePay", x + cellW / 2, y + cellH / 2 - 12);

          ctx.fillStyle = "#fde68a";
          ctx.font = "900 24px Courier New, monospace";
          ctx.fillText(`ID: ${codeText}`, x + cellW / 2, y + cellH / 2 + 34);
        } else {
          ctx.fillStyle = "#042f2e";
          ctx.font = "900 30px Arial, sans-serif";
          ctx.fillText("EDENKINGDOM", x + cellW / 2, y + cellH / 2 - 10);

          ctx.fillStyle = "#059669";
          ctx.font = "800 20px Arial, sans-serif";
          ctx.fillText("AGENTE OFICIAL", x + cellW / 2, y + cellH / 2 + 28);
        }
      }
    }

    drawRoundRect(ctx, 520, 350, 880, 380, 36);
    ctx.fillStyle = "#020617";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#fbbf24";
    ctx.stroke();

    if (qrImg) {
      drawRoundRect(ctx, 560, 395, 290, 290, 20);
      ctx.fillStyle = "#040b14";
      ctx.fill();
      ctx.drawImage(qrImg, 575, 410, 260, 260);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#34d399";
    ctx.font = "900 28px Arial, sans-serif";
    ctx.fillText(profile.roleLabel, 890, 445);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 64px Courier New, monospace";
    ctx.fillText(codeText, 890, 525);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.fillText(nameText, 890, 585);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 24px Arial, sans-serif";
    ctx.fillText(locationText, 890, 640);

    return canvas;
  }

  // 6. ESTAMPA COSTAS DA CAMISETA / COLETE
  if (template === "tshirt_back") {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRoundRect(ctx, 50, 50, canvas.width - 100, canvas.height - 100, 40);
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();

    ctx.fillStyle = "#10b981";
    ctx.font = "900 76px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ePay • EDENKINGDOM", canvas.width / 2, 185);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 54px Arial, sans-serif";
    ctx.fillText(profile.roleLabel, canvas.width / 2, 265);

    drawRoundRect(ctx, 130, 320, canvas.width - 260, 170, 28);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = "#020617";
    ctx.font = "900 96px Courier New, monospace";
    ctx.fillText(`ID: ${codeText}`, canvas.width / 2, 435);

    drawRoundRect(ctx, 270, 540, 700, 700, 36);
    ctx.fillStyle = "#040b14";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();
    if (qrImg) {
      ctx.drawImage(qrImg, 305, 575, 630, 630);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 52px Arial, sans-serif";
    ctx.fillText("DEPÓSITOS & LEVANTAMENTOS", canvas.width / 2, 1345);

    ctx.fillStyle = "#34d399";
    ctx.font = "900 42px Arial, sans-serif";
    ctx.fillText(nameText, canvas.width / 2, 1425);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 32px Arial, sans-serif";
    ctx.fillText(
      `${assetsFooter}  |  DINHEIRO NA HORA`,
      canvas.width / 2,
      1510
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 28px Arial, sans-serif";
    ctx.fillText(locationText, canvas.width / 2, 1585);
    return canvas;
  }

  // 7. EMBLEMA PEITO FRONTAL / BONÉ / BORDADO
  if (template === "tshirt_front_cap") {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRoundRect(ctx, 80, 80, canvas.width - 160, canvas.height - 160, 60);
    ctx.fillStyle = "#07111e";
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();

    ctx.fillStyle = "#10b981";
    ctx.fillRect(260, 210, 210, 22);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(495, 210, 210, 22);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(730, 210, 210, 22);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 135px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ePay", canvas.width / 2, 390);

    ctx.fillStyle = "#34d399";
    ctx.font = "900 50px Arial, sans-serif";
    ctx.fillText(profile.roleLabel, canvas.width / 2, 480);

    drawRoundRect(ctx, 200, 560, 800, 170, 30);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = "#020617";
    ctx.font = "900 88px Courier New, monospace";
    ctx.fillText(codeText, canvas.width / 2, 675);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 40px Arial, sans-serif";
    ctx.fillText(nameText, canvas.width / 2, 830);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 32px Arial, sans-serif";
    ctx.fillText("EDENKINGDOM FINANCIAL SUITE", canvas.width / 2, 920);
    return canvas;
  }

  // 8. CRACHÁ PVC / CREDENCIAL OFICIAL
  ctx.fillStyle = "#07111e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawRoundRect(ctx, 90, 70, canvas.width - 180, canvas.height - 140, 44);
  ctx.fillStyle = "#0b1726";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#f59e0b";
  ctx.stroke();

  drawRoundRect(ctx, canvas.width / 2 - 110, 115, 220, 32, 16);
  ctx.fillStyle = "#020617";
  ctx.fill();

  ctx.fillStyle = "#10b981";
  ctx.font = "900 58px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CREDENCIAL OFICIAL", canvas.width / 2, 245);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "900 44px Arial, sans-serif";
  ctx.fillText(profile.roleLabel, canvas.width / 2, 315);

  drawRoundRect(ctx, 320, 380, 600, 600, 32);
  ctx.fillStyle = "#040b14";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#10b981";
  ctx.stroke();
  if (qrImg) {
    ctx.drawImage(qrImg, 355, 415, 530, 530);
  }

  drawRoundRect(ctx, 180, 1040, canvas.width - 360, 145, 24);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#020617";
  ctx.font = "900 84px Courier New, monospace";
  ctx.fillText(codeText, canvas.width / 2, 1138);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 46px Arial, sans-serif";
  ctx.fillText(nameText, canvas.width / 2, 1265);

  ctx.fillStyle = "#34d399";
  ctx.font = "700 34px Arial, sans-serif";
  ctx.fillText(locationText, canvas.width / 2, 1335);

  if (profile.phone) {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 32px Courier New, monospace";
    ctx.fillText(`TEL: ${profile.phone}`, canvas.width / 2, 1400);
  }

  ctx.fillStyle = "#64748b";
  ctx.font = "700 24px Courier New, monospace";
  ctx.fillText(profile.walletAddress || "0x...", canvas.width / 2, 1510);

  return canvas;
}