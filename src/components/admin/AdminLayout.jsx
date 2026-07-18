import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { USING_FIREBASE } from '../../services/database.js';
import './admin.css';

const NAV_ITEMS = [
  { to: '/admin', label: '📊 Dashboard', end: true },
  { to: '/admin/prizes', label: '🎁 Prizes' },
  { to: '/admin/coupons', label: '🎟️ Coupons' },
  { to: '/admin/settings', label: '⚙️ Settings' }
];

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="admin-root">
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__brand">
            Spin<span>&amp;Win</span>
          </div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-sidebar__link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="admin-sidebar__footer">
            <span className="admin-sidebar__mode">
              {USING_FIREBASE ? '🔥 Firebase mode' : '💾 Local mock mode'}
              {user?.email ? ` · ${user.email}` : ''}
            </span>
            <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </aside>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
