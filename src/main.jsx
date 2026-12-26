import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const appScope = new URL('./', window.location.href);
    navigator.serviceWorker.register(new URL('sw.js', appScope), { scope: appScope.pathname }).catch(() => {
      // The app remains usable when service workers are blocked by the browser.
    });
  });
}
