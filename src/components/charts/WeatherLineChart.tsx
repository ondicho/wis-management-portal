import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { WeatherReading } from '../../types/wis';
import { format } from 'date-fns';

export const WeatherLineChart: React.FC<{ data: WeatherReading[], dataKey: keyof WeatherReading, color: string, name: string, unit: string }> = ({ data, dataKey, color, name, unit }) => {
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="capturedAt" 
            tickFormatter={(val) => {
              if (!val) return '';
              const d = new Date(val);
              return isNaN(d.getTime()) ? '' : format(d, 'HH:mm');
            }}
            stroke="#94a3b8" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            minTickGap={20}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            stroke="#94a3b8" 
            fontSize={10} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}${unit}`}
            width={35}
          />
          <Tooltip 
            labelFormatter={(val) => {
              if (!val) return '';
              const d = new Date(val);
              return isNaN(d.getTime()) ? '' : format(d, 'HH:mm:ss');
            }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
            itemStyle={{ color: '#1e293b' }}
          />
          <Line 
            type="monotone" 
            dataKey={dataKey as string} 
            stroke={color} 
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
            name={name}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
