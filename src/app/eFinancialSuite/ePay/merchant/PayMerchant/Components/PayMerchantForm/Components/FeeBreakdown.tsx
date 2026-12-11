"use client";

interface FeeBreakdownProps {
  cryptoAmount: number;
  clientFeeCrypto: number;
  totalClientDebitedCrypto: number;
  remainingBalanceCrypto: number;
  cryptoSymbol: string;
}

export default function FeeBreakdown({
  cryptoAmount,
  clientFeeCrypto,
  totalClientDebitedCrypto,
  remainingBalanceCrypto,
  cryptoSymbol,
}: FeeBreakdownProps) {
  const decimals = cryptoSymbol === "ECOIN" ? 4 : 6;

  return (
    <div className="bg-[#040b14] border border-slate-800/80 rounded-2xl p-4 space-y-2 text-xs">
      <div className="flex justify-between text-slate-400">
        <span>Valor Nominal ao Comerciante</span>
        <span className="font-bold text-slate-200">
          {cryptoAmount.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>
      <div className="flex justify-between text-slate-400">
        <span>Taxa de Serviço Cliente (0.05% no restante)</span>
        <span className="font-bold text-amber-400">
          +{clientFeeCrypto.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>
      <div className="flex justify-between text-slate-400">
        <span>Saldo Restante Estimado na Carteira</span>
        <span className="font-semibold text-slate-300">
          {remainingBalanceCrypto.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>
      <hr className="border-slate-800" />
      <div className="flex justify-between font-black text-sm">
        <span className="text-slate-200">Total Debitado da Sua Carteira</span>
        <span className="text-emerald-400">
          {totalClientDebitedCrypto.toFixed(decimals)} {cryptoSymbol}
        </span>
      </div>
    </div>
  );
}