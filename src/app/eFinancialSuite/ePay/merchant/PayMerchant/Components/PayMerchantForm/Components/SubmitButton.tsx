"use client";

import { Loader2 } from "lucide-react";

interface SubmitButtonProps {
  disabled: boolean;
  isPending?: boolean;
  stepStatus?: string;
  onClick: () => void;
  label?: string;
}

export default function SubmitButton({
  disabled,
  isPending = false,
  stepStatus = "",
  onClick,
  label = "Revisar Pagamento",
}: SubmitButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="w-full h-12 bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 hover:opacity-95 text-slate-950 font-black text-sm rounded-xl transition shadow-lg shadow-emerald-950/60 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
    >
      {isPending ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{stepStatus || "Processando pagamento..."}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}