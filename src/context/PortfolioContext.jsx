import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../lib/defaultData';
import { loadPortfolioData, savePortfolioData } from '../lib/storage';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(() => structuredClone(DEFAULT_PORTFOLIO_DATA));
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('local');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loadPortfolioData();
      setData(result.data);
      setSource(result.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateData = useCallback(async (nextData) => {
    setData(nextData);
    const result = await savePortfolioData(nextData);
    setSource(result.savedTo);
    return result;
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, loading, source, refresh, updateData }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
