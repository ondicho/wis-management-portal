import { useCallback } from 'react';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8345';

export function useApiFetch() {
  const fetchWithAuth = useCallback(async <T,>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const token = localStorage.getItem('wis_token');
    const headers = new Headers(options.headers || {});
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    if (!headers.has('Content-Type') && options.method && options.method !== 'GET') {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (res.status === 401 && endpoint !== '/api/v1/auth/login') {
      localStorage.removeItem('wis_token');
      window.location.href = '/login?reason=session_expired';
      throw new Error('Unauthorized');
    }
    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }
    return res.json() as Promise<T>;
  }, []);

  return { fetchWithAuth };
}
