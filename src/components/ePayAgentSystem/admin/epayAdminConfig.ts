export type EpayAdminFeedbackState = {
  type: "success" | "error";
  message: string;
  txHash?: `0x${string}`;
} | null;

export type EpayExecuteTxFn = (
  actionKey: string,
  successLabel: string,
  fn: () => Promise<`0x${string}`>,
  onSuccessReset?: () => void
) => Promise<void>;

export function extractEpayAdminError(err: unknown): string {
  if (!err || typeof err !== "object") {
    return "Erro inesperado ao executar a transação on-chain.";
  }
  const e = err as {
    shortMessage?: string;
    message?: string;
    cause?: { reason?: string; shortMessage?: string };
  };
  const msg =
    e.cause?.reason ||
    e.cause?.shortMessage ||
    e.shortMessage ||
    e.message ||
    "Falha na transação on-chain.";

  if (msg.toLowerCase().includes("user rejected")) {
    return "Transação cancelada pelo utilizador na carteira.";
  }
  if (msg.toLowerCase().includes("caller is not the owner")) {
    return "Apenas a carteira Owner do contrato EPayAgentSystem pode executar esta ação.";
  }
  return msg.length > 180 ? `${msg.slice(0, 180)}...` : msg;
}

export function shortenAddress(addr?: string): string {
  if (!addr) return "—";
  if (addr === "0x0000000000000000000000000000000000000000") {
    return "0x0000...0000 (Não definido)";
  }
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}