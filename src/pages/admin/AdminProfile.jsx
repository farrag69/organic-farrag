import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Eye, EyeOff, Save, CheckCircle, AlertCircle, Languages } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import './Admin.css';

const AdminProfile = () => {
  const { user, authFetch, setUser } = useAuth();
  const { t, i18n } = useTranslation();
  
  // Profile form state
  const ud = user?.data ?? user;
  const [firstName, setFirstName] = useState(ud?.first_name || '');
  const [lastName, setLastName]   = useState(ud?.last_name || '');
  const [email, setEmail]         = useState(ud?.email || '');
  const [phone, setPhone]         = useState(ud?.phone || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  // Change password state
  const [currentPassword, setCurrentPassword]   = useState('');
  const [newPassword, setNewPassword]             = useState('');
  const [confirmPassword, setConfirmPassword]     = useState('');
  const [showPasswords, setShowPasswords]         = useState(false);
  const [pwLoading, setPwLoading]                 = useState(false);
  const [pwMsg, setPwMsg]                         = useState(null);

  useEffect(() => {
    if (user) {
      const u = user.data ?? user;
      setFirstName(u.first_name || '');
      setLastName(u.last_name || '');
      setEmail(u.email || '');
      setPhone(u.phone || '');
    }
  }, [user]);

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
      const userData = json.data ?? json;
      if (typeof setUser === 'function') setUser(userData);
      setProfileMsg({ type: 'success', text: t('profile_updated_success') });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err?.message || t('error_generic') });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'error', text: t('error_password_match') });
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
      setPwMsg({ type: 'success', text: t('password_updated_success') });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      setPwMsg({ type: 'error', text: err?.message || t('error_generic') });
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="admin-profile-page">
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* Profile Info Card */}
        <div className="admin-card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div className="admin-stat-icon" style={{ '--icon-bg': 'var(--ad-primary-dim)', '--card-color': 'var(--ad-primary)' }}>
              <User size={20} />
            </div>
            <h2 className="admin-table-title" style={{ fontSize: '18px' }}>{t('personal_info')}</h2>
          </div>

          {profileMsg && (
            <div className={`admin-alert ${profileMsg.type}`}>
              {profileMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleProfileUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div className="ad-form-group">
                <label>{t('first_name')}</label>
                <div className="admin-input-with-icon">
                  <User size={16} />
                  <input
                    type="text"
                    className="admin-input"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    placeholder="John"
                  />
                </div>
              </div>
              <div className="ad-form-group">
                <label>{t('last_name')}</label>
                <div className="admin-input-with-icon">
                  <User size={16} />
                  <input
                    type="text"
                    className="admin-input"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    placeholder="Doe"
                  />
                </div>
              </div>
            </div>

            <div className="ad-form-group" style={{ marginBottom: '20px' }}>
              <label>{t('email_address')}</label>
              <div className="admin-input-with-icon">
                <Mail size={16} />
                <input
                  type="email"
                  className="admin-input"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@organic.com"
                />
              </div>
            </div>

            <div className="ad-form-group" style={{ marginBottom: '32px' }}>
              <label>{t('phone_number')}</label>
              <div className="admin-input-with-icon">
                <Phone size={16} />
                <input
                  type="tel"
                  className="admin-input"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                />
              </div>
            </div>

            <button type="submit" className="ad-btn primary" disabled={profileLoading} style={{ width: '100%', justifyContent: 'center' }}>
              <Save size={18} />
              {profileLoading ? '...' : t('save_changes')}
            </button>
          </form>
        </div>

        {/* Language Selection Card */}
        <div className="admin-card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div className="admin-stat-icon" style={{ '--icon-bg': 'var(--ad-accent-dim)', '--card-color': 'var(--ad-accent)' }}>
              <Languages size={20} />
            </div>
            <h2 className="admin-table-title" style={{ fontSize: '18px' }}>{t('language')}</h2>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className={`ad-badge ${i18n.language === 'en' ? 'green' : 'gray'}`} 
              onClick={async () => {
                i18n.changeLanguage('en');
                await authFetch('/api/user', { method: 'PATCH', body: JSON.stringify({ language: 'en' }) });
              }}
              style={{ cursor: 'pointer', border: 'none', padding: '8px 16px', fontSize: '13px' }}
            >
              {t('english')}
            </button>
            <button 
              className={`ad-badge ${i18n.language === 'ar' ? 'green' : 'gray'}`} 
              onClick={async () => {
                i18n.changeLanguage('ar');
                await authFetch('/api/user', { method: 'PATCH', body: JSON.stringify({ language: 'ar' }) });
              }}
              style={{ cursor: 'pointer', border: 'none', padding: '8px 16px', fontSize: '13px' }}
            >
              {t('arabic')}
            </button>
          </div>
          <p className="field-note" style={{ marginTop: '12px' }}>
            {t('admin_language_note')}
          </p>
        </div>

        {/* Change Password Card */}
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div className="admin-stat-icon" style={{ '--icon-bg': 'var(--ad-warning-dim)', '--card-color': 'var(--ad-warning)' }}>
              <Lock size={20} />
            </div>
            <h2 className="admin-table-title" style={{ fontSize: '18px' }}>{t('change_password')}</h2>
          </div>

          {pwMsg && (
            <div className={`admin-alert ${pwMsg.type}`}>
              {pwMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {pwMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword}>
            <div className="ad-form-group" style={{ marginBottom: '20px' }}>
              <label>{t('current_password')}</label>
              <div className="admin-input-with-icon">
                <Lock size={16} />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  className="admin-input"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPasswords(!showPasswords)}
                  style={{ position: 'absolute', right: '14px', background: 'none', border: 'none', color: 'var(--ad-text-3)', cursor: 'pointer' }}
                >
                  {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
              <div className="ad-form-group">
                <label>{t('new_password')}</label>
                <div className="admin-input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    className="admin-input"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                </div>
              </div>
              <div className="ad-form-group">
                <label>{t('confirm_password')}</label>
                <div className="admin-input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    className="admin-input"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="ad-btn primary" disabled={pwLoading} style={{ width: '100%', justifyContent: 'center' }}>
              <Lock size={18} />
              {pwLoading ? '...' : t('update_password')}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default AdminProfile;
