import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { USING_FIREBASE, resetAllData } from '../../services/database.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import './admin.css';

export default function Settings() {
  const { settings, isLoading, error, updateSettings, refresh } = useApp();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!window.confirm('This will erase ALL prizes, coupons, spin history, and settings from local mock storage. Continue?')) {
      return;
    }
    setResetting(true);
    try {
      await resetAllData();
      await refresh();
      window.location.reload();
    } catch (err) {
      console.error(err);
      window.alert(err.message);
    } finally {
      setResetting(false);
    }
  }

  if (isLoading || !form) return <LoadingSpinner label="Loading settings…" />;

  return (
    <div>
      <div className="admin-topbar">
        <h1>Settings</h1>
      </div>

      {error && <div className="admin-error-banner">{error}</div>}
      {!USING_FIREBASE && (
        <div className="admin-note-banner">
          Running in local mock mode — data is stored in this browser only. See the README for how to connect
          Firebase Firestore for multi-device / production use.
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', maxWidth: 640 }}>
        <Section title="Branding">
          <label className="admin-field">
            <span>Brand name</span>
            <input value={form.brandName} onChange={(e) => update('brandName', e.target.value)} maxLength={40} />
          </label>
          <label className="admin-field">
            <span>Tagline</span>
            <input value={form.tagline} onChange={(e) => update('tagline', e.target.value)} maxLength={80} />
          </label>
          <label className="admin-field">
            <span>Logo URL (optional)</span>
            <input value={form.logoUrl} onChange={(e) => update('logoUrl', e.target.value)} placeholder="https://…" />
          </label>
          <label className="admin-field">
            <span>Spin button text</span>
            <input value={form.buttonText} onChange={(e) => update('buttonText', e.target.value)} maxLength={30} />
          </label>
        </Section>

        <Section title="Wheel appearance">
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <label className="admin-field" style={{ flex: 1 }}>
              <span>Wheel border color</span>
              <input type="color" value={form.wheelBorderColor} onChange={(e) => update('wheelBorderColor', e.target.value)} />
            </label>
            <label className="admin-field" style={{ flex: 1 }}>
              <span>Pointer color</span>
              <input type="color" value={form.pointerColor} onChange={(e) => update('pointerColor', e.target.value)} />
            </label>
          </div>
          <label className="admin-field">
            <span>Spin duration: {form.spinDurationSeconds}s</span>
            <input
              type="range"
              min="3"
              max="10"
              step="0.5"
              value={form.spinDurationSeconds}
              onChange={(e) => update('spinDurationSeconds', Number(e.target.value))}
            />
          </label>
        </Section>

        <Section title="Sound & effects">
          <label className="admin-field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={form.soundEnabled} onChange={(e) => update('soundEnabled', e.target.checked)} />
            <span>Play sound effects</span>
          </label>
          <label className="admin-field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              checked={form.confettiEnabled}
              onChange={(e) => update('confettiEnabled', e.target.checked)}
            />
            <span>Show confetti on win</span>
          </label>
        </Section>

        <Section title="Coupons">
          <label className="admin-field">
            <span>Coupon code prefix</span>
            <input
              value={form.couponPrefix}
              onChange={(e) => update('couponPrefix', e.target.value.toUpperCase())}
              maxLength={6}
            />
          </label>
          <label className="admin-field">
            <span>Terms &amp; conditions text</span>
            <textarea rows={3} value={form.termsText} onChange={(e) => update('termsText', e.target.value)} />
          </label>
        </Section>

        <Section title="Campaign dates (optional)">
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <label className="admin-field" style={{ flex: 1 }}>
              <span>Start date</span>
              <input type="date" value={form.campaignStart} onChange={(e) => update('campaignStart', e.target.value)} />
            </label>
            <label className="admin-field" style={{ flex: 1 }}>
              <span>End date</span>
              <input type="date" value={form.campaignEnd} onChange={(e) => update('campaignEnd', e.target.value)} />
            </label>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--a-text-dim)' }}>
            Leave blank for an always-on campaign. Outside this window, customers see a "not currently running"
            message instead of the wheel.
          </p>
        </Section>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
          {saved && <span style={{ color: 'var(--a-success)', fontSize: '0.85rem' }}>Saved ✓</span>}
        </div>
      </form>

      {!USING_FIREBASE && (
        <div className="admin-card" style={{ marginTop: '2.5rem', maxWidth: 640, borderColor: '#fbdadf' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: 8, color: 'var(--a-danger)' }}>
            Danger zone
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--a-text-dim)', marginBottom: 12 }}>
            Permanently erase all prizes, coupons, spin history, and settings stored in this browser.
          </p>
          <button className="admin-btn admin-btn--danger" onClick={handleReset} disabled={resetting}>
            {resetting ? 'Resetting…' : 'Reset all data'}
          </button>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem' }}>{title}</h3>
      {children}
    </div>
  );
}
