import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStations } from '../context/StationsContext';
import { useApiFetch } from '../hooks/useApiFetch';
import type { WeatherReading } from '../types/wis';
import { parseJavaDateArray } from '../utils/date';
import { StatusBadge } from '../components/ui/StatusBadge';
import { BatteryBar } from '../components/ui/BatteryBar';
import { WeatherLineChart } from '../components/charts/WeatherLineChart';
import { ChevronLeft, MapPin, Loader2, Calendar } from 'lucide-react';
import { format, subDays, parseISO } from 'date-fns';

export const StationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { stations } = useStations();
  const { fetchWithAuth } = useApiFetch();
  
  const [station, setStation] = useState<any>(stations.find(s => s.stationId === id) || null);

  useEffect(() => {
    if (!id) return;
    const fetchStation = async () => {
      try {
        const data = await fetchWithAuth<any>(`/api/v1/stations/${id}`);
        setStation({
          ...data,
          lastSeen: parseJavaDateArray(data.lastSeen),
          registeredAt: data.registeredAt ? parseJavaDateArray(data.registeredAt) : undefined,
        });
      } catch (err) {
        console.error("Failed to fetch individual station", err);
      }
    };
    fetchStation();
  }, [id, fetchWithAuth]);

  const [startDate, setStartDate] = useState(format(subDays(new Date(), 1), "yyyy-MM-dd'T'HH:mm:ss"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"));
  
  const [history, setHistory] = useState<WeatherReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const rowsPerPage = 25;

  useEffect(() => {
    if (!id) return;
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await fetchWithAuth<any[]>(`/api/v1/weather/history?stationId=${id}&from=${startDate}&to=${endDate}`);
        const mappedData = data.map((reading) => ({
          ...reading,
          capturedAt: parseJavaDateArray(reading.capturedAt),
          receivedAt: parseJavaDateArray(reading.receivedAt),
        }));
        setHistory(mappedData);
        setPage(1);
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [id, startDate, endDate, fetchWithAuth]);

  const paginatedData = useMemo(() => {
    return history.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  }, [history, page]);

  const totalPages = Math.ceil(history.length / rowsPerPage);

  if (!station) return <div className="p-8">Station not found.</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto mb-20 animate-fade-in">
      <Link to="/stations" className="inline-flex items-center text-xs font-extrabold tracking-wider text-gray-500 hover:text-primary transition-colors mb-6 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
        <ChevronLeft className="h-4 w-4 mr-1" /> BACK TO REGISTRY
      </Link>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-primary/20"></div>
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">{station.name}</h2>
            <StatusBadge status={station.status} />
          </div>
          <div className="flex items-center gap-6">
            <p className="text-sm font-mono font-bold text-gray-500 bg-gray-50 px-2 py-0.5 rounded">{station.stationId}</p>
            <div className="flex items-center text-xs font-bold text-gray-500 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 text-primary">
              <MapPin className="h-3.5 w-3.5 mr-1.5" />
              {station.gpsLocation}
            </div>
          </div>
        </div>
        <div className="mt-6 md:mt-0 w-full md:w-64 bg-gray-50 p-5 rounded-2xl border border-gray-100 shadow-inner">
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-extrabold text-gray-500 uppercase tracking-widest">Battery</span>
                <span className="text-sm font-mono font-bold text-gray-900">${station.batteryLevel.toFixed(1)}%</span>
            </div>
            <BatteryBar level={station.batteryLevel} />
        </div>
      </div>

      <div className="flex items-center gap-4 mb-8 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm w-fit">
        <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20">
            <Calendar className="h-5 w-5 text-primary" />
        </div>
        <div className="flex items-center gap-3">
            <input type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} className="text-sm font-bold px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-gray-50 text-gray-700 shadow-sm" />
            <span className="text-gray-300 font-bold">—</span>
            <input type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)} className="text-sm font-bold px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-gray-50 text-gray-700 shadow-sm" />
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <p className="text-sm font-bold text-gray-400 tracking-widest uppercase">Fetching Telemetry...</p>
            </div>
        </div>
      ) : (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-7 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50">
                    <h3 className="text-[10px] font-extrabold text-orange-500/80 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-orange-500"></span> Temperature (°C)
                    </h3>
                    <WeatherLineChart data={history} dataKey="temperatureC" color="#f97316" name="Temp" unit="°C" />
                </div>
                <div className="bg-white p-7 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50">
                    <h3 className="text-[10px] font-extrabold text-blue-500/80 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span> Humidity (%)
                    </h3>
                    <WeatherLineChart data={history} dataKey="humidity" color="#3b82f6" name="Humidity" unit="%" />
                </div>
                <div className="bg-white p-7 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50">
                    <h3 className="text-[10px] font-extrabold text-purple-500/80 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-purple-500"></span> Pressure (hPa)
                    </h3>
                    <WeatherLineChart data={history} dataKey="pressureHpa" color="#a855f7" name="Pressure" unit="hPa" />
                </div>
                <div className="bg-white p-7 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50">
                    <h3 className="text-[10px] font-extrabold text-slate-500/80 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-500"></span> Wind Speed (km/h)
                    </h3>
                    <WeatherLineChart data={history} dataKey="windSpeedKmh" color="#64748b" name="Wind" unit="km" />
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden relative">
                <div className="px-8 py-6 border-b border-gray-100 bg-slate-50/50">
                    <h3 className="text-sm font-extrabold text-gray-900 tracking-wide uppercase">Raw Telemetry Data</h3>
                </div>
                <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-white">
                        <tr>
                            <th className="px-8 py-5 text-left text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Timestamp</th>
                            <th className="px-8 py-5 text-left text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Temp</th>
                            <th className="px-8 py-5 text-left text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Humidity</th>
                            <th className="px-8 py-5 text-left text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Pressure</th>
                            <th className="px-8 py-5 text-left text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Wind</th>
                            <th className="px-8 py-5 text-left text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Battery</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-50">
                        {paginatedData.map((row, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-8 py-4 whitespace-nowrap text-xs font-bold text-gray-500">{row.capturedAt ? format(parseISO(row.capturedAt), 'yyyy-MM-dd HH:mm:ss') : 'N/A'}</td>
                                <td className="px-8 py-4 whitespace-nowrap text-xs font-mono font-bold text-gray-900">{row.temperatureC?.toFixed(1) ?? 'N/A'}°C</td>
                                <td className="px-8 py-4 whitespace-nowrap text-xs font-mono font-bold text-gray-900">{row.humidity?.toFixed(0) ?? 'N/A'}%</td>
                                <td className="px-8 py-4 whitespace-nowrap text-xs font-mono font-bold text-gray-900">{row.pressureHpa?.toFixed(0) ?? 'N/A'} hPa</td>
                                <td className="px-8 py-4 whitespace-nowrap text-xs font-mono font-bold text-gray-900">{row.windSpeedKmh?.toFixed(1) ?? 'N/A'} km/h</td>
                                <td className="px-8 py-4 whitespace-nowrap text-xs font-mono font-bold text-gray-400">{row.batteryLevel !== undefined ? row.batteryLevel.toFixed(1) + '%' : 'N/A'}</td>
                            </tr>
                        ))}
                        {history.length === 0 && (
                            <tr><td colSpan={6} className="px-8 py-16 text-center text-sm font-extrabold text-gray-400 uppercase tracking-widest bg-gray-50/50">No telemetry data available</td></tr>
                        )}
                    </tbody>
                </table>
                </div>
                {totalPages > 1 && (
                    <div className="px-8 py-5 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Page <span className="text-gray-900">{page}</span> of {totalPages}</p>
                        <div className="flex gap-3">
                            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-5 py-2.5 border border-gray-200 rounded-xl text-xs font-extrabold disabled:opacity-30 hover:bg-white hover:shadow-sm transition-all bg-white text-gray-700 tracking-wider">PREV</button>
                            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-5 py-2.5 border border-gray-200 rounded-xl text-xs font-extrabold disabled:opacity-30 hover:bg-white hover:shadow-sm transition-all bg-white text-gray-700 tracking-wider">NEXT</button>
                        </div>
                    </div>
                )}
            </div>
        </>
      )}
    </div>
  );
};
