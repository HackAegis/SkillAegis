import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { DemoProvider } from './context/DemoContext';
import { PreferencesProvider } from './context/PreferencesContext';
import './index.css';

// Register lightweight offline shell service worker strictly in production HTTPS/localhost builds
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline caching is progressive enhancement only
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <PreferencesProvider>
      <DemoProvider>
        <App />
      </DemoProvider>
    </PreferencesProvider>
  </ErrorBoundary>,
);
