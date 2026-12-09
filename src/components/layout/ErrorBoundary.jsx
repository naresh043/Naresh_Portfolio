import React from "react";
import { AlertTriangle, RotateCcw, RefreshCw } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error("UI ErrorBoundary caught:", error?.message || error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-20 max-w-lg border border-[#E8470A]/35 bg-[#101010] p-8 text-center">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-[#E8470A]" />
          <h2 className="font-display text-2xl font-bold text-[#EAE4D5]">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-[#EAE4D5]/65">
            An unexpected error occurred while rendering this section.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#E8470A]" />
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.assign("/")}
              className="font-mono-code inline-flex items-center gap-2 bg-[#E8470A] px-4 py-2 text-xs font-semibold text-white uppercase transition hover:bg-[#ff5719]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload Portfolio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
