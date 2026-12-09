import { publicClient } from "@/lib/publicClient";
import { useMarketStore } from "@/store/marketStore";
import { ecoinPrimarySaleAbi } from "@/lib/abis/ecoinPrimarySaleAbi";
import { ecoinSecondaryMarketAbi } from "@/lib/abis/ecoinSecondaryMarketAbi";

const PRIMARY = process.env.NEXT_PUBLIC_PRIMARY_SALE_ADDRESS as `0x${string}`;
const SECONDARY = process.env.NEXT_PUBLIC_SECONDARY_MARKET_ADDRESS as `0x${string}`;

export function startMarketListener() {
  const addTrade = useMarketStore.getState().addTrade;

  // BUY EVENTS
  if (PRIMARY) {
    publicClient.watchContractEvent({
      address: PRIMARY,
      abi: ecoinPrimarySaleAbi,
      eventName: "Bought",
      onLogs: (logs) => {
        logs.forEach((log) => {
          const amount = Number(log.args.amount ?? 0n) / 1e18;
          const price = Number(log.args.price ?? 0n) / 1e18;

          addTrade({
            price,
            amount,
            side: "buy",
            time: Date.now(),
          });
        });
      },
    });
  }

  // SELL EVENTS
  if (SECONDARY) {
    publicClient.watchContractEvent({
      address: SECONDARY,
      abi: ecoinSecondaryMarketAbi,
      eventName: "Sold",
      onLogs: (logs) => {
        logs.forEach((log) => {
          const amount = Number(log.args.amount ?? 0n) / 1e18;
          const price = Number(log.args.price ?? 0n) / 1e18;

          addTrade({
            price,
            amount,
            side: "sell",
            time: Date.now(),
          });
        });
      },
    });
  }
}