import React from 'react';

export default function LoadingSpinner({ label = 'Loading…', fullscreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        padding: '2rem',
        minHeight: fullscreen ? '100vh' : 'auto'
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: '4px solid rgba(255,255,255,0.15)',
          borderTopColor: 'var(--accent-primary, #FFB627)',
          animation: 'sw-spin 0.8s linear infinite'
        }}
      />
      <span style={{ opacity: 0.75, fontSize: '0.9rem' }}>{label}</span>
      <style>{`@keyframes sw-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
