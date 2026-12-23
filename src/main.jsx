import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

/* Versi hosting: bisa dipasang ke layar utama dan dibuka tanpa internet. */
if (import.meta.env.PROD && import.meta.env.MODE !== 'satu-file' && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
