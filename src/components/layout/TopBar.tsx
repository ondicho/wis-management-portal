import React from 'react';
import { useStations } from '../../context/StationsContext';
import { useAlerts } from '../../context/AlertContext';

export const TopBar: React.FC = () => {
  const { isOffline: stationsOffline } = useStations();
  const { isOffline: alertsOffline } = useAlerts();

  const isLive = !stationsOffline && !alertsOffline;

  return (
    <div className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shadow-sm">
      <div>
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">Active Overview</h2>
        <p className="text-xs text-gray-500 font-medium mt-0.5 tracking-wide">Monitoring remote telemetry in real-time</p>
      </div>
      
      <div className="flex items-center gap-2.5 bg-gray-50 px-4 py-2 rounded-full border border-gray-200">
        <div className={`w-2.5 h-2.5 rounded-full ${isLive ? 'bg-status-online animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-status-hibernating shadow-[0_0_8px_rgba(251,191,36,0.6)]'}`}></div>
        <span className="text-xs font-bold tracking-wider text-gray-700 uppercase">
          {isLive ? 'Live Connection' : 'Cached Data'}
        </span>
      </div>
    </div>
  );
};
