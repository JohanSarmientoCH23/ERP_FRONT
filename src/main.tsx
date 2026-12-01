import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppShell } from './AppShell';
import { ToastContainer } from './global/components/organismos/ToastContainer';
import { NavigationProvider } from './global/hooks/useNavigation';
import { ToastProvider } from './global/hooks/useToast';
import { AuthProvider } from './modules/auth';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ToastProvider>
      <NavigationProvider defaultView="users">
        <AuthProvider>
          <AppShell />
          <ToastContainer />
        </AuthProvider>
      </NavigationProvider>
    </ToastProvider>
  </React.StrictMode>
);
