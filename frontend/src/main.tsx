import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { Analytics } from "@vercel/analytics/react";
import { isNativeApp } from './utils/backButton';

// Android/iOS app: wire up native behaviour (back button etc.)
if (isNativeApp) {
  import('./native').then((m) => m.initNativeApp());
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    {/* Vercel Analytics only works on the website, not inside the app */}
    {!isNativeApp && <Analytics />}
  </React.StrictMode>,
)
