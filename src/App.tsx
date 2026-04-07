import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import { StationsProvider } from './context/StationsContext';
import { AppRouter } from './router/index';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AlertProvider>
        <StationsProvider>
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </StationsProvider>
      </AlertProvider>
    </AuthProvider>
  );
};

export default App;
