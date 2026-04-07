import React, { useState } from 'react';
import { useStations } from '../context/StationsContext';
import { StatusBadge } from '../components/ui/StatusBadge';
import { BatteryBar } from '../components/ui/BatteryBar';
import { Search, ChevronRight, MapPin, Clock } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

export const StationsList: React.FC = () => {
  const { stations } = useStations();
  const [search, setSearch] = useState('');

  const filtered = stations.filter(s =>
    (s.name ?? s.stationId).toLowerCase().includes(search.toLowerCase()) ||
    s.stationId.toLowerCase().includes(search.toLowerCase())
  );

  const formatLastSeen = (lastSeen: string | undefined) => {
    if (!lastSeen) return 'Never';
    try {
      const date = typeof lastSeen === 'string' ? parseISO(lastSeen) : new Date(lastSeen);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto pb-20 animate-fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Station Registry</h2>
          <p className="text-gray-500 font-medium mt-1">Manage and monitor all deployed telemetry nodes</p>
        </div>
        <div className="relative w-80">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-2xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm shadow-sm transition-all font-medium text-gray-800"
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>



      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="px-6 py-5 text-left text-[11px] font-extrabold text-gray-500 uppercase tracking-widest">Station</th>
                <th className="px-6 py-5 text-left text-[11px] font-extrabold text-gray-500 uppercase tracking-widest">Location (GPS)</th>
                <th className="px-6 py-5 text-left text-[11px] font-extrabold text-gray-500 uppercase tracking-widest w-40">Battery Level</th>
                <th className="px-6 py-5 text-left text-[11px] font-extrabold text-gray-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-5 text-left text-[11px] font-extrabold text-gray-500 uppercase tracking-widest">Last Seen</th>
                <th className="px-6 py-5 relative"><span className="sr-only">View</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {filtered.map((station) => (
                <tr key={station.stationId} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-6 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:text-white transition-colors">
                        <span className="text-primary font-bold group-hover:text-white transition-colors text-xs">
                          {station.stationId.replace('STATION-', '')}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
                          {station.name ?? station.stationId}
                        </div>
                        <div className="text-xs font-mono font-medium text-gray-500 mt-0.5">{station.stationId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600 font-medium bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 w-max shadow-sm">
                      <MapPin className="flex-shrink-0 mr-2 h-4 w-4 text-gray-400" />
                      <span className="font-mono text-[11px] font-bold text-gray-700">{station.gpsLocation}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap">
                    <div className="flex flex-col justify-center">
                      <span className="text-[11px] font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        {station.batteryLevel.toFixed(1)}%
                      </span>
                      <BatteryBar level={station.batteryLevel} />
                    </div>
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap">
                    <StatusBadge status={station.status} />
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center text-xs font-semibold">
                      <Clock className="flex-shrink-0 mr-1.5 h-3.5 w-3.5 text-gray-400" />
                      {formatLastSeen(station.lastSeen)}
                    </div>
                  </td>
                  <td className="px-6 py-6 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      to={`/stations/${station.stationId}`}
                      className="text-primary hover:text-white bg-blue-50/50 hover:bg-primary p-2.5 rounded-xl inline-flex items-center transition-all duration-300 border border-primary/10"
                    >
                      <span className="mr-1.5 text-xs font-bold tracking-wider pl-1">VIEW</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="bg-gray-50 p-4 rounded-full mb-3">
                        <Search className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-sm font-bold text-gray-900 text-lg">No stations found</p>
                      <p className="text-xs font-medium text-gray-500 mt-1">Try adjusting your search criteria</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};