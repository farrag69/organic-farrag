import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Tag, ShoppingBag, Users, User, LogOut, Leaf, Bell, Menu, X, Sun, Moon, Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import './Admin.css';

const NAV_ITEMS = [
  { to: '/admin',            icon: LayoutDashboard, label: 'admin_overview',   end: true, roles: ['admin'] },
  { to: '/admin/products',   icon: Package,         label: 'products',         roles: ['admin', 'product_manager'] },
  { to: '/admin/categories', icon: Tag,             label: 'categories',       roles: ['admin', 'product_manager'] },
  { to: '/admin/orders',     icon: ShoppingBag,     label: 'orders',           roles: ['admin', 'order_admin'] },
  { to: '/admin/offers',     icon: Tag,             label: 'special_deals',    roles: ['admin', 'offers_manager'] },
  { to: '/admin/users',      icon: Users,           label: 'users',            roles: ['admin'] },
  { to: '/admin/notifications', icon: Bell,         label: 'admin_broadcast',  roles: ['admin'] },
  { to: '/admin/settings',   icon: Settings,        label: 'settings',         roles: ['admin'] },
];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on navigation (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin-root">
      {/* ── Sidebar Overlay (Mobile) ── */}
      <div 
        className={`admin-sidebar-overlay ${sidebarOpen ? 'show' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* ── Sidebar ── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-logo">
          <div className="admin-sidebar-logo-icon">
            <Leaf size={20} />
          </div>
          <div className="admin-sidebar-logo-text">
            <span className="admin-sidebar-logo-title">{t('app_name')}</span>
            <span className="admin-sidebar-logo-sub">{t('admin_console')}</span>
          </div>
          <button className="admin-menu-toggle mobile-close" onClick={() => setSidebarOpen(false)} style={{ marginLeft: 'auto', display: sidebarOpen ? 'flex' : 'none' }}>
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          <span className="admin-nav-section-label">{t('admin_main_menu')}</span>
          {NAV_ITEMS.filter(item => item.roles.includes(user?.role)).map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} />
              {t(label)}
            </NavLink>
          ))}

          <span className="admin-nav-section-label">{t('settings')}</span>
          <NavLink
            to="/admin/profile"
            className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
          >
            <User size={18} />
            {t('my_profile')}
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button className="admin-menu-toggle" onClick={() => setSidebarOpen(true)}>
                <Menu size={20} />
              </button>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="admin-topbar-title">{t('admin_dashboard')}</span>
                <span className="admin-topbar-breadcrumb">organic-app.local / admin</span>
              </div>
            </div>
          </div>
          <div className="admin-topbar-right">
            {/* Theme Toggle */}
            <button
              className="admin-theme-toggle"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="admin-user-chip">
              <div className="admin-user-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <span>{user?.name || user?.phone}</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
