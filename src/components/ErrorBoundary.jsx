import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[App] Ralat render tidak dijangka:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#EFF7F1',
            color: '#07351F',
            fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif',
          }}
        >
          <div
            role="alert"
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#FFFFFF',
              border: '1px solid #D6E9DB',
              borderRadius: '12px',
              padding: '28px',
              boxShadow: '0 12px 26px rgba(20, 20, 20, 0.12)',
            }}
          >
            <h1 style={{ margin: '0 0 8px', fontSize: '1.35rem' }}>
              Maaf, sesuatu tidak kena
            </h1>
            <p
              style={{
                margin: '0 0 18px',
                color: '#2C4A3A',
                fontSize: '0.92rem',
                lineHeight: 1.6,
              }}
            >
              Ralat tidak dijangka berlaku. Sila muat semula halaman. Jika masalah
              berterusan, hubungi pihak penganjur.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              style={{
                padding: '10px 18px',
                border: 'none',
                borderRadius: '8px',
                background: '#0B6B43',
                color: '#FFFFFF',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Muat Semula
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
