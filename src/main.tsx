import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register PWA service worker for offline support and installability in production
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onNeedRefresh() {
        console.log('New content available, auto-updating PWA...');
      },
      onOfflineReady() {
        console.log('App ready to work offline');
      },
      onRegisterError(error) {
        console.debug('PWA registration skipped:', error);
      },
    });
  } catch {
    // Ignore iframe / non-supported contexts
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

