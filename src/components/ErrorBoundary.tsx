import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Caught rendering error:', error, errorInfo.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '50vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 1.25rem',
          }}
          role="alert"
        >
          <div
            className="glass-card"
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '2rem 1.75rem',
              borderRadius: '20px',
              border: '1px solid var(--glass-border)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.85rem',
            }}
          >
            <AlertTriangle size={36} style={{ color: '#FFB74D' }} />
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-content)' }}>
              {this.props.fallbackTitle || 'Something went wrong'}
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '0.86rem',
                color: 'var(--text-dim)',
                lineHeight: 1.55,
              }}
            >
              {this.state.errorMessage}
            </p>
            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="primary-btn"
                onClick={this.handleRetry}
              >
                <RefreshCw size={15} />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
