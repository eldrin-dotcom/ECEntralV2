import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'

const bootWin = window as unknown as {
  __ECENTRAL_MOUNTED__?: boolean;
  __ECENTRAL_BOOT_ERROR__?: (reason: string) => void;
};

// Automatically recover once if a lazy chunk (e.g. AdminPortal, LibraryPage)
// fails to load after a new Vercel deployment invalidates older chunk hashes.
window.addEventListener('vite:preloadError', (event) => {
  try {
    const key = 'ecentral_chunk_reloaded';
    if (!window.sessionStorage.getItem(key)) {
      window.sessionStorage.setItem(key, '1');
      event.preventDefault();
      window.location.reload();
    }
  } catch {
    // Ignore storage restriction errors
  }
});

try {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root element #root not found in document.');
  }
  bootWin.__ECENTRAL_MOUNTED__ = true;
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary fallbackTitle="ECENTRAL encountered a display issue">
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
} catch (err) {
  bootWin.__ECENTRAL_MOUNTED__ = false;
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  bootWin.__ECENTRAL_BOOT_ERROR__?.(msg);
  throw err;
}
