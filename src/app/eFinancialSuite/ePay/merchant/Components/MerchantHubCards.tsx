"use client";

import React from "react";
import Link from "next/link";
import { Store, QrCode, History, ArrowRight, ShieldCheck, Trophy } from "lucide-react";
import { useEpayMerchant } from "@/hooks/ePayMerchant/useEpayMerchant";

export default function MerchantHubCards() {
  const { isMerchant, businessName, hasBoundLeader, clientHistory, merchantHistory } =
    useEpayMerchant();

  const cards = [
    {
      title: "Pagar ao Comerciante",
      subtitle: "Paga Fácil • Instantâneo On-Chain",
      description:
        "Envie pagamentos diretos para a carteira do comerciante em USDT, eDollar, eCoin ou BNB. Taxa de serviço de 0.05% calculada sobre o saldo restante.",
      href: "/eFinancialSuite/ePay/merchant/PayMerchant",
      icon: QrCode,
      badge: "0.05% Cliente • 99.9999% Merchant",
      accent: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30 hover:border-emerald-400",
      iconBg: "bg-emerald-500/15 text-emerald-400",
    },
    {
      title: "Conta do Comerciante",
      subtitle: isMerchant ? businessName || "Conta Comercial Ativa" : "Gestão, Prize Pool & Comissões",
      description:
        "Registe o seu estabelecimento, vincule o seu Merchant Leader, acompanhe o ranking do Prize Pool multi-moeda e saque comissões acumuladas.",
      href: "/eFinancialSuite/ePay/merchant/merchantAccount",
      icon: Store,
      badge: hasBoundLeader ? "Leader Vinculado" : "Vincular Leader",
      accent: "from-[#D4AF37]/20 to-amber-500/5 border-[#D4AF37]/30 hover:border-[#D4AF37]",
      iconBg: "bg-[#D4AF37]/15 text-[#D4AF37]",
    },
    {
      title: "Histórico",
      subtitle: `${clientHistory.length + merchantHistory.length} Transações Registadas`,
      description:
        "Consulte o extrato transparente de pagamentos efetuados e recebidos, incluindo valor nominal, taxa paga (0.05% / 0.0001%) e valor líquido recebido.",
      href: "/eFinancialSuite/ePay/merchant/merchantHistory",
      icon: History,
      badge: "Auditoria On-Chain",
      accent: "from-cyan-500/20 to-blue-500/5 border-cyan-500/30 hover:border-cyan-400",
      iconBg: "bg-cyan-500/15 text-cyan-400",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/30 px-3 py-1 rounded-full mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> ePay Merchant • Paga Fácil
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Pagamentos Comerciais & Rede Merchant
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Liquidação direta carteira-a-carteira com Prize Pool por volume transacionado e partilha de rede.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-xl">
          <Trophy className="w-5 h-5 text-[#D4AF37]" />
          <div className="text-xs">
            <p className="text-slate-400">Recompensa por Volume</p>
            <p className="text-white font-semibold">Prize Pool Multi-Moeda Ativo</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`group relative rounded-2xl border bg-gradient-to-br ${card.accent} p-6 transition-all duration-200 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className={`p-3 rounded-xl ${card.iconBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-950/70 text-slate-300 border border-slate-800">
                    {card.badge}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                  {card.title}
                </h2>
                <p className="text-xs font-medium text-slate-400 mt-0.5">{card.subtitle}</p>
                <p className="text-sm text-slate-300/90 mt-3 leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-sm font-semibold text-white">
                <span>Aceder módulo</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}