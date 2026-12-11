'use client';

import React, { createContext, useContext, useState } from 'react';
import { LeaderTokenKey } from '@/hooks/ePayAgentSystem/useAgentLeaderOffice';

export type LeaderTabType = 'vaults' | 'network' | 'history' | 'all';

interface LeaderTabContextValue {
  activeTab: LeaderTabType;
  setActiveTab: (tab: LeaderTabType) => void;
  selectedToken: LeaderTokenKey;
  setSelectedToken: (token: LeaderTokenKey) => void;
}

const LeaderTabContext = createContext<LeaderTabContextValue>({
  activeTab: 'vaults',
  setActiveTab: () => {},
  selectedToken: 'USDT',
  setSelectedToken: () => {},
});

export const LeaderTabProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeTab, setActiveTab] = useState<LeaderTabType>('vaults');
  const [selectedToken, setSelectedToken] = useState<LeaderTokenKey>('USDT');

  return (
    <LeaderTabContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedToken,
        setSelectedToken,
      }}
    >
      {children}
    </LeaderTabContext.Provider>
  );
};

export const useLeaderTab = () => useContext(LeaderTabContext);