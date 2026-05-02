import React, { useState, useEffect } from 'react';
import { Search, Bell, ShoppingCart, MapPin, Sun, Moon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Topbar.css';

const Topbar = () => {
  const { t } = useTranslation();
  const { cartItems } = useCart();
  const { user, authFetch, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const cartCount = cartItems.reduce((a, i) => a + i.quantity, 0);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const res = await authFetch('/api/notifications');
        if (res.ok) {
          const json = await res.json();
          const list = json.data ?? json;
          setUnreadCount((Array.isArray(list) ? list : []).filter(n => !n.read).length);
        }
      } catch (e) {
        console.error('Failed to fetch notifications count:', e);
      }
    };
    fetchUnread();
  }, [user, authFetch]);

  const displayName = isAuthenticated ? [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.name || 'User' : 'Guest';
  const avatarUrl = user?.avatar ? user.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4caf50&color=fff&size=40`;

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder={t('search_placeholder')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && search.trim()) {
              navigate(`/products?q=${encodeURIComponent(search.trim())}`);
              setSearch('');
            }
          }}
        />
      </div>

      <div className="topbar-center">
        {user?.addresses && user.addresses.length > 0 ? (
          <>
            <MapPin size={16} className="location-icon" />
            <span>{user.addresses.find(a => a.is_default)?.full_address || user.addresses[0].full_address}</span>
          </>
        ) : (
          <>
            <MapPin size={16} className="location-icon" />
            <span>{t('no_delivery_address')}</span>
          </>
        )}
      </div>

      <div className="topbar-actions">
        {/* Theme Toggle */}
        <button
          className="action-btn theme-toggle-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="action-btn" onClick={() => navigate('/cart')}>
          <ShoppingCart size={20} />
          {cartCount > 0 && <span className="action-badge">{cartCount}</span>}
        </button>
        <button className="action-btn" onClick={() => navigate('/notifications')}>
          <Bell size={20} />
          {unreadCount > 0 && <span className="action-badge notification">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </button>
        <div className="avatar" onClick={() => navigate(isAuthenticated ? '/profile' : '/login')}>
          <img src={avatarUrl} alt={displayName} />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
