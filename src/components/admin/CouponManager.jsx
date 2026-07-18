import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import * as db from '../../services/database.js';
import { toCSV, downloadTextFile } from '../../utils/csv.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import './admin.css';

const CSV_COLUMNS = ['code', 'prizeLabel', 'createdAt', 'redeemed'];

export default function CouponManager() {
  const { coupons, isLoading, error, setError, loadAdminData } = useApp();
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [localCoupons, setLocalCoupons] = useState([]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    setLocalCoupons(coupons);
  }, [coupons]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return localCoupons;
    return localCoupons.filter(
      (c) => c.code.toLowerCase().includes(term) || c.prizeLabel?.toLowerCase().includes(term)
    );
  }, [localCoupons, search]);

  async function toggleRedeemed(coupon) {
    setBusyId(coupon.id);
    const updated = { ...coupon, redeemed: !coupon.redeemed };
    const previous = localCoupons;
    setLocalCoupons((prev) => prev.map((c) => (c.id === coupon.id ? updated : c)));
    try {
      await db.addCoupon(updated); // setDoc/write with same id overwrites
    } catch (err) {
      console.error(err);
      setError('Could not update coupon status.');
      setLocalCoupons(previous);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(coupon) {
    if (!window.confirm(`Delete coupon ${coupon.code}? This cannot be undone.`)) return;
    const previous = localCoupons;
    setLocalCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
    try {
      await db.deleteCoupon(coupon.id);
    } catch (err) {
      console.error(err);
      setError('Could not delete coupon.');
      setLocalCoupons(previous);
    }
  }

  function handleExport() {
    const rows = filtered.map((c) => ({
      code: c.code,
      prizeLabel: c.prizeLabel,
      createdAt: c.createdAt,
      redeemed: c.redeemed ? 'true' : 'false'
    }));
    downloadTextFile('coupons-export.csv', toCSV(rows, CSV_COLUMNS));
  }

  if (isLoading) return <LoadingSpinner label="Loading coupons…" />;

  return (
    <div>
      <div className="admin-topbar">
        <h1>Coupons</h1>
        <div className="admin-topbar__actions">
          <input
            className="admin-field"
            placeholder="Search by code or prize…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: '0.55rem 0.9rem',
              borderRadius: 10,
              border: '1.5px solid var(--a-border)',
              minWidth: 220
            }}
          />
          <button className="admin-btn admin-btn--ghost" onClick={handleExport} disabled={filtered.length === 0}>
            Export CSV
          </button>
        </div>
      </div>

      {error && <div className="admin-error-banner">{error}</div>}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Coupon code</th>
              <th>Prize</th>
              <th>Issued</th>
              <th>Redeemed</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="admin-empty-state">
                  {localCoupons.length === 0 ? 'No coupons issued yet.' : 'No coupons match your search.'}
                </td>
              </tr>
            )}
            {filtered.map((c) => (
              <tr key={c.id}>
                <td style={{ fontFamily: 'var(--font-display)' }}>{c.code}</td>
                <td>{c.prizeLabel}</td>
                <td>{new Date(c.createdAt).toLocaleString()}</td>
                <td>
                  {c.redeemed ? (
                    <span className="admin-badge admin-badge--success">Redeemed</span>
                  ) : (
                    <span className="admin-badge admin-badge--warning">Pending</span>
                  )}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      onClick={() => toggleRedeemed(c)}
                      disabled={busyId === c.id}
                    >
                      Mark {c.redeemed ? 'unredeemed' : 'redeemed'}
                    </button>
                    <button className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => handleDelete(c)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
