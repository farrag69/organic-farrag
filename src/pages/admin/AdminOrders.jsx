import React, { useEffect, useState, useCallback } from 'react';
import { Search, ChevronDown, Clock, MessageSquare, CheckCircle2, Truck, Package, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const STATUS_CONFIG = {
  pending:          { color: 'yellow', icon: Clock,          label: 'admin_status_pending' },
  processing:       { color: 'blue',   icon: Package,        label: 'admin_status_processing' },
  shipped:          { color: 'blue',   icon: Truck,          label: 'admin_status_shipped' },
  out_for_delivery: { color: 'purple', icon: Truck,          label: 'admin_status_out_for_delivery' },
  delivered:        { color: 'green',  icon: CheckCircle2,   label: 'admin_status_delivered' },
  cancelled:        { color: 'red',    icon: XCircle,        label: 'admin_status_cancelled' },
};

const AdminOrders = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [comment, setComment] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/orders');
      if (res.ok) {
        const json = await res.json();
        setOrders(json.data ?? json);
      }
    } catch (e) {}
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await authFetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, comment }),
      });
      if (res.ok) {
        const json = await res.json();
        const updated = json.data ?? json;
        setOrders(o => o.map(x => x.id === id ? updated : x));
        setComment('');
      }
    } catch (e) {}
    setUpdatingId(null);
  };

  const filtered = orders.filter(o =>
    String(o.id).includes(search) ||
    o.user?.phone?.includes(search) ||
    o.status.includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <span className="admin-table-title">{t('orders')} ({orders.length})</span>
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
              <tr><th>#</th><th>{t('admin_role_customer')}</th><th>{t('total')}</th><th>{t('payment_method')}</th><th>{t('status')}</th><th>{t('admin_joined')}</th><th>{t('description')}</th></tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <React.Fragment key={o.id}>
                  <tr>
                    <td style={{ color: 'var(--ad-text-1)', fontWeight: 700 }}>#{o.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{o.user?.name || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--ad-text-3)' }}>{o.user?.phone || '—'}</div>
                    </td>
                    <td style={{ color: 'var(--ad-primary)', fontWeight: 700 }}>EGP {Number(o.total).toLocaleString()}</td>
                    <td><span className="ad-badge gray">{o.payment_method}</span></td>
                    <td>
                      {(() => {
                        const ranks = { pending: 1, processing: 2, shipped: 3, out_for_delivery: 4, delivered: 5, cancelled: 0 };
                        const currentRank = ranks[o.status] || 0;
                        const isTerminal = o.status === 'delivered' || o.status === 'cancelled';

                        return (
                          <select
                            className={`ad-badge ${STATUS_CONFIG[o.status]?.color || 'gray'}`}
                            style={{ 
                              cursor: isTerminal ? 'not-allowed' : 'pointer', 
                              border: '1px solid var(--ad-border)',
                              opacity: isTerminal ? 0.7 : 1
                            }}
                            value={o.status}
                            onChange={e => updateStatus(o.id, e.target.value)}
                            disabled={updatingId === o.id || isTerminal}
                          >
                            {Object.keys(STATUS_CONFIG).map(s => {
                              const targetRank = ranks[s];
                              let isDisabled = false;

                              if (s === 'cancelled') {
                                // Can only cancel if currently pending or processing
                                if (currentRank >= ranks.shipped || currentRank === 0) isDisabled = true;
                              } else {
                                // Cannot move backwards or stay same
                                if (targetRank <= currentRank && s !== o.status) isDisabled = true;
                              }

                              return (
                                <option key={s} value={s} disabled={isDisabled}>
                                  {t(STATUS_CONFIG[s].label)} {isDisabled && s !== o.status ? '(' + t('cancel') + ')' : ''}
                                </option>
                              );
                            })}
                          </select>
                        );
                      })()}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ad-text-3)' }}>
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="ad-btn ghost icon-only" onClick={() => setExpandedId(expandedId === o.id ? null : o.id)}>
                        <ChevronDown size={14} style={{ transform: expandedId === o.id ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                      </button>
                    </td>
                  </tr>
                  {expandedId === o.id && (
                    <tr>
                      <td colSpan={7} style={{ background: 'var(--ad-surface-2)', padding: '24px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                          {/* Order Details */}
                          <div>
                            <h4 style={{ fontSize: 13, color: 'var(--ad-text-1)', marginBottom: 16 }}>{t('admin_order_items')}</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                              {o.items?.map(item => (
                                <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                                  <img src={item.product?.image} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, color: 'var(--ad-text-1)' }}>{item.product?.name}</div>
                                    <div style={{ fontSize: 11, color: 'var(--ad-text-3)' }}>EGP {item.price} × {item.quantity}</div>
                                  </div>
                                  <div style={{ fontWeight: 700, color: 'var(--ad-primary)' }}>EGP {item.price * item.quantity}</div>
                                </div>
                              ))}
                            </div>
                            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--ad-border)', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                              <span style={{ color: 'var(--ad-text-2)' }}>{t('total')}</span>
                              <span style={{ color: 'var(--ad-primary)', fontSize: 16 }}>EGP {Number(o.total).toLocaleString()}</span>
                            </div>

                            <div style={{ marginTop: 24 }}>
                              <h4 style={{ fontSize: 13, color: 'var(--ad-text-1)', marginBottom: 12 }}>{t('admin_admin_actions')}</h4>
                              <div style={{ display: 'flex', gap: 12 }}>
                                <input 
                                  className="admin-search-input" 
                                  placeholder={t('admin_status_note') + "..."} 
                                  style={{ flex: 1 }}
                                  value={comment}
                                  onChange={e => setComment(e.target.value)}
                                />
                                <button 
                                  className="ad-btn primary"
                                  onClick={() => updateStatus(o.id, o.status)}
                                  disabled={updatingId === o.id}
                                >
                                  {t('admin_update_log')}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Tracking History */}
                          <div>
                            <h4 style={{ fontSize: 13, color: 'var(--ad-text-1)', marginBottom: 16 }}>{t('admin_tracking_history')}</h4>
                            <div className="tracking-timeline" style={{ position: 'relative', paddingLeft: 24 }}>
                              <div style={{ position: 'absolute', left: 7, top: 5, bottom: 5, width: 2, background: 'var(--ad-border)' }}></div>
                              {o.logs?.map((log, i) => {
                                const Config = STATUS_CONFIG[log.status] || { icon: MessageSquare, color: 'gray', label: log.status };
                                const Icon = Config.icon;
                                return (
                                  <div key={log.id} style={{ marginBottom: 20, position: 'relative' }}>
                                    <div style={{ 
                                      position: 'absolute', left: -24, top: 0, width: 16, height: 16, 
                                      borderRadius: '50%', background: 'white', border: `2px solid var(--ad-${Config.color})`,
                                      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1
                                    }}>
                                      <Icon size={10} color={`var(--ad-${Config.color})`} />
                                    </div>
                                    <div style={{ fontWeight: 600, fontSize: 12, color: 'var(--ad-text-1)' }}>
                                      {t(Config.label)}
                                    </div>
                                    <div style={{ fontSize: 11, color: 'var(--ad-text-3)', marginBottom: 4 }}>
                                      {new Date(log.created_at).toLocaleString()}
                                    </div>
                                    {log.comment && (
                                      <div style={{ 
                                        fontSize: 12, color: 'var(--ad-text-2)', background: 'white', 
                                        padding: '6px 10px', borderRadius: 8, border: '1px solid var(--ad-border)'
                                      }}>
                                        {log.comment}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {!filtered.length && <tr><td colSpan={7}><div className="admin-empty"><p>{t('no_results')}</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
