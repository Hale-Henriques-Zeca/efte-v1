'use client';

import React, { createContext, useContext, useState } from 'react';

export type CommissionTabType =
  | 'resumo'
  | 'rendimentos'
  | 'historico'
  | 'todas';

interface CommissionTabContextValue {
  activeTab: CommissionTabType;
  setActiveTab: (tab: CommissionTabType) => void;
}

const CommissionTabContext = createContext<CommissionTabContextValue>({
  activeTab: 'resumo',
  setActiveTab: () => {},
});

export const CommissionTabProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeTab, setActiveTab] = useState<CommissionTabType>('resumo');

  return (
    <CommissionTabContext.Provider value={{ activeTab, setActiveTab }}>
      {children}
    </CommissionTabContext.Provider>
  );
};

export const useCommissionTab = () => useContext(CommissionTabContext);