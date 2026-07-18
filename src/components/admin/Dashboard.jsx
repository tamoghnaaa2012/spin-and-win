import React, { useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { getEligiblePrizes } from '../../utils/prizeSelection.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import './admin.css';

export default function Dashboard() {
  const { prizes, coupons, history, isLoading, error, loadAdminData } = useApp();

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const stats = useMemo(() => {
    const totalSpins = history.length;
    const totalCoupons = coupons.length;
    const eligiblePrizes = getEligiblePrizes(prizes);
    const exhaustedPrizes = prizes.filter(
      (p) => p.maxWinners > 0 && p.winnersCount >= p.maxWinners
    );
    const winRate = totalSpins > 0 ? Math.round((totalCoupons / totalSpins) * 100) : 0;
    return { totalSpins, totalCoupons, eligiblePrizes, exhaustedPrizes, winRate };
  }, [prizes, coupons, history]);

  const recentSpins = history.slice(0, 8);

  if (isLoading) return <LoadingSpinner label="Loading dashboard…" />;

  return (
    <div>
      <div className="admin-topbar">
        <h1>Dashboard</h1>
      </div>

      {error && <div className="admin-error-banner">{error}</div>}

      <div className="admin-stat-grid">
        <StatCard label="Total spins" value={stats.totalSpins} />
        <StatCard label="Coupons issued" value={stats.totalCoupons} />
        <StatCard label="Win rate" value={`${stats.winRate}%`} />
        <StatCard label="Active prize slices" value={stats.eligiblePrizes.length} />
        <StatCard label="Exhausted prizes" value={stats.exhaustedPrizes.length} />
      </div>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '0.75rem' }}>
        Prize inventory
      </h2>
      <div className="admin-table-wrapper" style={{ marginBottom: '2rem' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Prize</th>
              <th>Status</th>
              <th>Winners</th>
              <th>Remaining</th>
              <th>Probability weight</th>
            </tr>
          </thead>
          <tbody>
            {prizes.length === 0 && (
              <tr>
                <td colSpan={5} className="admin-empty-state">
                  No prizes configured yet. Head to the Prizes tab to add some.
                </td>
              </tr>
            )}
            {[...prizes]
              .sort((a, b) => a.order - b.order)
              .map((p) => {
                const exhausted = p.maxWinners > 0 && p.winnersCount >= p.maxWinners;
                const remaining = p.maxWinners > 0 ? Math.max(p.maxWinners - p.winnersCount, 0) : '∞';
                return (
                  <tr key={p.id}>
                    <td>
                      <span style={{ marginRight: 6 }}>{p.icon}</span>
                      {p.label}
                    </td>
                    <td>
                      {!p.enabled ? (
                        <span className="admin-badge admin-badge--neutral">Disabled</span>
                      ) : exhausted ? (
                        <span className="admin-badge admin-badge--danger">Exhausted</span>
                      ) : (
                        <span className="admin-badge admin-badge--success">Active</span>
                      )}
                    </td>
                    <td>{p.winnersCount || 0}</td>
                    <td>{remaining}</td>
                    <td>{p.probability}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '0.75rem' }}>
        Recent spins
      </h2>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Prize</th>
              <th>Coupon code</th>
            </tr>
          </thead>
          <tbody>
            {recentSpins.length === 0 && (
              <tr>
                <td colSpan={3} className="admin-empty-state">
                  No spins recorded yet.
                </td>
              </tr>
            )}
            {recentSpins.map((h) => (
              <tr key={h.id}>
                <td>{new Date(h.timestamp).toLocaleString()}</td>
                <td>{h.prizeLabel}</td>
                <td>{h.couponCode || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="admin-card admin-stat-card">
      <span className="admin-stat-card__label">{label}</span>
      <span className="admin-stat-card__value">{value}</span>
    </div>
  );
}
