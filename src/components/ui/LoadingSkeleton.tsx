import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse w-full max-w-6xl mx-auto space-y-8 p-8">
      <div className="flex gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-200/60 rounded-2xl w-full"></div>)}
      </div>
      <div className="grid grid-cols-3 gap-6">
        {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 bg-gray-200/60 rounded-2xl w-full"></div>)}
      </div>
    </div>
  );
};
