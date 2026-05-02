import React, { useState, useEffect } from 'react';
import { Settings, Save, ShieldCheck, FileText, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const AdminSettings = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    privacy_policy: '',
    terms_of_service: ''
  });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    authFetch('/api/settings/legal')
      .then(r => r.json())
      .then(json => {
        if (json.data) {
          setSettings({
            privacy_policy: json.data.privacy_policy || '',
            terms_of_service: json.data.terms_of_service || ''
          });
        }
      })
      .finally(() => setLoading(false));
  }, [authFetch]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await authFetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: [
            { key: 'privacy_policy', value: settings.privacy_policy },
            { key: 'terms_of_service', value: settings.terms_of_service }
          ]
        })
      });

      if (response.ok) {
        setMessage({ type: 'success', text: t('settings_updated') || 'Settings updated successfully' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update settings' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-loading">{t('loading')}...</div>;

  return (
    <div className="admin-settings-page">
      <div className="admin-page-header">
        <div className="admin-page-title-wrap">
          <Settings className="admin-page-title-icon" size={24} />
          <h2 className="admin-page-title">{t('app_settings') || 'App Settings'}</h2>
        </div>
      </div>

      {message && (
        <div className={`admin-message ${message.type}`} style={{ marginBottom: 20 }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="admin-card" style={{ maxWidth: 800 }}>
        <div className="admin-form-section">
          <div className="admin-form-section-header">
            <ShieldCheck size={18} />
            <h4>{t('privacy_policy')}</h4>
          </div>
          <div className="admin-field">
            <label className="admin-label">{t('content')}</label>
            <textarea
              className="admin-input"
              style={{ minHeight: 250, lineHeight: 1.6, padding: 16 }}
              value={settings.privacy_policy}
              onChange={e => setSettings({ ...settings, privacy_policy: e.target.value })}
              placeholder="Enter Privacy Policy content..."
            />
          </div>
        </div>

        <div className="admin-form-section" style={{ marginTop: 40 }}>
          <div className="admin-form-section-header">
            <FileText size={18} />
            <h4>{t('terms_of_service')}</h4>
          </div>
          <div className="admin-field">
            <label className="admin-label">{t('content')}</label>
            <textarea
              className="admin-input"
              style={{ minHeight: 250, lineHeight: 1.6, padding: 16 }}
              value={settings.terms_of_service}
              onChange={e => setSettings({ ...settings, terms_of_service: e.target.value })}
              placeholder="Enter Terms of Service content..."
            />
          </div>
        </div>

        <div className="admin-form-actions" style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--ad-border)' }}>
          <button type="submit" className="admin-btn primary" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            {saving ? t('saving') : t('save_changes')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
