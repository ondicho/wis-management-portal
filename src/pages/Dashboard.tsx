import React, { useState, useCallback } from 'react';
import { useStations } from '../context/StationsContext';
import { useAlerts } from '../context/AlertContext';
import { useApiFetch } from '../hooks/useApiFetch';
import { useOfflineCache } from '../hooks/useOfflineCache';
import { usePolling } from '../hooks/usePolling';
import { parseJavaDateArray } from '../utils/date';
import type { WeatherReading } from '../types/wis';
import { StatusBadge } from '../components/ui/StatusBadge';
import { BatteryBar } from '../components/ui/BatteryBar';
import { WeatherLineChart } from '../components/charts/WeatherLineChart';
import { Activity, Wind, Droplets, Thermometer, Radio, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { stations } = useStations();
  const { alerts } = useAlerts();
  const { fetchWithAuth } = useApiFetch();
  const { getCachedData, setCachedData } = useOfflineCache();

  const [history, setHistory] = useState<Record<string, WeatherReading[]>>(() => {
    const cached = getCachedData<Record<string, any[]>>('dashboard:history') || {};
    const mapped: Record<string, WeatherReading[]> = {};
    for (const key in cached) {
      mapped[key] = cached[key].map(reading => ({
        ...reading,
        capturedAt: parseJavaDateArray(reading.capturedAt || reading.recordedAt),
        receivedAt: parseJavaDateArray(reading.receivedAt),
      }));
    }
    return mapped;
  });

  const fetchLatest = useCallback(async () => {
    try {
      const data = await fetchWithAuth<any[]>('/api/v1/weather/latest');
      setHistory(prev => {
        const next = { ...prev };
        data.forEach((unmappedReading: any) => {
          const reading: WeatherReading = {
            ...unmappedReading,
            capturedAt: parseJavaDateArray(unmappedReading.capturedAt),
            receivedAt: parseJavaDateArray(unmappedReading.receivedAt),
          };
          const stHistory = next[reading.stationId] || [];
          next[reading.stationId] = [...stHistory, reading].slice(-20);
        });
        setCachedData('dashboard:history', next);
        return next;
      });
    } catch (err) { }
  }, [fetchWithAuth, setCachedData]);

  usePolling(fetchLatest, 10000);

  const onlineCount = stations.filter(s => s.status === 'ONLINE').length;
  const offlineCount = stations.filter(s => s.status === 'OFFLINE').length;

  return (
    <div className="p-8 max-w-7xl mx-auto mb-20 animate-fade-in">
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-xs font-bold tracking-wider uppercase mb-1">Total Stations</p>
                <p className="text-3xl font-extrabold text-gray-900">{stations.length}</p>
            </div>
            <div className="bg-blue-50/50 p-3.5 rounded-xl border border-blue-100/50"><Radio className="w-7 h-7 text-primary" /></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-xs font-bold tracking-wider uppercase mb-1">Online</p>
                <p className="text-3xl font-extrabold text-status-online">{onlineCount}</p>
            </div>
            <div className="bg-green-50/50 p-3.5 rounded-xl border border-green-100/50"><Activity className="w-7 h-7 text-status-online" /></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-xs font-bold tracking-wider uppercase mb-1">Offline</p>
                <p className="text-3xl font-extrabold text-status-offline">{offlineCount}</p>
            </div>
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200"><Radio className="w-7 h-7 text-status-offline" /></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-xs font-bold tracking-wider uppercase mb-1">Active Alerts</p>
                <p className="text-3xl font-extrabold text-status-alert">{alerts.length}</p>
            </div>
            <div className="bg-red-50/50 p-3.5 rounded-xl border border-red-100/50"><Bell className="w-7 h-7 text-status-alert" /></div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
        {stations.map(station => {
          const readings = history[station.stationId] || [];
          const latest = readings[readings.length - 1];

          return (
            <Link key={station.stationId} to={`/stations/${station.stationId}`} className="group block bg-white rounded-3xl shadow-sm border border-gray-100 hover:border-primary/40 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 overflow-hidden">
              <div className="p-7 pb-6 border-b border-gray-50">
                <div className="flex justify-between items-start mb-5 bg-gray-50/50 p-3 rounded-2xl -m-3 mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">{station.name}</h3>
                    <p className="text-xs font-mono font-medium text-gray-500">{station.stationId}</p>
                  </div>
                  <StatusBadge status={station.status} />
                </div>
                
                {latest ? (
                    <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-orange-50 p-2 rounded-lg text-orange-500"><Thermometer className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Temp</p>
                                <p className="font-mono font-bold tracking-tight text-gray-800">{latest.temperatureC?.toFixed(1) ?? 'N/A'}°C</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-50 p-2 rounded-lg text-blue-500"><Droplets className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Humidity</p>
                                <p className="font-mono font-bold tracking-tight text-gray-800">{latest.humidity?.toFixed(0) ?? 'N/A'}%</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-100 p-2 rounded-lg text-slate-500"><Wind className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Wind</p>
                                <p className="font-mono font-bold tracking-tight text-gray-800">{latest.windSpeedKmh?.toFixed(1) ?? 'N/A'} <span className="text-xs text-gray-400">km/h</span></p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="bg-purple-50 p-2 rounded-lg text-purple-500"><Activity className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Pressure</p>
                                <p className="font-mono font-bold tracking-tight text-gray-800">{latest.pressureHpa?.toFixed(0) ?? 'N/A'} <span className="text-xs text-gray-400">hPa</span></p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-[104px] flex items-center justify-center text-sm font-bold text-gray-400 tracking-wide bg-gray-50 rounded-xl border border-gray-100 border-dashed mt-6">NO TELEMETRY DATA</div>
                )}
              </div>
              
              <div className="px-7 py-5 bg-gradient-to-b from-gray-50/50 to-gray-50 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-gray-500 tracking-wide uppercase">Battery</span>
                      <span className="text-xs font-mono font-bold text-gray-700 bg-white px-2 py-0.5 rounded shadow-sm border border-gray-200">{station.batteryLevel.toFixed(1)}%</span>
                  </div>
                  <BatteryBar level={station.batteryLevel} />
                  
                  {readings.length > 1 && (
                      <div className="mt-5 pt-5 border-t border-gray-200/60">
                          <p className="text-[10px] uppercase font-bold text-primary tracking-wider mb-3 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span> Live Temperature</p>
                          <WeatherLineChart data={readings} dataKey="temperatureC" color="#185FA5" name="Temp" unit="°C" />
                      </div>
                  )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
