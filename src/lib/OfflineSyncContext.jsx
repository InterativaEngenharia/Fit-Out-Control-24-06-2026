import React, { createContext, useContext } from 'react';
import { useOfflineSync } from './useOfflineSync';

const OfflineSyncContext = createContext(null);

export function OfflineSyncProvider({ children }) {
  const sync = useOfflineSync();
  return (
    <OfflineSyncContext.Provider value={sync}>
      {children}
    </OfflineSyncContext.Provider>
  );
}

export function useOffline() {
  const ctx = useContext(OfflineSyncContext);
  if (!ctx) throw new Error('useOffline must be used inside OfflineSyncProvider');
  return ctx;
}