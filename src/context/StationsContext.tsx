import React, { createContext, useState, useCallback, useContext } from 'react';
import type { Station } from '../types/wis';
import { useApiFetch } from '../hooks/useApiFetch';
import { useOfflineCache } from '../hooks/useOfflineCache';
import { parseJavaDateArray } from '../utils/date';
import { usePolling } from '../hooks/usePolling';
import { useAuth } from './AuthContext';

interface StationsContextType {
  stations: Station[];
  loading: boolean;
  isOffline: boolean;
  refresh: () => Promise<void>;
}

export const StationsContext = createContext<StationsContextType | undefined>(undefined);

export const StationsProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { fetchWithAuth } = useApiFetch();
  const { getCachedData, setCachedData } = useOfflineCache();
  const { token } = useAuth();
  const endpoint = '/api/v1/stations';
  
  const [stations, setStations] = useState<Station[]>(() => {
    const cached = getCachedData(endpoint) || [];
    return cached.map((s: any) => ({
      ...s,
      lastSeen: parseJavaDateArray(s.lastSeen),
      registeredAt: s.registeredAt ? parseJavaDateArray(s.registeredAt) : undefined,
    }));
  });
  const [loading, setLoading] = useState(!stations.length);
  const [isOffline, setIsOffline] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchWithAuth<any[]>(endpoint);
      const mappedData = data.map(s => ({
        ...s,
        lastSeen: parseJavaDateArray(s.lastSeen),
        registeredAt: s.registeredAt ? parseJavaDateArray(s.registeredAt) : undefined,
      }));
      setStations(mappedData);
      setCachedData(endpoint, mappedData);
      setIsOffline(false);
    } catch (err: any) {
      if (err.message !== 'Unauthorized') setIsOffline(true);
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth, setCachedData]);

  // Poll only if logged in
  usePolling(() => { if (token) refresh() }, token ? 15000 : null);

  return (
    <StationsContext.Provider value={{ stations, loading, isOffline, refresh }}>
      {children}
    </StationsContext.Provider>
  );
};

export const useStations = () => {
  const context = useContext(StationsContext);
  if (!context) throw new Error('useStations must be used within a StationsProvider');
  return context;
};
