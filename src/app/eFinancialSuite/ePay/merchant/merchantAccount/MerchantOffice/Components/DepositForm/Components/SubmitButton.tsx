"use client";

import { useEffect, useState } from "react";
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
  label = "Confirmar Depósito para o Cliente",
}: SubmitButtonProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayLabel = mounted ? label : "Conecte a Carteira do Agente";
  const isDisabled = !mounted || disabled;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 disabled:cursor-not-allowed cursor-pointer"
    >
      {mounted && isPending ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{stepStatus || "Processando transação..."}</span>
        </>
      ) : (
        <span>{displayLabel}</span>
      )}
    </button>
  );
}