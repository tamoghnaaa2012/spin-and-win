import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { USING_FIREBASE_AUTH } from '../../services/auth.js';
import './admin.css';

export default function Login() {
  const { login, isAuthenticated, error } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const ok = await login(username.trim(), password);
    setSubmitting(false);
    if (ok) navigate('/admin', { replace: true });
  }

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <h1>Admin Login</h1>
        <p className="admin-login__subtitle">
          {USING_FIREBASE_AUTH ? 'Sign in with your Firebase admin account.' : 'Sign in to manage prizes, coupons, and settings.'}
        </p>

        <label className="admin-field">
          <span>{USING_FIREBASE_AUTH ? 'Email' : 'Username'}</span>
          <input
            type={USING_FIREBASE_AUTH ? 'email' : 'text'}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label className="admin-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="admin-login__error">{error}</p>}

        <button type="submit" className="admin-btn admin-btn--primary" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        {!USING_FIREBASE_AUTH && (
          <p className="admin-login__hint">
            Demo mode: default credentials are set via <code>VITE_ADMIN_USERNAME</code> /{' '}
            <code>VITE_ADMIN_PASSWORD</code> in your <code>.env</code> file.
          </p>
        )}

        <a className="admin-login__back" href="#/">
          ← Back to spin wheel
        </a>
      </form>
    </div>
  );
}
