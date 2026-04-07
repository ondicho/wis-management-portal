import { useEffect, useRef } from 'react';

export function usePolling(callback: () => void, delayMs: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delayMs !== null) {
      callback(); // Initial call
      const id = setInterval(() => savedCallback.current(), delayMs);
      return () => clearInterval(id);
    }
  }, [delayMs]);
}
