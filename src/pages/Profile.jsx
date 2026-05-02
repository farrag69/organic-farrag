import React, { useState } from 'react';
import { Camera, ChevronRight, MapPin, Bell, Shield, LogOut, Save, Lock, Eye, EyeOff, CheckCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Profile.css';

const Profile = () => {
  const { t, i18n } = useTranslation();
  const { user, logout, logoutAll, authFetch, setUser, uploadAvatar, removeAvatar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const TABS = [
    { id: 'My Data', label: t('my_data') },
    { id: 'My Addresses', label: t('my_addresses') },
    { id: 'My Requests', label: t('my_requests') }
  ];

  const [activeTab, setActiveTab] = useState(location.state?.tab || 'My Data');
  const fileInputRef = React.useRef(null);

  // Profile form state
  const u = user?.data ?? user;
  const [firstName, setFirstName] = useState(u?.first_name || '');
  const [lastName, setLastName]   = useState(u?.last_name || '');
  const [email, setEmail]         = useState(u?.email || '');
  const [phone, setPhone]         = useState(u?.phone || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null); 

  // Change password state
  const [currentPassword, setCurrentPassword]   = useState('');
  const [newPassword, setNewPassword]             = useState('');
  const [confirmPassword, setConfirmPassword]     = useState('');
  const [showPasswords, setShowPasswords]         = useState(false);
  const [pwLoading, setPwLoading]                 = useState(false);
  const [pwMsg, setPwMsg]                         = useState(null);

  // Sync form state when user data changes
  React.useEffect(() => {
    if (user) {
      const u = user.data ?? user;
      setFirstName(u.first_name || '');
      setLastName(u.last_name || '');
      setEmail(u.email || '');
      setPhone(u.phone || '');
    }
  }, [user]);

  // The early return must happen AFTER all hooks.
  if (!user) return null;
  const ud = user.data ?? user;
  const displayName = [ud.first_name, ud.last_name].filter(Boolean).join(' ') || ud.name || 'Organic User';
  const avatarUrl = ud.avatar ? ud.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4caf50&color=fff&size=200`;

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const success = await uploadAvatar(file);
      if (success) {
        setProfileMsg({ type: 'success', text: t('added') });
      } else {
        setProfileMsg({ type: 'error', text: 'Failed to upload avatar.' });
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (window.confirm(i18n.language === 'ar' ? 'هل أنت متأكد من حذف الصورة الشخصية؟' : 'Are you sure you want to remove your profile picture?')) {
      const success = await removeAvatar();
      if (success) {
        setProfileMsg({ type: 'success', text: t('save_changes') });
      } else {
        setProfileMsg({ type: 'error', text: 'Failed to remove avatar.' });
      }
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileLoading(true);
    try {
      const res = await authFetch('/api/user', {
        method: 'PATCH',
        body: JSON.stringify({ first_name: firstName, last_name: lastName, email, phone }),
      });
      const json = await res.json();
      if (!res.ok) throw json;
      const inner = json.data ?? json;
      const userData = inner.data ?? inner; // If the resource itself was wrapped
      if (typeof setUser === 'function') setUser(userData);
      setProfileMsg({ type: 'success', text: t('save_changes') });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err?.message || 'Failed to update profile.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setPwLoading(true);
    try {
      const res = await authFetch('/api/user/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw data;
      setPwMsg({ type: 'success', text: t('update_password') });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      setPwMsg({ type: 'error', text: err?.message || 'Failed to change password.' });
    } finally {
      setPwLoading(false);
    }
  };

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);

  React.useEffect(() => {
    if (activeTab === 'My Requests') {
      setOrdersLoading(true);
      authFetch('/api/orders')
        .then(res => res.ok ? res.json() : { data: [] })
        .then(json => setOrders(json.data ?? json))
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    }
    if (activeTab === 'My Addresses') {
      setAddressesLoading(true);
      authFetch('/api/addresses')
        .then(res => res.ok ? res.json() : { data: [] })
        .then(json => setAddresses(json.data ?? json))
        .catch(() => {})
        .finally(() => setAddressesLoading(false));
    }
  }, [activeTab, authFetch]);

  if (!user) return null;

  return (
    <div className="profile-page page">
      <div className="page-header">
        <h1 className="page-title">{t('my_profile')}</h1>
        <p className="page-subtitle">{t('manage_account')}</p>
      </div>

      <div className="profile-layout">
        <aside className="profile-left">
          <div className="avatar-section">
            <div className="avatar-wrap">
              <img src={avatarUrl} alt={displayName} />
              <div className="avatar-actions">
                <button className="avatar-edit" onClick={() => fileInputRef.current?.click()} title={t('edit_profile')}><Camera size={16} /></button>
                {ud.avatar && (
                  <button className="avatar-remove" onClick={handleRemoveAvatar} title="Remove"><Trash2 size={16} /></button>
                )}
              </div>
              <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleAvatarChange} />
            </div>
            <h2 className="user-name">{displayName}</h2>
            <p className="user-email">{ud.phone}</p>
          </div>

          <nav className="profile-menu">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`profile-menu-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
                <ChevronRight size={16} style={{ transform: i18n.language === 'ar' ? 'rotate(180deg)' : 'none' }} />
              </button>
            ))}
            <div className="menu-divider" />
            <button className="profile-menu-item" onClick={() => navigate('/notifications')}>
              <Bell size={16} /><span>{t('notifications')}</span>
              <ChevronRight size={16} style={{ transform: i18n.language === 'ar' ? 'rotate(180deg)' : 'none' }} />
            </button>
            <button className="profile-menu-item" onClick={() => navigate('/addresses')}>
              <MapPin size={16} /><span>{t('manage_addresses')}</span>
              <ChevronRight size={16} style={{ transform: i18n.language === 'ar' ? 'rotate(180deg)' : 'none' }} />
            </button>
            <button className="profile-menu-item danger" onClick={logout}>
              <LogOut size={16} /><span>{t('logout')}</span>
            </button>
            <button className="profile-menu-item danger-ghost" onClick={() => {
              if (window.confirm(i18n.language === 'ar' ? 'هل أنت متأكد من تسجيل الخروج من جميع الأجهزة؟' : 'Are you sure you want to logout from all devices?')) {
                logoutAll().then(() => navigate('/login'));
              }
            }}>
              <Shield size={16} /><span>{i18n.language === 'ar' ? 'خروج من جميع الأجهزة' : 'Logout from all devices'}</span>
            </button>

            <div className="menu-divider" />
            <div className="language-selector" style={{ padding: '0 12px' }}>
              <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>{t('language')}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button 
                  className={`ad-badge ${i18n.language === 'en' ? 'green' : 'gray'}`} 
                  onClick={async () => {
                    i18n.changeLanguage('en');
                    await authFetch('/api/user', { method: 'PATCH', body: JSON.stringify({ language: 'en' }) });
                  }}
                  style={{ cursor: 'pointer', border: 'none' }}
                >
                  English
                </button>
                <button 
                  className={`ad-badge ${i18n.language === 'ar' ? 'green' : 'gray'}`} 
                  onClick={async () => {
                    i18n.changeLanguage('ar');
                    await authFetch('/api/user', { method: 'PATCH', body: JSON.stringify({ language: 'ar' }) });
                  }}
                  style={{ cursor: 'pointer', border: 'none' }}
                >
                  العربية
                </button>
              </div>
            </div>
          </nav>
        </aside>

        <div className="profile-right">
          {activeTab === 'My Data' && (
            <>
              <div className="profile-card">
                <h3 className="card-section-title">{t('personal_info')}</h3>
                {profileMsg && (
                  <div className={`form-message ${profileMsg.type}`}>
                    {profileMsg.type === 'success' && <CheckCircle size={16} />}
                    {profileMsg.text}
                  </div>
                )}
                <form className="form-grid" onSubmit={handleProfileUpdate}>
                  <div className="form-group">
                    <label>{t('first_name')}</label>
                    <input
                      type="text"
                      className="form-input"
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="John"
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('last_name')}</label>
                    <input
                      type="text"
                      className="form-input"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      placeholder="Doe"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>{t('email_address')}</label>
                    <input
                      type="email"
                      className="form-input"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>{t('phone_number')}</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="01xxxxxxxxx"
                    />
                  </div>
                  <div className="form-action full-width">
                    <button type="submit" className="save-btn" disabled={profileLoading}>
                      <Save size={16} />
                      {profileLoading ? '...' : t('save_changes')}
                    </button>
                  </div>
                </form>
              </div>

              <div className="profile-card">
                <h3 className="card-section-title">
                  <Lock size={18} style={{display:'inline', marginRight:'0.5rem'}} />
                  {t('change_password')}
                </h3>
                {pwMsg && (
                  <div className={`form-message ${pwMsg.type}`}>
                    {pwMsg.type === 'success' && <CheckCircle size={16} />}
                    {pwMsg.text}
                  </div>
                )}
                <form className="form-grid" onSubmit={handleChangePassword}>
                  <div className="form-group full-width">
                    <label>{t('current_password')}</label>
                    <div className="input-icon-wrap">
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        className="form-input"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                      />
                      <button type="button" className="input-eye" onClick={() => setShowPasswords(p => !p)} tabIndex={-1}>
                        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>{t('new_password')}</label>
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      className="form-input"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('confirm_password')}</label>
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      className="form-input"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="form-action full-width">
                    <button type="submit" className="save-btn" disabled={pwLoading}>
                      <Lock size={16} />
                      {pwLoading ? '...' : t('update_password')}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {activeTab === 'My Addresses' && (
            <div className="profile-card">
              <div className="card-header-flex">
                <h3 className="card-section-title">{t('my_addresses')}</h3>
                <button className="text-btn" onClick={() => navigate('/addresses')}>{t('manage')}</button>
              </div>
              <div className="address-list">
                {addressesLoading ? (
                  <p className="empty-text">{t('loading')}...</p>
                ) : addresses.length > 0 ? (
                  addresses.map(a => (
                    <div key={a.id} className="address-item">
                      <div className="address-icon"><MapPin size={18} /></div>
                      <div>
                        <strong>{a.label}</strong>{a.is_default && <span className="default-badge" style={{marginLeft:8}}>{t('default')}</span>}
                        <p>{a.full_address}</p>
                        {a.city && <p style={{fontSize:12,color:'var(--text-muted)'}}>{a.city}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="empty-text">{t('no_addresses')}</p>
                )}
                <button className="add-address-btn" onClick={() => navigate('/addresses')}>+ {t('add_new_address')}</button>
              </div>
            </div>
          )}

          {activeTab === 'My Requests' && (
            <div className="profile-card">
              <h3 className="card-section-title">{t('order_history')}</h3>
              {ordersLoading ? (
                <p className="empty-text">{t('loading')}...</p>
              ) : orders.length > 0 ? (
                <div className="orders-list">
                  {orders.map(order => (
                    <div key={order.id} className="order-item-card" onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}>
                      <div className="order-item-header">
                        <div>
                          <strong>Order #ORG-{order.id}</strong>
                          <span className={`order-status badge-${order.status}`}>{t(order.status) || order.status}</span>
                        </div>
                        <div className="order-date">{new Date(order.created_at).toLocaleDateString()}</div>
                      </div>
                      <div className="order-item-body">
                        <div className="order-summary-line">
                          <span>{t('total')}: EG {order.total}</span>
                          <span>{order.items?.reduce((a, b) => a + b.quantity, 0)} {t('items')}</span>
                        </div>
                        
                        {selectedOrder === order.id && (
                          <div className="order-details-expanded">
                            <div className="order-items-list">
                              {order.items?.map(item => (
                                <div key={item.id} className="mini-item">
                                  <img src={item.product?.image} alt="" />
                                  <div className="mini-item-info">
                                    <p className="mini-name">{item.product?.name}</p>
                                    <p className="mini-qty">{item.quantity} x EG {item.price}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="tracking-timeline-user">
                              <h4 className="timeline-title">{t('order_tracking') || 'Order Tracking'}</h4>
                              <div className="timeline-items">
                                {order.logs?.map((log, i) => (
                                  <div key={log.id} className="timeline-item">
                                    <div className="timeline-dot" />
                                    <div className="timeline-content">
                                      <p className="timeline-status">{t(log.status) || log.status}</p>
                                      <p className="timeline-time">{new Date(log.created_at).toLocaleString()}</p>
                                      {log.comment && <p className="timeline-comment">{log.comment}</p>}
                                    </div>
                                  </div>
                                ))}
                                {/* If no logs, show the current status as the first step */}
                                {(!order.logs || order.logs.length === 0) && (
                                  <div className="timeline-item">
                                    <div className="timeline-dot active" />
                                    <div className="timeline-content">
                                      <p className="timeline-status">{t(order.status) || order.status}</p>
                                      <p className="timeline-time">{new Date(order.created_at).toLocaleString()}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="order-item-footer">
                        <button className="view-details-btn">
                          {selectedOrder === order.id ? t('show_less') : t('view_details')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-text">{t('no_deals')}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
