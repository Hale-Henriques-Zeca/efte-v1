"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import "@rainbow-me/rainbowkit/styles.css";
import { RainbowKitProvider, getDefaultConfig } from "@rainbow-me/rainbowkit";
import { WagmiProvider, http, fallback } from "wagmi";
import { bsc } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LanguageProvider } from "@/components/language/i18n/context/LanguageProvider";
import { TradingWalletProvider } from "@/contexts/TradingWalletContext";
import { DexWalletProvider } from "@/contexts/DexWalletContext";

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
    <LanguageProvider>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider>
            <TradingWalletProvider>
              <DexWalletProvider>{children}</DexWalletProvider>
            </TradingWalletProvider>
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </LanguageProvider>
  );
}

export default Providers;