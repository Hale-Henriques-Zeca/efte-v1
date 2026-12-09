export interface LocalPaymentRail {
  id: string;
  label: string;
  category: "CASH" | "MOBILE_MONEY" | "BANK" | "INSTANT";
}

const UNIVERSAL_FALLBACK_RAILS: LocalPaymentRail[] = [
  { id: "CASH_AGENT", label: "Dinheiro Físico (Balcão Agente)", category: "CASH" },
  { id: "LOCAL_BANK", label: "Transferência Bancária Local", category: "BANK" },
  { id: "MOBILE_WALLET", label: "Carteira Móvel Local", category: "MOBILE_MONEY" },
];

export const LOCAL_BANKING_BY_CURRENCY: Record<string, LocalPaymentRail[]> = {
  // Moçambique (MZN)
  MZN: [
    { id: "CASH_AGENT", label: "Dinheiro Físico (Balcão Agente)", category: "CASH" },
    { id: "MPESA", label: "M-Pesa (Vodacom)", category: "MOBILE_MONEY" },
    { id: "EMOLA", label: "e-Mola (Movitel)", category: "MOBILE_MONEY" },
    { id: "MKESH", label: "mKesh (Tmcel)", category: "MOBILE_MONEY" },
    { id: "BIM", label: "Millennium bim / Smart IZI", category: "BANK" },
    { id: "BCI", label: "Banco BCI", category: "BANK" },
    { id: "STANDARD_BANK_MZ", label: "Standard Bank Moçambique", category: "BANK" },
    { id: "ACCESS_BANK_MZ", label: "Access Bank Mozambique", category: "BANK" },
    { id: "ABSA_MZ", label: "Absa Bank Moçambique", category: "BANK" },
  ],
  // África do Sul (ZAR)
  ZAR: [
    { id: "CASH_AGENT", label: "Cash at Agent Desk", category: "CASH" },
    { id: "PAYSHAP", label: "PayShap Instant", category: "INSTANT" },
    { id: "FNB", label: "FNB / eWallet", category: "BANK" },
    { id: "CAPITEC", label: "Capitec Bank", category: "BANK" },
    { id: "STANDARD_BANK_ZA", label: "Standard Bank SA", category: "BANK" },
    { id: "ABSA_ZA", label: "Absa / CashSend", category: "BANK" },
    { id: "NEDBANK", label: "Nedbank", category: "BANK" },
  ],
  // Angola (AOA)
  AOA: [
    { id: "CASH_AGENT", label: "Dinheiro Físico (Agente)", category: "CASH" },
    { id: "MULTICAIXA", label: "Multicaixa Express", category: "INSTANT" },
    { id: "BAI", label: "Banco BAI", category: "BANK" },
    { id: "BFA", label: "Banco BFA", category: "BANK" },
    { id: "BIC", label: "Banco BIC", category: "BANK" },
    { id: "UNITEL_MONEY", label: "Unitel Money", category: "MOBILE_MONEY" },
    { id: "AFRIMONEY", label: "Afrimoney", category: "MOBILE_MONEY" },
  ],
  // Brasil (BRL)
  BRL: [
    { id: "PIX", label: "PIX Instantâneo", category: "INSTANT" },
    { id: "CASH_AGENT", label: "Dinheiro em Espécie (Agente)", category: "CASH" },
    { id: "NUBANK", label: "Nubank / TED", category: "BANK" },
    { id: "ITAU", label: "Itaú / Banco do Brasil", category: "BANK" },
  ],
  // Quénia (KES)
  KES: [
    { id: "MPESA_KE", label: "M-Pesa Safaricom", category: "MOBILE_MONEY" },
    { id: "AIRTEL_KE", label: "Airtel Money Kenya", category: "MOBILE_MONEY" },
    { id: "PESALINK", label: "PesaLink / Equity Bank / KCB", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Tanzânia (TZS)
  TZS: [
    { id: "MPESA_TZ", label: "M-Pesa Vodacom TZ", category: "MOBILE_MONEY" },
    { id: "TIGOPESA", label: "Mixx by Yas (Tigo Pesa)", category: "MOBILE_MONEY" },
    { id: "AIRTEL_TZ", label: "Airtel Money TZ", category: "MOBILE_MONEY" },
    { id: "CRDB_NMB", label: "CRDB / NMB Bank", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Uganda (UGX)
  UGX: [
    { id: "MTN_MOMO_UG", label: "MTN MoMo Uganda", category: "MOBILE_MONEY" },
    { id: "AIRTEL_UG", label: "Airtel Money Uganda", category: "MOBILE_MONEY" },
    { id: "STANBIC_UG", label: "Stanbic / Centenary Bank", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Zâmbia (ZMW)
  ZMW: [
    { id: "MTN_MOMO_ZM", label: "MTN MoMo Zambia", category: "MOBILE_MONEY" },
    { id: "AIRTEL_ZM", label: "Airtel Money Zambia", category: "MOBILE_MONEY" },
    { id: "ZAMTEL", label: "Zamtel Kwacha", category: "MOBILE_MONEY" },
    { id: "ZANACO_FNB", label: "Zanaco / FNB Zambia", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Malawi (MWK)
  MWK: [
    { id: "AIRTEL_MW", label: "Airtel Money Malawi", category: "MOBILE_MONEY" },
    { id: "TNM_MPAMBA", label: "TNM Mpamba", category: "MOBILE_MONEY" },
    { id: "NATIONAL_BANK_MW", label: "National Bank / Standard Bank MW", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Zimbabwe (ZWL)
  ZWL: [
    { id: "ECOCASH", label: "EcoCash", category: "MOBILE_MONEY" },
    { id: "INNBUCKS", label: "InnBucks / OneMoney", category: "MOBILE_MONEY" },
    { id: "CBZ_FBC", label: "CBZ / FBC / Stanbic Bank", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash USD/ZiG at Agent", category: "CASH" },
  ],
  // Nigéria (NGN)
  NGN: [
    { id: "NIP_NG", label: "Bank Transfer (NIP / GTBank / Access / Zenith)", category: "BANK" },
    { id: "OPAY_PALMPAY", label: "OPay / PalmPay / Moniepoint", category: "MOBILE_MONEY" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Gana (GHS)
  GHS: [
    { id: "MTN_MOMO_GH", label: "MTN MoMo Ghana", category: "MOBILE_MONEY" },
    { id: "TELECEL_CASH", label: "Telecel Cash / ATMoney", category: "MOBILE_MONEY" },
    { id: "GHIPSS", label: "GhIPSS Instant Bank Transfer", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Estados Unidos (USD)
  USD: [
    { id: "ZELLE", label: "Zelle Instant", category: "INSTANT" },
    { id: "ACH_WIRE", label: "ACH / Domestic Wire", category: "BANK" },
    { id: "VENMO_CASHAPP", label: "Venmo / Cash App", category: "MOBILE_MONEY" },
    { id: "CASH_AGENT", label: "Cash at Agent Desk", category: "CASH" },
  ],
  // União Europeia / Portugal (EUR)
  EUR: [
    { id: "SEPA_INSTANT", label: "SEPA Instant Credit Transfer", category: "INSTANT" },
    { id: "MBWAY", label: "MB WAY / Multibanco (PT)", category: "MOBILE_MONEY" },
    { id: "REVOLUT_N26", label: "Revolut / N26 / IBAN", category: "BANK" },
    { id: "CASH_AGENT", label: "Dinheiro Físico (Agente)", category: "CASH" },
  ],
  // Reino Unido (GBP)
  GBP: [
    { id: "FASTER_PAYMENTS", label: "UK Faster Payments", category: "INSTANT" },
    { id: "MONZO_REVOLUT", label: "Monzo / Revolut / Barclays", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Índia (INR)
  INR: [
    { id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", category: "INSTANT" },
    { id: "IMPS_NEFT", label: "IMPS / NEFT Bank Transfer", category: "BANK" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
  // Emirados Árabes Unidos (AED)
  AED: [
    { id: "AANI_UAE", label: "Aani Instant / Emirates NBD / ADCB", category: "INSTANT" },
    { id: "CASH_AGENT", label: "Cash at Agent", category: "CASH" },
  ],
};

export function getLocalBankingMethods(currencyCode: string): LocalPaymentRail[] {
  return LOCAL_BANKING_BY_CURRENCY[currencyCode.toUpperCase()] ?? UNIVERSAL_FALLBACK_RAILS;
}