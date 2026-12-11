'use client';

import React, { createContext, useContext, useState } from 'react';
import { PrizeTokenKey } from '@/hooks/ePayAgentSystem/useEpayAgentPrizePool';

export type SalaryTabType = 'vaults' | 'overview' | 'activity' | 'all';

interface SalaryTabContextValue {
  activeTab: SalaryTabType;
  setActiveTab: (tab: SalaryTabType) => void;
  selectedToken: PrizeTokenKey;
  setSelectedToken: (token: PrizeTokenKey) => void;
}

const SalaryTabContext = createContext<SalaryTabContextValue>({
  activeTab: 'vaults',
  setActiveTab: () => {},
  selectedToken: 'USDT',
  setSelectedToken: () => {},
});

export const SalaryTabProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeTab, setActiveTab] = useState<SalaryTabType>('vaults');
  const [selectedToken, setSelectedToken] = useState<PrizeTokenKey>('USDT');

  return (
    <SalaryTabContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedToken,
        setSelectedToken,
      }}
    >
      {children}
    </SalaryTabContext.Provider>
  );
};

export const useSalaryTab = () => useContext(SalaryTabContext);