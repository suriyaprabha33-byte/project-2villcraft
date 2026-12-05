import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';
import { VillCraftLoadingScreen } from '../components/VillCraftBrand';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <VillCraftLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_DASHBOARD_MAP[user.role] || '/'} replace />;
  }

  return children;
}
