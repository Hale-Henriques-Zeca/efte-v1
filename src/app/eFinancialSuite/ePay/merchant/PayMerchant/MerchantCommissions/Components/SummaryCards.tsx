'use client';

import React from 'react';
import DailyCommissionCard from './DailyCommissionCard';
import WeeklyCommissionCard from './WeeklyCommissionCard';
import MonthlyCommissionCard from './MonthlyCommissionCard';
import LifetimeCommissionCard from './LifetimeCommissionCard';
import CurrencyTotals from './CurrencyTotals';
import USDTotals from './USDTotals';
import LocalCurrencyTotals from './LocalCurrencyTotals';
import {
  CommissionTokenKey,
  TokenCommissionStats,
} from '@/hooks/ePayAgentSystem/useEpayCommissionRegister';

interface SummaryCardsProps {
  todayUsd?: number;
  weekUsd?: number;
  monthUsd?: number;
  lifetimeUsd?: number;
  pendingTotalUsd?: number;
  totalTxCount?: number;
  statsByToken?: Record<CommissionTokenKey, TokenCommissionStats>;
  claimingToken?: CommissionTokenKey | null;
  onClaim?: (token: CommissionTokenKey) => void;
  isConnected?: boolean;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  todayUsd = 0,
  weekUsd = 0,
  monthUsd = 0,
  lifetimeUsd = 0,
  pendingTotalUsd = 0,
  totalTxCount = 0,
  statsByToken,
  claimingToken,
  onClaim,
  isConnected = false,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DailyCommissionCard todayUsd={todayUsd} />
        <WeeklyCommissionCard weekUsd={weekUsd} />
        <MonthlyCommissionCard monthUsd={monthUsd} />
        <LifetimeCommissionCard
          lifetimeUsd={lifetimeUsd}
          totalTxCount={totalTxCount}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <CurrencyTotals
            statsByToken={statsByToken}
            claimingToken={claimingToken}
            onClaim={onClaim}
            isConnected={isConnected}
          />
        </div>
        <div className="flex flex-col gap-3 justify-center">
          <USDTotals pendingUsd={pendingTotalUsd} />
          <LocalCurrencyTotals pendingUsd={pendingTotalUsd} />
        </div>
      </div>
    </div>
  );
};

export default SummaryCards;