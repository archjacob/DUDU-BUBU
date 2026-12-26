window.__diagMark?.('entry', 'ok', 'main.tsx body executed');

function formatError(err: unknown): string {
  if (err instanceof Error) {
    return `${err.name}: ${err.message}${err.stack ? `\n${err.stack}` : ''}`;
  }
  return String(err);
}

function showBootFailure(moduleLabel: string, err: unknown): void {
  const details = formatError(err);
  window.__diagError?.(`IMPORT FAIL: ${moduleLabel}`, details);
  const boot = document.getElementById('startup-boot-msg');
  if (boot) {
    boot.innerHTML = '';
    const title = document.createElement('div');
    title.style.cssText = 'color:#FF6B8B;font-weight:800;font-size:16px;';
    title.textContent = `Startup failed while loading ${moduleLabel}`;
    const pre = document.createElement('pre');
    pre.style.cssText =
      'max-width:90vw;max-height:55vh;overflow:auto;text-align:left;' +
      'background:#230e16;color:#FFD9E0;border:1px solid #FF6B8B;' +
      'border-radius:10px;padding:12px;font:12px/1.4 ui-monospace,monospace;white-space:pre-wrap;word-break:break-word;';
    pre.textContent = details;
    boot.appendChild(title);
    boot.appendChild(pre);
  }
}

async function bootstrap(): Promise<void> {
  // Stage 1: React core
  let ReactMod: typeof import('react');
  try {
    ReactMod = await import('react');
    window.__diagMark?.('reactpkg', 'ok', `react loaded (${ReactMod.version || 'ok'})`);
  } catch (err) {
    window.__diagMark?.('reactpkg', 'fail', err instanceof Error ? err.message : String(err));
    showBootFailure('react', err);
    return;
  }

  // Stage 2: ReactDOM client
  let ReactDOMClient: typeof import('react-dom/client');
  try {
    ReactDOMClient = await import('react-dom/client');
  } catch (err) {
    window.__diagMark?.('reactpkg', 'fail', `react-dom/client: ${err instanceof Error ? err.message : String(err)}`);
    showBootFailure('react-dom/client', err);
    return;
  }

  // Stage 3: Global CSS (Tailwind v4)
  try {
    await import('./index.css');
    window.__diagMark?.('css', 'ok', 'index.css applied');
  } catch (err) {
    window.__diagMark?.('css', 'fail', err instanceof Error ? err.message : String(err));
    showBootFailure('./index.css', err);
    return;
  }

  // Stage 4: ErrorBoundary
  let ErrorBoundary: typeof import('./components/ErrorBoundary.tsx').ErrorBoundary;
  try {
    const ebMod = await import('./components/ErrorBoundary.tsx');
    ErrorBoundary = ebMod.ErrorBoundary;
  } catch (err) {
    window.__diagMark?.('appimport', 'fail', `ErrorBoundary: ${err instanceof Error ? err.message : String(err)}`);
    showBootFailure('./components/ErrorBoundary.tsx', err);
    return;
  }

  // Stage 5: App.tsx (and transitively GameEngine, CharacterAssets, levels, UI)
  let App: typeof import('./App.tsx').default;
  try {
    const appMod = await import('./App.tsx');
    App = appMod.default;
    window.__diagMark?.('appimport', 'ok', 'App.tsx module imported');
  } catch (err) {
    window.__diagMark?.('appimport', 'fail', err instanceof Error ? err.message : String(err));
    showBootFailure('./App.tsx', err);
    return;
  }

  // Stage 6: Mount React root
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    window.__diagMark?.('react', 'fail', '#root missing');
    showBootFailure('#root', new Error('Element #root was not found in DOM'));
    return;
  }

  try {
    ReactDOMClient.createRoot(rootEl).render(
      ReactMod.createElement(ErrorBoundary, null, ReactMod.createElement(App))
    );
    window.__diagMark?.('react', 'ok', 'createRoot().render called');
  } catch (err) {
    window.__diagMark?.('react', 'fail', err instanceof Error ? err.message : String(err));
    showBootFailure('createRoot().render', err);
  }
}

void bootstrap();
