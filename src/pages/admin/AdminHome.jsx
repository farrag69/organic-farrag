import React, { useEffect, useState } from 'react';
import { Package, Tag, ShoppingBag, Users, TrendingUp, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const STAT_CONFIG = [
  { key: 'products',      label: 'products',           icon: Package,     color: '#4ade80', bg: 'rgba(74,222,128,0.12)' },
  { key: 'categories',    label: 'categories',         icon: Tag,         color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
  { key: 'orders',        label: 'admin_total_orders', icon: ShoppingBag, color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' },
  { key: 'users',         label: 'users',              icon: Users,       color: '#c084fc', bg: 'rgba(192,132,252,0.12)' },
  { key: 'revenue',       label: 'admin_revenue',      icon: TrendingUp,  color: '#4ade80', bg: 'rgba(74,222,128,0.12)', format: v => `${v.toLocaleString()}` },
  { key: 'pending_orders',label: 'admin_pending',      icon: Clock,       color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
];

const AdminHome = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/admin/stats')
      .then(r => r.json())
      .then(json => setStats(json.data ?? json))
      .finally(() => setLoading(false));
  }, [authFetch]);

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 24, color: 'var(--ad-text-1)' }}>
        {t('admin_welcome')} 👋
      </h2>

      {loading ? (
        <div className="admin-loading">{t('loading')}...</div>
      ) : (
        <div className="admin-stats-grid">
          {STAT_CONFIG.map(({ key, label, icon: Icon, color, bg, format }) => (
            <div
              className="admin-stat-card"
              key={key}
              style={{ '--card-color': color, '--icon-bg': bg }}
            >
              <div className="admin-stat-icon">
                <Icon size={20} />
              </div>
              <div className="admin-stat-label">{t(label)}</div>
              <div className="admin-stat-value">
                {format ? format(stats[key] ?? 0) : (stats[key] ?? 0)}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{
        background: 'var(--ad-surface)',
        border: '1px solid var(--ad-border)',
        borderRadius: 'var(--ad-radius)',
        padding: 24,
        marginTop: 8,
      }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--ad-text-2)' }}>
          {t('admin_quick_start')}
        </h3>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['products', '/admin/products', '#4ade80'],
            ['categories', '/admin/categories', '#38bdf8'],
            ['orders', '/admin/orders', '#fbbf24'],
            ['users', '/admin/users', '#c084fc'],
          ].map(([key, href, color]) => (
            <li key={href}>
              <a
                href={href}
                style={{ color, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}
              >
                → {t('admin_manage')} {t(key)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminHome;
