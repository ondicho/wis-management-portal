import React, { createContext, useState, useCallback, useContext } from 'react';
import type { Alert } from '../types/wis';
import { useApiFetch } from '../hooks/useApiFetch';
import { useOfflineCache } from '../hooks/useOfflineCache';
import { usePolling } from '../hooks/usePolling';
import { useAuth } from './AuthContext';
import { parseJavaDateArray } from '../utils/date';

interface AlertContextType {
  alerts: Alert[];
  unreadCount: number;
  loading: boolean;
  isOffline: boolean;
  markAllRead: () => void;
}

export const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { fetchWithAuth } = useApiFetch();
  const { getCachedData, setCachedData } = useOfflineCache();
  const { token } = useAuth();
  
  const endpoint = '/api/v1/alerts';
  const [alerts, setAlerts] = useState<Alert[]>(() => {
    const cached = getCachedData(endpoint) || [];
    return cached.map((a: any) => ({
      ...a,
      timestamp: parseJavaDateArray(a.timestamp),
    }));
  });
  const [loading, setLoading] = useState(!alerts.length);
  const [isOffline, setIsOffline] = useState(false);
  const [unreadCount, setUnreadCount] = useState(alerts.length);

  const fetchAlerts = useCallback(async () => {
    try {
      const data = await fetchWithAuth<any[]>(endpoint);
      const mappedData = data.map(a => ({
        ...a,
        timestamp: parseJavaDateArray(a.timestamp),
      }));
      setAlerts(mappedData);
      setCachedData(endpoint, mappedData);
      setIsOffline(false);
      setUnreadCount(data.length);
    } catch (err: any) {
      if (err.message !== 'Unauthorized') setIsOffline(true);
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth, setCachedData]);

  // Poll only if logged in
  usePolling(() => { if (token) fetchAlerts() }, token ? 15000 : null);

  const markAllRead = useCallback(() => {
    setUnreadCount(0);
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, unreadCount, loading, isOffline, markAllRead }}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlerts must be used within an AlertProvider');
  return context;
};
