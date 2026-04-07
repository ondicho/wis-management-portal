import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { StationsList } from '../pages/StationsList';
import { StationDetail } from '../pages/StationDetail';
import { AlertsPanel } from '../pages/AlertsPanel';
import { ProtectedRoute } from '../components/ui/ProtectedRoute';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { AlertBanner } from '../components/ui/AlertBanner';
import { useAlerts } from '../context/AlertContext';
import { useStations } from '../context/StationsContext';

const AuthenticatedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isOffline: alertsOffline } = useAlerts();
  const { isOffline: stationsOffline } = useStations();
  const isOffline = alertsOffline || stationsOffline;

  return (
    <div className="flex bg-background min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <AlertBanner isOffline={isOffline} />
        <TopBar />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/stations" element={<StationsList />} />
              <Route path="/stations/:id" element={<StationDetail />} />
              <Route path="/alerts" element={<AlertsPanel />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
};
