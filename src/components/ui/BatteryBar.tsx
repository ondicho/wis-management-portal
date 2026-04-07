import React from 'react';

export const BatteryBar: React.FC<{ level: number }> = ({ level }) => {
  let color = 'bg-status-alert';
  if (level >= 25) color = 'bg-status-online';
  else if (level >= 15) color = 'bg-status-hibernating';

  return (
    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2 overflow-hidden shadow-inner">
      <div className={`h-full rounded-full transition-all duration-1000 ease-out ${color}`} style={{ width: `${Math.max(0, Math.min(100, level))}%` }}></div>
    </div>
  );
};
