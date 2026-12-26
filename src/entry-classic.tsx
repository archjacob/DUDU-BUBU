import React from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import App from './App.tsx';

window.__diagMark?.('entry', 'ok', 'Classic IIFE bundle executed');
window.__diagMark?.('reactpkg', 'ok', `react loaded (${React.version || 'ok'})`);
window.__diagMark?.('appimport', 'ok', 'App.tsx bundled');

const rootEl = document.getElementById('root');
if (!rootEl) {
  window.__diagMark?.('react', 'fail', '#root missing');
  window.__diagError?.('MOUNT', 'Element #root was not found in DOM');
} else {
  try {
    createRoot(rootEl).render(
      React.createElement(ErrorBoundary, null, React.createElement(App))
    );
    window.__diagMark?.('react', 'ok', 'createRoot().render called');
  } catch (err) {
    const msg = err instanceof Error ? `${err.name}: ${err.message}\n${err.stack || ''}` : String(err);
    window.__diagMark?.('react', 'fail', err instanceof Error ? err.message : String(err));
    window.__diagError?.('REACT MOUNT', msg);
  }
}
