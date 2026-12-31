import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Lightweight safety net so an unexpected runtime error on any device shows
 * a friendly recovery card instead of a blank screen.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected display error.',
    };
  }

  override componentDidCatch(_error: Error): void {
    // Error is displayed gracefully via fallback state without breaking the UI.
  }

  private handleReload = () => {
    try {
      window.location.hash = '#welcome';
    } catch {
      // Ignore hash restrictions inside sandboxed iframes
    }
    window.location.reload();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100svh] items-center justify-center bg-[#1c0c20] px-5 text-center text-[#fff6ec]">
          <div className="max-w-md rounded-3xl border border-[#f2c46d]/38 bg-[#29122e] p-8 shadow-2xl">
            <Sparkles className="mx-auto h-8 w-8 text-[#f5cb7a]" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#ffe8ba]">
              Oops! Thoda ruk gaya
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#f0d8e4]">
              Candy Kingdom ko reload karne se sab wapas smooth chal jayega.
            </p>
            {this.state.message && (
              <p className="mt-3 rounded-xl bg-[#381837] px-3 py-2 font-mono text-[11px] text-[#ffbfd6]">
                {this.state.message}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#f5a3be] px-5 text-sm font-bold text-[#240f29] shadow-lg cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" /> Reload Candy Kingdom
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
