import React, { useState } from 'react';
import { Send, Megaphone, Link as LinkIcon, AlertCircle, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import './Admin.css';

const AdminNotifications = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState('promo');
  const [target, setTarget] = useState('all'); // 'all' or 'single'
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title || !message) return;
    if (target === 'single' && !phone) return;

    setLoading(true);
    setStatus({ type: '', text: '' });

    try {
      const res = await authFetch('/api/admin/notifications/broadcast', {
        method: 'POST',
        body: JSON.stringify({ 
          title, 
          message, 
          url, 
          type,
          phone: target === 'single' ? phone : null
        })
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({ type: 'success', text: t('admin_sent_success') });
        if (target === 'all') {
          setTitle('');
          setMessage('');
          setUrl('');
        }
        setPhone('');
      } else {
        setStatus({ type: 'error', text: data.message || 'Failed to send notification.' });
      }
    } catch (err) {
      setStatus({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1 className="admin-page-title">{t('admin_notification_center')}</h1>
        <p className="admin-page-subtitle">{t('admin_notification_center_subtitle')}</p>
      </div>

      <div className="admin-notifications-container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: '32px', alignItems: 'start' }}>
        
        {/* Configuration Section */}
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--ad-border)', paddingBottom: '16px' }}>
             <div style={{ padding: '8px', background: 'rgba(52, 199, 89, 0.1)', borderRadius: '8px', color: 'var(--ad-primary)' }}>
                <Megaphone size={20} />
             </div>
             <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ad-text-1)', margin: 0 }}>{t('admin_create_campaign')}</h2>
          </div>

          <form className="admin-form" onSubmit={handleBroadcast}>
            {/* Target Audience Toggle */}
            <div className="admin-form-group">
              <label>{t('admin_target_audience')}</label>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                 <button 
                    type="button"
                    onClick={() => setTarget('all')}
                    className={`target-toggle-btn ${target === 'all' ? 'active' : ''}`}
                    style={{
                      flex: 1, padding: '12px', borderRadius: '12px', border: '2px solid',
                      borderColor: target === 'all' ? 'var(--ad-primary)' : 'var(--ad-border)',
                      background: target === 'all' ? 'rgba(52, 199, 89, 0.05)' : 'transparent',
                      color: target === 'all' ? 'var(--ad-primary)' : 'var(--ad-text-2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      fontWeight: 600, cursor: 'pointer', transition: '0.2s'
                    }}
                 >
                    <Send size={16} /> {t('admin_all_users')}
                 </button>
                 <button 
                    type="button"
                    onClick={() => setTarget('single')}
                    className={`target-toggle-btn ${target === 'single' ? 'active' : ''}`}
                    style={{
                      flex: 1, padding: '12px', borderRadius: '12px', border: '2px solid',
                      borderColor: target === 'single' ? 'var(--ad-primary)' : 'var(--ad-border)',
                      background: target === 'single' ? 'rgba(52, 199, 89, 0.05)' : 'transparent',
                      color: target === 'single' ? 'var(--ad-primary)' : 'var(--ad-text-2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      fontWeight: 600, cursor: 'pointer', transition: '0.2s'
                    }}
                 >
                    <AlertCircle size={16} /> {t('admin_specific_user')}
                 </button>
              </div>
            </div>

            {target === 'single' && (
              <div className="admin-form-group" style={{ animation: 'slideDown 0.3s ease' }}>
                <label>{t('phone_number')}</label>
                <input 
                  type="text" 
                  className="admin-input" 
                  placeholder={t('phone_number') + "..."} 
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="admin-form-group">
              <label>{t('admin_notification_title')}</label>
              <input 
                type="text" 
                className="admin-input" 
                placeholder={t('admin_notification_title_placeholder')} 
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>{t('admin_message_content')}</label>
              <textarea 
                className="admin-input" 
                rows="4" 
                placeholder={t('admin_message_placeholder')}
                value={message}
                onChange={e => setMessage(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>{t('admin_action_url')}</label>
              <div className="admin-input-with-icon">
                <LinkIcon size={16} />
                <input 
                  type="text" 
                  className="admin-input" 
                  placeholder={t('admin_action_url_placeholder')}
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-form-group">
              <label>{t('admin_notification_category')}</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '8px' }}>
                {['promo', 'order', 'info'].map(tCat => (
                  <button
                    key={tCat}
                    type="button"
                    onClick={() => setType(tCat)}
                    style={{
                      padding: '10px', borderRadius: '10px', border: '1px solid',
                      borderColor: type === tCat ? 'var(--ad-primary)' : 'var(--ad-border)',
                      background: type === tCat ? 'rgba(52, 199, 89, 0.05)' : 'white',
                      color: type === tCat ? 'var(--ad-primary)' : 'var(--ad-text-3)',
                      fontSize: '12px', fontWeight: 600, textTransform: 'capitalize', cursor: 'pointer'
                    }}
                  >
                    {tCat === 'promo' && '🔥 '}
                    {tCat === 'order' && '📦 '}
                    {tCat === 'info' && '🔔 '}
                    {t('admin_' + tCat)}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--ad-border)' }}>
              {status.text && (
                <div className={`admin-alert ${status.type}`} style={{ marginBottom: '20px' }}>
                  {status.type === 'error' ? <AlertCircle size={18} /> : <Megaphone size={18} />}
                  {status.text}
                </div>
              )}
              
              <button 
                type="submit" 
                className="admin-btn primary" 
                disabled={loading} 
                style={{ 
                  width: '100%', 
                  padding: '16px', 
                  borderRadius: '14px',
                  fontSize: '15px',
                  color: '#ffffff',
                  boxShadow: '0 8px 20px rgba(74, 222, 128, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px'
                }}
              >
                {loading ? (
                  <>{t('loading')}...</>
                ) : (
                  <>
                    <Send size={18} />
                    {target === 'all' ? t('admin_broadcast_all') : t('admin_send_targeted')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Live Preview Section */}
        <div style={{ position: 'sticky', top: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
             <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ad-text-2)' }}>{t('admin_live_preview')}</h3>
          </div>
          
          <div className="mobile-preview-container" style={{ 
            width: '280px', height: '560px', margin: '0 auto', 
            background: '#000', borderRadius: '40px', padding: '12px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.15)', border: '6px solid #1a1a1a',
            position: 'relative', overflow: 'hidden'
          }}>
            {/* Notch */}
            <div style={{ width: '120px', height: '24px', background: '#1a1a1a', margin: '0 auto', borderBottomLeftRadius: '16px', borderBottomRightRadius: '16px', position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}></div>
            
            {/* Wallpaper Background */}
            <div style={{ 
              width: '100%', height: '100%', borderRadius: '28px',
              background: 'linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%)',
              padding: '60px 16px', boxSizing: 'border-box'
            }}>
              
              {/* iOS Notification Style */}
              <div style={{ 
                background: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)',
                borderRadius: '18px', padding: '12px', width: '100%',
                boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                   <div style={{ width: '20px', height: '20px', background: '#34c759', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Package size={12} color="white" />
                   </div>
                   <span style={{ fontSize: '10px', fontWeight: 700, color: '#333', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('app_name')}</span>
                   <span style={{ fontSize: '10px', color: '#666', marginLeft: 'auto' }}>{t('admin_now')}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#000', marginBottom: '2px' }}>
                  {title || t('admin_preview_title')}
                </div>
                <div style={{ fontSize: '12px', color: '#333', lineHeight: '1.4' }}>
                  {message || t('admin_preview_message')}
                </div>
              </div>

              {/* Time display */}
              <div style={{ position: 'absolute', bottom: '80px', left: 0, right: 0, textAlign: 'center' }}>
                 <div style={{ fontSize: '48px', fontWeight: 300, color: 'white' }}>{new Date().getHours()}:{new Date().getMinutes().toString().padStart(2, '0')}</div>
                 <div style={{ fontSize: '14px', color: 'white', opacity: 0.8 }}>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '20px', textAlign: 'center', color: 'var(--ad-text-3)', fontSize: '12px' }}>
            <p>Users will receive this push notification even when the app is closed.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminNotifications;
