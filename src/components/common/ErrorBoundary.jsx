import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(err) {
    return { hasError: true, message: err?.message || 'Something went wrong.' };
  }

  componentDidCatch(err, info) {
    console.error('ErrorBoundary caught an error:', err, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center',
            background: 'var(--bg-app, #1B1035)',
            color: 'var(--text-onDark, #F5F3FF)'
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)' }}>Something went wrong</h2>
          <p style={{ maxWidth: 420, opacity: 0.8 }}>{this.state.message}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: 999,
              border: 'none',
              background: 'var(--accent-primary, #FFB627)',
              color: '#1B1035',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
