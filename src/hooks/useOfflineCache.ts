import { useCallback } from 'react';

export function useOfflineCache() {
  const getCachedData = useCallback(<T,>(endpoint: string): T | null => {
    try {
      const item = localStorage.getItem(`cache:${endpoint}`);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }, []);

  const setCachedData = useCallback((endpoint: string, data: any) => {
    try {
      localStorage.setItem(`cache:${endpoint}`, JSON.stringify(data));
    } catch (e) {
      console.error("Cache limit exceeded", e);
    }
  }, []);

  return { getCachedData, setCachedData };
}
