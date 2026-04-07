import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, RadioReceiver, Bell, LogOut, CloudRain } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';

export const Sidebar: React.FC = () => {
  const { logout } = useAuth();
  const { unreadCount } = useAlerts();

  const navClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center px-4 py-3 my-1.5 rounded-xl transition-all duration-200 group relative overflow-hidden ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`;

  return (
    <div className="w-64 bg-sidebar flex flex-col h-screen fixed shadow-2xl z-20 border-r border-white/5">
      <div className="p-8 flex items-center gap-3">
        <div className="bg-primary/20 p-2 rounded-lg border border-primary/30">
          <CloudRain className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-0">WIS</h1>
          <p className="text-primary text-[10px] font-bold tracking-widest uppercase mt-0.5">Portal v1.2</p>
        </div>
      </div>

      <nav className="flex-1 px-4 mt-6 space-y-1">
        <NavLink to="/dashboard" className={navClass}>
          <LayoutDashboard className="w-5 h-5 mr-3 z-10" />
          <span className="font-semibold tracking-wide z-10">Dashboard</span>
        </NavLink>
        <NavLink to="/stations" className={navClass}>
          <RadioReceiver className="w-5 h-5 mr-3 z-10" />
          <span className="font-semibold tracking-wide z-10">Stations</span>
        </NavLink>
        <NavLink to="/alerts" className={navClass}>
          <Bell className="w-5 h-5 mr-3 z-10" />
          <span className="font-semibold tracking-wide z-10 flex-1">Alerts</span>
          {unreadCount > 0 && (
            <span className="z-10 ml-auto bg-status-alert text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </NavLink>
      </nav>

      <div className="p-4 border-t border-white/5 pb-8">
        <button onClick={logout} className="flex items-center w-full px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-red-400 rounded-xl transition-colors font-semibold tracking-wide group gap-3">
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
};
