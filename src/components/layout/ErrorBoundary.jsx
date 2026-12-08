import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-20 max-w-lg rounded-2xl border border-rose-500/30 bg-slate-900/90 p-8 text-center">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-rose-400" />
          <h2 className="text-xl font-semibold text-white">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            An unexpected error occurred while rendering this section.
          </p>
          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <RotateCcw className="h-4 w-4" />
            Reload Portfolio
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
