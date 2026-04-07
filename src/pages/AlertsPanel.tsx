import React, { useEffect } from 'react';
import { useAlerts } from '../context/AlertContext';
import { AlertCircle, AlertTriangle, Info, Clock, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

export const AlertsPanel: React.FC = () => {
  const { alerts, markAllRead } = useAlerts();

  useEffect(() => {
    markAllRead();
  }, [markAllRead]);

  const getIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return <AlertCircle className="h-6 w-6 text-status-alert" />;
      case 'WARNING': return <AlertTriangle className="h-6 w-6 text-status-hibernating" />;
      default: return <Info className="h-6 w-6 text-primary" />;
    }
  };

  const getBorder = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'border-l-[8px] border-status-alert shadow-[0_8px_30px_rgb(239,68,68,0.15)]';
      case 'WARNING': return 'border-l-[8px] border-status-hibernating shadow-[0_8px_30px_rgb(251,191,36,0.15)]';
      default: return 'border-l-[8px] border-primary shadow-[0_8px_30px_rgb(24,95,165,0.15)]';
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto pb-20 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">System Alerts</h2>
        <p className="text-gray-500 font-medium mt-1">Review active system faults and sensor warnings</p>
      </div>

      <div className="space-y-5">
        {alerts.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center flex flex-col items-center">
            <div className="bg-green-50 p-6 rounded-full mb-5 border border-green-100">
              <AlertCircle className="h-10 w-10 text-status-online" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-2">Systems Nominal</h3>
            <p className="text-gray-500 font-medium max-w-md">No active alerts — all stations are operating within normal parameters.</p>
          </div>
        ) : (
          alerts.map(alert => (
            <div key={alert.alertId} className={`bg-white rounded-2xl border-y border-r border-gray-100 overflow-hidden hover:-translate-y-1 transition-all duration-300 group ${getBorder(alert.severity)}`}>
              <div className="p-6 flex items-start sm:items-center">
                <div className="flex-shrink-0 mt-1 sm:mt-0 p-3 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm">
                  {getIcon(alert.severity)}
                </div>
                <div className="ml-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-widest">{alert.type.replace('_', ' ')}</h3>
                    <p className="mt-1.5 text-sm text-gray-600 font-medium">{alert.message}</p>
                    <div className="mt-3 flex items-center gap-4">
                      <Link to={`/stations/${alert.stationId}`} className="text-[11px] font-mono font-bold text-primary hover:underline bg-blue-50/50 border border-blue-100 px-2.5 py-1 rounded shadow-sm">
                        {alert.stationId}
                      </Link>
                      <div className="flex items-center text-xs font-semibold text-gray-400">
                        <Clock className="flex-shrink-0 mr-1.5 h-3.5 w-3.5" />
                        {alert.timestamp ? formatDistanceToNow(parseISO(alert.timestamp), { addSuffix: true }) : 'Unknown time'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-0 ml-0 sm:ml-4 flex-shrink-0">
                    <Link to={`/stations/${alert.stationId}`} className="inline-flex items-center justify-center p-3 border border-gray-200 shadow-sm text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-primary transition-all duration-300 group-hover:border-primary/50 group-hover:text-white">
                      <span className="sr-only">View Station</span>
                      <ChevronRight className="h-5 w-5 transition-colors" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
