import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';

import CustomerPage from './components/customer/CustomerPage.jsx';
import Login from './components/admin/Login.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import ProtectedRoute from './components/admin/ProtectedRoute.jsx';
import Dashboard from './components/admin/Dashboard.jsx';
import PrizeManager from './components/admin/PrizeManager.jsx';
import CouponManager from './components/admin/CouponManager.jsx';
import Settings from './components/admin/Settings.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          <Routes>
            <Route path="/" element={<CustomerPage />} />
            <Route path="/admin/login" element={<Login />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="prizes" element={<PrizeManager />} />
              <Route path="coupons" element={<CouponManager />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<CustomerPage />} />
          </Routes>
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
