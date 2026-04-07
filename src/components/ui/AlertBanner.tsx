import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const AlertBanner: React.FC<{ isOffline: boolean }> = ({ isOffline }) => {
  if (!isOffline) return null;
  return (
    <div className="w-full bg-status-hibernating text-yellow-900 px-4 py-2 flex items-center justify-center font-medium shadow-md z-50 relative top-0 overflow-hidden">
        <div className="absolute inset-0 bg-yellow-400/20 animate-pulse"></div>
        <AlertTriangle className="h-5 w-5 mr-3 relative z-10" />
        <span className="relative z-10 font-semibold tracking-wide flex items-center">
            ⚠ Connection lost — showing last cached data
        </span>
    </div>
  );
};
