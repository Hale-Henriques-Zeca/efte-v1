"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import "@rainbow-me/rainbowkit/styles.css";
import { RainbowKitProvider, getDefaultConfig } from "@rainbow-me/rainbowkit";
import { WagmiProvider, http, fallback } from "wagmi";
import { bsc } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { CacheContextProvider } from "@/components/language/i18n/context/CacheContext";
import { LanguageProvider } from "@/components/language/i18n/context/LanguageProvider";
import { TranslationProvider } from "@/components/language/i18n/context/TranslationProvider";
import { TradingWalletProvider } from "@/contexts/TradingWalletContext";
import { DexWalletProvider } from "@/contexts/DexWalletContext";

// Evita ReferenceError: indexedDB is not defined durante next build (SSR)
if (typeof window === "undefined") {
  (globalThis as Record<string, unknown>).indexedDB = {
    open: () => ({
      onupgradeneeded: null,
      onsuccess: null,
      onerror: null,
    }),
  };
}

const config = getDefaultConfig({
  appName: "EFTE – EdenKingDom Financial Tools Empire",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "",
  chains: [bsc],
  transports: {
    [bsc.id]: fallback([
      http("https://bsc-dataseed.binance.org"),
      http("https://bsc-dataseed1.defibit.io"),
      http("https://bsc-dataseed1.ninicoin.io"),
      http("https://bsc-rpc.publicnode.com"),
      http("https://1rpc.io/bnb"),
    ]),
  },
  ssr: true,
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <CacheContextProvider>
      <LanguageProvider>
        <TranslationProvider>
          <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
              <RainbowKitProvider>
                <TradingWalletProvider>
                  <DexWalletProvider>{children}</DexWalletProvider>
                </TradingWalletProvider>
              </RainbowKitProvider>
            </QueryClientProvider>
          </WagmiProvider>
        </TranslationProvider>
      </LanguageProvider>
    </CacheContextProvider>
  );
}

export default Providers;