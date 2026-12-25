import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'

(window as unknown as { __ECENTRAL_MOUNTED__?: boolean }).__ECENTRAL_MOUNTED__ = true;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="ECENTRAL encountered a display issue">
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
