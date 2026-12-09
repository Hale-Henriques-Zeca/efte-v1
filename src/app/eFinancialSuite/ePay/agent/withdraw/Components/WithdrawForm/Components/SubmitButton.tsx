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
  label = "Revisar Levantamento",
}: SubmitButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="w-full h-12 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-black text-sm rounded-xl transition shadow-lg shadow-rose-950/60 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
    >
      {isPending ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{stepStatus || "Processando levantamento..."}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}