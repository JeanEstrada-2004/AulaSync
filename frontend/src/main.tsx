import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'
import { db } from "./data/db";
import { ensureSeed } from "./data/seed";

const queryClient = new QueryClient()

// Inicializa IndexedDB y seed básico si está vacío
db.open().then(ensureSeed).catch(console.warn);
ensureSeed()
// Ensure settings row exists
db.settings.get('singleton').then(s => {
  if (!s) db.settings.put({ id:'singleton', apiUrl: import.meta.env.VITE_API_URL } as any)
})

// Blindar registro de localizaciones si alguna lib lo intenta
try {
  const anyWin = window as any
  if (typeof anyWin.registerClientLocalizations === 'function') {
    anyWin.registerClientLocalizations({})
  }
} catch (e) {
  console.warn('Localizations not available, continuing without translations')
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
