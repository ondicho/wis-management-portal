import React from 'react';
import type { StationStatus } from '../../types/wis';

export const StatusBadge: React.FC<{ status: StationStatus }> = ({ status }) => {
  const colors = {
    ONLINE: 'bg-status-online text-white',
    OFFLINE: 'bg-status-offline text-white',
    HIBERNATING: 'bg-status-hibernating text-yellow-900',
  };

  return (
    <span className={`px-2.5 py-1 text-xs font-bold tracking-wide rounded-full shadow-sm border border-black/5 ${colors[status]}`}>
      {status}
    </span>
  );
};
