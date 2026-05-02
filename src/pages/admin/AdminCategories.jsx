import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Plus, Pencil, Trash2, X, Tag, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const EMPTY = { name: '', name_ar: '' };

const ImageUploadField = ({ currentImageUrl, onFileChange }) => {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(currentImageUrl || null);

  useEffect(() => {
    setPreview(currentImageUrl || null);
  }, [currentImageUrl]);

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onFileChange(file);
  };

  return (
    <div className="ad-form-group">
      <label>{t('category')} {t('admin_image')}</label>
      <div
        onClick={() => inputRef.current?.click()}
        style={{
          border: '2px dashed var(--ad-border)', borderRadius: 12, padding: 16,
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16,
          background: 'var(--ad-surface-2)', transition: 'border-color 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--ad-primary)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--ad-border)'}
      >
        {preview ? (
          <img src={preview} alt="Preview"
            style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
        ) : (
          <div style={{
            width: 56, height: 56, borderRadius: 8,
            background: 'var(--ad-surface)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <Tag size={22} color="var(--ad-text-3)" />
          </div>
        )}
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--ad-text-1)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Upload size={14} /> {preview ? t('admin_change') : t('admin_upload')}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ad-text-3)', marginTop: 4 }}>JPEG, PNG, WebP — max 2MB</div>
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp"
          style={{ display: 'none' }} onChange={handleChange} />
      </div>
    </div>
  );
};

const AdminCategories = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [iconFile, setIconFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await authFetch('/api/admin/categories');
    const json = await res.json();
    setCategories(json.data ?? json);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setIconFile(null); setError(''); setModal('add'); };
  const openEdit = (c) => {
    setForm({ name: c.name, name_ar: c.name_ar || '' });
    setIconFile(null);
    setModal({ type: 'edit', id: c.id, existingIcon: c.icon });
    setError('');
  };

  const save = async () => {
    setSaving(true); setError('');
    try {
      const isEdit = modal?.type === 'edit';
      const url = isEdit ? `/api/admin/categories/${modal.id}` : '/api/admin/categories';

      // Step 1: Save text fields as JSON
      const res = await authFetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      if (!res.ok) throw await res.json();
      const json = await res.json();
      const saved = json.data ?? json;

      // Step 2: Upload icon if selected
      if (iconFile) {
        const fd = new FormData();
        fd.append('icon', iconFile);
        const categoryId = saved.id || modal?.id;
        const currentToken = localStorage.getItem('organic_auth_token');
        const base = import.meta.env.VITE_API_BASE_URL || '';
        await fetch(`${base}/api/admin/categories/${categoryId}/upload`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
          },
          body: fd,
        });
      }

      await load();
      setModal(null);
    } catch (e) {
      setError(e?.message || Object.values(e?.errors || {})?.[0]?.[0] || 'Failed to save.');
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm(t('admin_delete') + '?')) return;
    await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    setCategories(c => c.filter(x => x.id !== id));
  };

  return (
    <div>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <span className="admin-table-title">{t('categories')} ({categories.length})</span>
          <button className="ad-btn primary" onClick={openAdd}><Plus size={15} /> {t('admin_add')} {t('category')}</button>
        </div>
        {loading ? (
          <div className="admin-loading">{t('loading')}...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>{t('admin_image')}</th><th>{t('name')} (En)</th><th>{t('name')} (Ar)</th><th>{t('products')}</th><th>{t('admin_actions')}</th></tr>
            </thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td>
                    {c.icon
                      ? <img className="admin-table-img" src={c.icon} alt={c.name} />
                      : <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--ad-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tag size={16} color="var(--ad-text-3)" /></div>
                    }
                  </td>
                  <td style={{ color: 'var(--ad-text-1)', fontWeight: 600 }}>{c.name}</td>
                  <td>{c.name_ar || '—'}</td>
                  <td><span className="ad-badge blue">{c.products_count ?? 0} {t('products')}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="ad-btn ghost icon-only" onClick={() => openEdit(c)}><Pencil size={14} /></button>
                      <button className="ad-btn danger icon-only" onClick={() => remove(c.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!categories.length && <tr><td colSpan={5}><div className="admin-empty"><p>{t('no_results')}</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="ad-modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="ad-modal">
            <div className="ad-modal-head">
              <span className="ad-modal-title">{modal?.type === 'edit' ? t('admin_edit') : t('admin_add')} {t('category')}</span>
              <button className="ad-btn ghost icon-only" onClick={() => setModal(null)}><X size={16} /></button>
            </div>
            <div className="ad-modal-body">
              {error && <div style={{ background: 'var(--ad-danger-dim)', color: 'var(--ad-danger)', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{error}</div>}

              <ImageUploadField
                currentImageUrl={modal?.existingIcon || ''}
                onFileChange={setIconFile}
              />
              <div className="ad-form-group">
                <label>{t('admin_name_en')}</label>
                <input type="text" value={form.name}
                  onChange={e => setForm(x => ({ ...x, name: e.target.value }))}
                  placeholder="e.g. Vegetables" />
              </div>
              <div className="ad-form-group">
                <label>{t('admin_name_ar')}</label>
                <input type="text" value={form.name_ar} dir="rtl"
                  onChange={e => setForm(x => ({ ...x, name_ar: e.target.value }))}
                  placeholder="مثلاً الخضروات" />
              </div>
            </div>
            <div className="ad-modal-foot">
              <button className="ad-btn ghost" onClick={() => setModal(null)}>{t('cancel')}</button>
              <button className="ad-btn primary" onClick={save} disabled={saving}>
                {saving ? t('admin_saving') : t('save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
