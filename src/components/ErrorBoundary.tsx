import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-8 max-w-lg rounded-2xl border border-[#E7E2DA] bg-white p-6 text-center">
          <h3 className="font-serif-editorial text-lg font-bold text-[#1C1917]">
            {this.props.fallbackTitle ?? 'Something went wrong'}
          </h3>
          <p className="mt-2 text-xs text-[#57534E]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 min-h-[40px] rounded-xl bg-[#C25E3E] px-4 text-xs font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
