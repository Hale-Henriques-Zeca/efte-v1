"use client";

import { Calculator } from "lucide-react";

interface SubmitButtonProps {
  disabled: boolean;
  onClick: () => void;
  label?: string;
}

export default function SubmitButton({
  disabled,
  onClick,
  label = "Gerar Ficha de Depósito & Ver QR",
}: SubmitButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 disabled:cursor-not-allowed cursor-pointer"
    >
      <Calculator className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}