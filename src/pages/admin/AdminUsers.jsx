import React, { useEffect, useState, useCallback } from 'react';
import { Trash2, Shield, User, Search, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const ROLE_CONFIG = {
  user:            { color: 'gray',   icon: User,        label: 'admin_role_customer' },
  admin:           { color: 'green',  icon: Shield,      label: 'admin_role_admin' },
  product_manager: { color: 'blue',   icon: Package,     label: 'admin_role_product_manager' },
  order_admin:     { color: 'yellow', icon: ShoppingBag, label: 'admin_role_order_admin' },
  offers_manager:  { color: 'purple', icon: Shield,      label: 'admin_role_offers_manager' },
};

const AdminUsers = () => {
  const { authFetch, user: currentUser } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/users');
      if (res.ok) {
        const json = await res.json();
        setUsers(json.data ?? json);
      }
    } catch (e) {}
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const updateRole = async (user, newRole) => {
    if (user.id === currentUser?.id) {
      alert(t('error_own_role') || "You cannot change your own role.");
      return;
    }
    
    setUpdatingId(user.id);
    try {
      const res = await authFetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsers(u => u.map(x => x.id === user.id ? { ...x, role: newRole } : x));
      }
    } catch (e) {}
    setUpdatingId(null);
  };

  const remove = async (id) => {
    if (id === currentUser?.id) {
      alert(t('error_delete_self') || "You cannot delete yourself.");
      return;
    }
    if (!confirm(t('admin_delete') + '?')) return;
    await authFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    setUsers(u => u.filter(x => x.id !== id));
  };

  const filtered = users.filter(u =>
    u.phone?.includes(search) || u.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <span className="admin-table-title">{t('users')} ({users.length})</span>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ad-text-3)' }} />
            <input className="admin-search-input" style={{ paddingLeft: 32 }} placeholder={t('admin_search') + '...'} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">{t('loading')}...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>ID</th><th>{t('name')}</th><th>{t('phone_number')}</th><th>{t('role')}</th><th>{t('admin_fcm_token')}</th><th>{t('admin_joined')}</th><th>{t('admin_actions')}</th></tr>
            </thead>
            <tbody>
              {filtered.map(u => {
                const Config = ROLE_CONFIG[u.role] || ROLE_CONFIG.user;
                const Icon = Config.icon;
                return (
                  <tr key={u.id}>
                    <td style={{ color: 'var(--ad-text-3)' }}>#{u.id}</td>
                    <td style={{ color: 'var(--ad-text-1)', fontWeight: 600 }}>{u.name || '—'}</td>
                    <td>{u.phone}</td>
                    <td>
                      <select
                        className={`ad-badge ${Config.color}`}
                        style={{ border: '1px solid var(--ad-border)', cursor: 'pointer', fontWeight: 700 }}
                        value={u.role}
                        onChange={e => updateRole(u, e.target.value)}
                        disabled={updatingId === u.id || u.id === currentUser?.id}
                      >
                        {Object.keys(ROLE_CONFIG).map(r => (
                          <option key={r} value={r}>{t(ROLE_CONFIG[r].label)}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className={`ad-badge ${u.fcm_token ? 'green' : 'gray'}`}>
                        {u.fcm_token ? t('admin_set') : t('admin_none')}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ad-text-3)' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button 
                          className="ad-btn danger icon-only" 
                          onClick={() => remove(u.id)}
                          disabled={u.id === currentUser?.id}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && <tr><td colSpan={7}><div className="admin-empty"><p>{t('no_results')}</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
