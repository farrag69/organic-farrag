import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Home, Heart, ShoppingCart, User, Leaf,
  Bell, Settings, LogOut
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Sidebar.css';

const Sidebar = () => {
  const { t } = useTranslation();
  const { cartItems } = useCart();
  const { user, authFetch, isAuthenticated, logout, favorites } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const cartCount = cartItems.reduce((a, i) => a + i.quantity, 0);
  const favoriteCount = favorites?.length || 0;

  const navItems = [
    { to: '/', icon: Home, label: t('home'), end: true },
    { to: '/products', icon: Leaf, label: t('products') },
    { to: '/favorites', icon: Heart, label: t('favorites'), isFavorites: true },
    { to: '/cart', icon: ShoppingCart, label: t('cart'), isCart: true },
    { to: '/notifications', icon: Bell, label: t('notifications') },
    { to: '/profile', icon: User, label: t('profile') },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <img src="/logo.png" alt="Organic" className="logo-img" />
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map(({ to, icon: Icon, label, end, isCart, isFavorites }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">
              <Icon size={20} />
              {isCart && cartCount > 0 && (
                <span className="nav-badge">{cartCount}</span>
              )}
              {isFavorites && favoriteCount > 0 && (
                <span className="nav-badge fav-badge">{favoriteCount}</span>
              )}
            </span>
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="sidebar-footer">
        <NavLink to="/profile" className="nav-link">
          <span className="nav-icon"><Settings size={20} /></span>
          <span className="nav-label">{t('settings')}</span>
        </NavLink>
        {isAuthenticated ? (
          <button className="nav-link logout-btn" onClick={handleLogout}>
            <span className="nav-icon"><LogOut size={20} /></span>
            <span className="nav-label">{t('logout')}</span>
          </button>
        ) : (
          <NavLink to="/login" className="nav-link login-btn-sidebar">
            <span className="nav-icon"><User size={20} /></span>
            <span className="nav-label">{t('login')}</span>
          </NavLink>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
