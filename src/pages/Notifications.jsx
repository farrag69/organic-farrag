import React, { useState, useEffect } from 'react';
import { Bell, ChevronLeft, ShoppingBag, Percent, Info, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import './Notifications.css';

const Notifications = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAr = i18n.language === 'ar';

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await authFetch('/api/notifications');
        if (res.ok) {
          const json = await res.json();
          setNotifications(json.data ?? json);
        }
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [authFetch]);

  const getIcon = (type) => {
    switch (type) {
      case 'order':
      case 'order_update': return <ShoppingBag size={20} />;
      case 'promo': return <Percent size={20} />;
      default: return <Info size={20} />;
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      try {
        await authFetch(`/api/notifications/${notification.id}/read`, { method: 'PATCH' });
        setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
      } catch (err) {
        console.error('Failed to mark notification as read:', err);
      }
    }

    if (notification.action_url) {
      navigate(notification.action_url);
    } else if (notification.type === 'order' || notification.type === 'order_update') {
      navigate('/profile', { state: { tab: 'My Requests' } });
    } else if (notification.type === 'promo') {
      navigate('/products');
    }
  };

  const markAllAsRead = async () => {
    try {
      await authFetch('/api/notifications/read-all', { method: 'POST' });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const hasUnread = notifications.some(n => !n.read);

  return (
    <div className="notifications-page page">
      <div className="page-header-with-back">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} style={{ transform: i18n.language === 'ar' ? 'rotate(180deg)' : 'none' }} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title">{t('notifications')}</h1>
          <p className="page-subtitle">{t('manage_account')}</p>
        </div>
        {hasUnread && (
          <button className="mark-all-read-btn" onClick={markAllAsRead}>
            <Check size={16} /> {t('save')}
          </button>
        )}
      </div>

      {loading ? (
        <div className="notifications-loading">{t('loading')}...</div>
      ) : (
        <div className="notifications-list">
          {notifications.length > 0 ? (
            notifications.map(n => (
              <div 
                key={n.id} 
                className={`notification-item ${n.read ? 'read' : 'unread'} ${n.action_url || n.type === 'order' || n.type === 'promo' ? 'clickable' : ''}`}
                onClick={() => handleNotificationClick(n)}
              >
                <div className={`notification-icon-wrap ${n.type}`}>
                  {getIcon(n.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <h3 className="notification-title">{n.title}</h3>
                    <span className="notification-time">{new Date(n.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="notification-message">{n.message}</p>
                </div>
                {!n.read && <div className="unread-dot" />}
              </div>
            ))
          ) : (
            <div className="empty-state">
              <Bell size={48} className="empty-icon" />
              <h3>{t('no_notifications')}</h3>
              <p>{isAr ? 'سنقوم بإخطارك عند حدوث شيء مهم.' : 'We\'ll notify you when something important happens.'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
