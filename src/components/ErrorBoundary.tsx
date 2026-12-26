import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[App ErrorBoundary]', error, info.componentStack);
    window.__diagError?.('ERROR BOUNDARY', error?.message || String(error));
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="flex h-full w-full items-center justify-center bg-[#0D1736] p-6">
        <div className="game-panel max-w-md w-full p-6 text-center flex flex-col items-center gap-4">
          <h1 className="font-display text-2xl font-bold text-[#39231D]">
            Dudu &amp; Bubu
          </h1>
          <p className="text-sm font-semibold text-[#755342]">
            The game hit an unexpected error while opening. Please try reloading.
          </p>
          {this.state.message && (
            <p className="w-full rounded-xl border-2 border-[#d94c5c]/40 bg-[#FFE8EC] px-3 py-2 text-xs font-mono text-[#a32c3b] break-words">
              {this.state.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleReload}
            className="game-btn game-btn-primary px-6 py-2.5 text-base"
          >
            Reload Game
          </button>
        </div>
      </main>
    );
  }
}
