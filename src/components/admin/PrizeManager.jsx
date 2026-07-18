import React, { useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { toCSV, parseCSV, downloadTextFile } from '../../utils/csv.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import './admin.css';

const CSV_COLUMNS = ['id', 'label', 'icon', 'color', 'probability', 'maxWinners', 'winnersCount', 'enabled', 'order', 'isLosingSlice'];

const EMPTY_FORM = {
  id: null,
  label: '',
  icon: '🎁',
  color: '#FFB627',
  probability: 10,
  maxWinners: 0,
  enabled: true,
  isLosingSlice: false
};

export default function PrizeManager() {
  const { prizes, isLoading, error, setError, updatePrizes, removePrize } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const sortedPrizes = [...prizes].sort((a, b) => a.order - b.order);
  const totalWeight = sortedPrizes.filter((p) => p.enabled).reduce((sum, p) => sum + Number(p.probability || 0), 0);

  function openAddForm() {
    setForm({ ...EMPTY_FORM, id: null });
    setFormOpen(true);
  }

  function openEditForm(prize) {
    setForm({ ...prize });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setForm(EMPTY_FORM);
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = !form.id;
      const prizeData = {
        ...form,
        id: form.id || `prize-${Date.now()}`,
        probability: Number(form.probability) || 0,
        maxWinners: Number(form.maxWinners) || 0,
        winnersCount: form.winnersCount || 0,
        order: isNew ? sortedPrizes.length : form.order
      };

      const next = isNew
        ? [...sortedPrizes, prizeData]
        : sortedPrizes.map((p) => (p.id === prizeData.id ? prizeData : p));

      await updatePrizes(next);
      closeForm();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(prize) {
    if (!window.confirm(`Delete "${prize.label}"? This cannot be undone.`)) return;
    try {
      await removePrize(prize.id);
      // Re-sequence order values so gaps don't accumulate.
      const remaining = sortedPrizes.filter((p) => p.id !== prize.id).map((p, i) => ({ ...p, order: i }));
      await updatePrizes(remaining);
    } catch (err) {
      console.error(err);
    }
  }

  async function toggleEnabled(prize) {
    const next = sortedPrizes.map((p) => (p.id === prize.id ? { ...p, enabled: !p.enabled } : p));
    await updatePrizes(next);
  }

  async function move(prize, direction) {
    const idx = sortedPrizes.findIndex((p) => p.id === prize.id);
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= sortedPrizes.length) return;
    const next = [...sortedPrizes];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    const reordered = next.map((p, i) => ({ ...p, order: i }));
    await updatePrizes(reordered);
  }

  function handleExport() {
    const csv = toCSV(sortedPrizes, CSV_COLUMNS);
    downloadTextFile('prizes-export.csv', csv);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rows = parseCSV(text);
      if (rows.length === 0) throw new Error('The CSV file appears to be empty.');

      const imported = rows.map((row, i) => ({
        id: row.id || `prize-${Date.now()}-${i}`,
        label: row.label || `Prize ${i + 1}`,
        icon: row.icon || '🎁',
        color: row.color || '#8B7BD8',
        probability: Number(row.probability) || 0,
        maxWinners: Number(row.maxWinners) || 0,
        winnersCount: Number(row.winnersCount) || 0,
        enabled: String(row.enabled).toLowerCase() !== 'false',
        order: row.order !== undefined && row.order !== '' ? Number(row.order) : i,
        isLosingSlice: String(row.isLosingSlice).toLowerCase() === 'true'
      }));

      const replaceAll = window.confirm(
        `Import ${imported.length} prize(s) from CSV?\n\nOK = replace the entire current prize list.\nCancel = add these as new prizes alongside existing ones.`
      );

      const next = replaceAll
        ? imported
        : [...sortedPrizes, ...imported.map((p, i) => ({ ...p, id: `prize-${Date.now()}-${i}`, order: sortedPrizes.length + i }))];

      await updatePrizes(next);
    } catch (err) {
      console.error(err);
      setError(`CSV import failed: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  }

  if (isLoading) return <LoadingSpinner label="Loading prizes…" />;

  return (
    <div>
      <div className="admin-topbar">
        <h1>Prizes</h1>
        <div className="admin-topbar__actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
          <button className="admin-btn admin-btn--ghost" onClick={handleImportClick}>
            Import CSV
          </button>
          <button className="admin-btn admin-btn--ghost" onClick={handleExport} disabled={sortedPrizes.length === 0}>
            Export CSV
          </button>
          <button className="admin-btn admin-btn--primary" onClick={openAddForm}>
            + Add prize
          </button>
        </div>
      </div>

      {error && <div className="admin-error-banner">{error}</div>}

      {totalWeight > 0 && (
        <div className="admin-note-banner">
          Enabled prizes currently share a total probability weight of <strong>{totalWeight}</strong>. Weights
          don't need to add up to 100 — they're relative to each other automatically.
        </div>
      )}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Prize</th>
              <th>Probability</th>
              <th>Max winners</th>
              <th>Winners so far</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedPrizes.length === 0 && (
              <tr>
                <td colSpan={7} className="admin-empty-state">
                  No prizes yet. Click "+ Add prize" to create your first one.
                </td>
              </tr>
            )}
            {sortedPrizes.map((prize, idx) => {
              const exhausted = prize.maxWinners > 0 && prize.winnersCount >= prize.maxWinners;
              return (
                <tr key={prize.id}>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => move(prize, -1)} disabled={idx === 0} aria-label="Move up">
                        ↑
                      </button>
                      <button
                        className="admin-btn admin-btn--ghost admin-btn--sm"
                        onClick={() => move(prize, 1)}
                        disabled={idx === sortedPrizes.length - 1}
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: prize.color,
                        marginRight: 8,
                        verticalAlign: 'middle'
                      }}
                    />
                    {prize.icon} {prize.label}
                    {prize.isLosingSlice && (
                      <span className="admin-badge admin-badge--neutral" style={{ marginLeft: 8 }}>
                        No coupon
                      </span>
                    )}
                  </td>
                  <td>{prize.probability}</td>
                  <td>{prize.maxWinners > 0 ? prize.maxWinners : 'Unlimited'}</td>
                  <td>{prize.winnersCount || 0}</td>
                  <td>
                    {!prize.enabled ? (
                      <span className="admin-badge admin-badge--neutral">Disabled</span>
                    ) : exhausted ? (
                      <span className="admin-badge admin-badge--danger">Exhausted</span>
                    ) : (
                      <span className="admin-badge admin-badge--success">Active</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => toggleEnabled(prize)}>
                        {prize.enabled ? 'Disable' : 'Enable'}
                      </button>
                      <button className="admin-btn admin-btn--secondary admin-btn--sm" onClick={() => openEditForm(prize)}>
                        Edit
                      </button>
                      <button className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => handleDelete(prize)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <PrizeFormModal form={form} setForm={setForm} onSubmit={handleFormSubmit} onClose={closeForm} saving={saving} />
      )}
    </div>
  );
}

function PrizeFormModal({ form, setForm, onSubmit, onClose, saving }) {
  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(36,26,61,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 50
      }}
    >
      <form
        onSubmit={onSubmit}
        className="admin-card"
        style={{ width: '100%', maxWidth: 440, display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
      >
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
          {form.id ? 'Edit prize' : 'Add prize'}
        </h2>

        <label className="admin-field">
          <span>Label</span>
          <input value={form.label} onChange={(e) => update('label', e.target.value)} required maxLength={30} />
        </label>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <label className="admin-field" style={{ flex: 1 }}>
            <span>Icon (emoji)</span>
            <input value={form.icon} onChange={(e) => update('icon', e.target.value)} maxLength={4} />
          </label>
          <label className="admin-field" style={{ flex: 1 }}>
            <span>Color</span>
            <input type="color" value={form.color} onChange={(e) => update('color', e.target.value)} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <label className="admin-field" style={{ flex: 1 }}>
            <span>Probability weight</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.probability}
              onChange={(e) => update('probability', e.target.value)}
              required
            />
          </label>
          <label className="admin-field" style={{ flex: 1 }}>
            <span>Max winners (0 = unlimited)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.maxWinners}
              onChange={(e) => update('maxWinners', e.target.value)}
            />
          </label>
        </div>

        <label className="admin-field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <input type="checkbox" checked={form.enabled} onChange={(e) => update('enabled', e.target.checked)} />
          <span>Enabled (visible on the wheel)</span>
        </label>

        <label className="admin-field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            checked={form.isLosingSlice}
            onChange={(e) => update('isLosingSlice', e.target.checked)}
          />
          <span>This is a "no win" slice (no coupon generated)</span>
        </label>

        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving} style={{ flex: 1 }}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
