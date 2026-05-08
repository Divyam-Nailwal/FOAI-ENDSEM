import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--color-surface-card)',
            border: '1px solid var(--color-surface-border)',
            color: 'inherit',
          },
        }}
        richColors
        closeButton
      />
    </BrowserRouter>
  </StrictMode>,
)
