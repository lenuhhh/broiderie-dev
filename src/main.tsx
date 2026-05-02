import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { I18nProvider } from '@/lib/i18n'
import './styles/app.css'

// ── Service Worker registration ────────────────────────────────────────
// In development we explicitly unregister SW to avoid stale cached bundles.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(reg => {
          console.log('[SW] Registered, scope:', reg.scope)

          // Check for updates every 60 minutes
          setInterval(() => reg.update(), 60 * 60 * 1000)

          // Notify user when new version is available
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing
            if (!newWorker) return
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New version available — could show a toast here
                console.log('[SW] New version available — reload to update')
              }
            })
          })
        })
        .catch(err => console.warn('[SW] Registration failed:', err))
      return
    }

    navigator.serviceWorker.getRegistrations()
      .then(regs => Promise.all(regs.map(r => r.unregister())))
      .then(() => console.log('[SW] Unregistered in development'))
      .catch(err => console.warn('[SW] Unregister failed:', err))
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nProvider>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{ className: 'hot-toast', duration: 2500 }}
        />
      </BrowserRouter>
    </I18nProvider>
  </React.StrictMode>
)
