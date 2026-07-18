import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import * as db from '../services/database.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [prizes, setPrizes] = useState([]);
  const [settings, setSettings] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [p, s] = await Promise.all([db.getPrizes(), db.getSettings()]);
      setPrizes(p);
      setSettings(s);
    } catch (err) {
      console.error(err);
      setError('Could not load app data. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [c, h] = await Promise.all([db.getCoupons(), db.getHistory()]);
      setCoupons(c);
      setHistory(h);
    } catch (err) {
      console.error(err);
      setError('Could not load coupons/history.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  /** Updates local prize state only, without writing to the database.
   * Used after db.recordSpinResult() has already persisted the change. */
  function setPrizesLocal(newPrizes) {
    setPrizes(newPrizes);
  }

  async function updatePrizes(newPrizes) {
    setPrizes(newPrizes); // optimistic update
    try {
      await db.savePrizes(newPrizes);
    } catch (err) {
      console.error(err);
      setError('Could not save prize changes. Reloading data...');
      await loadAll();
      throw err;
    }
  }

  async function removePrize(prizeId) {
    const previous = prizes;
    setPrizes(previous.filter((p) => p.id !== prizeId));
    try {
      await db.deletePrize(prizeId);
    } catch (err) {
      console.error(err);
      setError('Could not delete the prize.');
      setPrizes(previous);
      throw err;
    }
  }

  async function updateSettings(newSettings) {
    const previous = settings;
    setSettings(newSettings);
    try {
      await db.saveSettings(newSettings);
    } catch (err) {
      console.error(err);
      setError('Could not save settings.');
      setSettings(previous);
      throw err;
    }
  }

  const value = {
    prizes,
    settings,
    coupons,
    history,
    isLoading,
    error,
    setError,
    refresh: loadAll,
    loadAdminData,
    updatePrizes,
    setPrizesLocal,
    removePrize,
    updateSettings
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
