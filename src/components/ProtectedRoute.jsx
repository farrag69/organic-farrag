import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps a route so unauthenticated users are redirected to /login.
 * Admins are redirected to /admin — they have no access to the customer app.
 * Shows a full-page loader while auth state is being determined.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
        color: 'var(--primary)',
        fontSize: '1.2rem',
        fontWeight: 600,
        letterSpacing: '0.02em',
      }}>
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAdmin)          return <Navigate to="/admin" replace />;

  return children;
};

export default ProtectedRoute;
