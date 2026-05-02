import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Plus, Pencil, Trash2, X, Tag, Upload, ImageIcon, Calendar, Percent } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const EMPTY = { title: '', description: '', type: 'banner', discount_percentage: '', start_date: '', end_date: '', is_active: true, product_ids: [] };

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
      <label>{t('admin_offer_banner')}</label>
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
            style={{ width: 120, height: 60, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
        ) : (
          <div style={{
            width: 120, height: 60, borderRadius: 8,
            background: 'var(--ad-surface)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <ImageIcon size={24} color="var(--ad-text-3)" />
          </div>
        )}
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--ad-text-1)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Upload size={14} /> {preview ? t('admin_change') : t('admin_upload')}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ad-text-3)', marginTop: 4 }}>Landscape suggested — max 2MB</div>
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp"
          style={{ display: 'none' }} onChange={handleChange} />
      </div>
    </div>
  );
};

const AdminOffers = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [offers, setOffers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [or, pr] = await Promise.all([
      authFetch('/api/admin/offers'),
      authFetch('/api/admin/products'),
    ]);
    const oJson = await or.json();
    const pJson = await pr.json();
    setOffers(oJson.data ?? oJson);
    setProducts(pJson.data ?? pJson);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setImageFile(null); setError(''); setModal('add'); };
  const openEdit = (o) => {
    setForm({
      title: o.title,
      description: o.description || '',
      type: o.type,
      discount_percentage: o.discount_percentage || '',
      start_date: o.start_date ? o.start_date.split('.')[0] : '',
      end_date: o.end_date ? o.end_date.split('.')[0] : '',
      is_active: o.is_active,
      product_ids: o.products?.map(p => p.id) || []
    });
    setImageFile(null);
    setModal({ type: 'edit', id: o.id, existingImage: o.image });
    setError('');
  };

  const save = async () => {
    setSaving(true); setError('');
    try {
      const isEdit = modal?.type === 'edit';
      const url = isEdit ? `/api/admin/offers/${modal.id}` : '/api/admin/offers';

      const res = await authFetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      if (!res.ok) throw await res.json();
      const json = await res.json();
      const saved = json.data ?? json;

      if (imageFile) {
        const fd = new FormData();
        fd.append('image', imageFile);
        const offerId = saved.id || modal?.id;
        const currentToken = localStorage.getItem('organic_auth_token');
        const base = import.meta.env.VITE_API_BASE_URL || '';
        await fetch(`${base}/api/admin/offers/${offerId}/upload`, {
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
      setError(e?.message || Object.values(e?.errors || {})?.[0]?.[0] || 'Failed to save offer.');
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm(t('admin_delete') + '?')) return;
    await authFetch(`/api/admin/offers/${id}`, { method: 'DELETE' });
    setOffers(o => o.filter(x => x.id !== id));
  };

  return (
    <div>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <span className="admin-table-title">{t('admin_offers')} ({offers.length})</span>
          <button className="ad-btn primary" onClick={openAdd}><Plus size={15} /> {t('admin_create_offer')}</button>
        </div>

        {loading ? (
          <div className="admin-loading">{t('loading')}...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>{t('admin_image')}</th><th>{t('name')}</th><th>{t('status')}</th><th>{t('status')}</th><th>{t('admin_joined')}</th><th>{t('admin_actions')}</th></tr>
            </thead>
            <tbody>
              {offers.map(o => (
                <tr key={o.id}>
                  <td>
                    {o.image ? <img src={o.image} alt="" style={{ width: 80, height: 40, objectFit: 'cover', borderRadius: 6 }} /> : <div style={{ width: 80, height: 40, borderRadius: 6, background: 'var(--ad-surface-2)' }} />}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--ad-text-1)' }}>{o.title}</td>
                  <td><span className="ad-badge blue">{t('admin_offer_' + o.type)}</span></td>
                  <td><span className={`ad-badge ${o.is_active ? 'green' : 'gray'}`}>{o.is_active ? t('active') || 'Active' : t('cancel') || 'Paused'}</span></td>
                  <td style={{ fontSize: 11, color: 'var(--ad-text-3)' }}>
                    {o.start_date ? new Date(o.start_date).toLocaleDateString() : 'Always'} – {o.end_date ? new Date(o.end_date).toLocaleDateString() : 'Forever'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="ad-btn ghost icon-only" onClick={() => openEdit(o)}><Pencil size={14} /></button>
                      <button className="ad-btn danger icon-only" onClick={() => remove(o.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="ad-modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="ad-modal">
            <div className="ad-modal-head">
              <span className="ad-modal-title">{modal?.type === 'edit' ? t('admin_edit') : t('admin_create_offer')}</span>
              <button className="ad-btn ghost icon-only" onClick={() => setModal(null)}><X size={16} /></button>
            </div>
            <div className="ad-modal-body">
              {error && <div style={{ background: 'var(--ad-danger-dim)', color: 'var(--ad-danger)', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{error}</div>}

              <ImageUploadField currentImageUrl={modal?.existingImage || ''} onFileChange={setImageFile} />

              <div className="ad-form-group">
                <label>{t('admin_offer_title')}</label>
                <input type="text" value={form.title} onChange={e => setForm(x => ({ ...x, title: e.target.value }))} placeholder={t('admin_offer_title_placeholder')} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="ad-form-group">
                  <label>{t('admin_offer_type')}</label>
                  <select value={form.type} onChange={e => setForm(x => ({ ...x, type: e.target.value }))}>
                    <option value="banner">{t('admin_offer_banner')}</option>
                    <option value="product_discount">{t('admin_offer_product_discount')}</option>
                  </select>
                </div>
                <div className="ad-form-group">
                  <label>{t('admin_discount_percent')}</label>
                  <input type="number" value={form.discount_percentage} onChange={e => setForm(x => ({ ...x, discount_percentage: e.target.value }))} placeholder={t('admin_discount_placeholder')} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="ad-form-group">
                  <label>{t('admin_start_date')}</label>
                  <input type="datetime-local" value={form.start_date} onChange={e => setForm(x => ({ ...x, start_date: e.target.value }))} />
                </div>
                <div className="ad-form-group">
                  <label>{t('admin_end_date')}</label>
                  <input type="datetime-local" value={form.end_date} onChange={e => setForm(x => ({ ...x, end_date: e.target.value }))} />
                </div>
              </div>

              <div className="ad-form-group">
                <label>{t('admin_linked_products')}</label>
                <select multiple value={form.product_ids} style={{ height: 120 }} onChange={e => {
                  const values = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                  setForm(x => ({ ...x, product_ids: values }));
                }}>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <span style={{ fontSize: 11, color: 'var(--ad-text-3)', marginTop: 4 }}>Hold Ctrl/Cmd to select multiple products</span>
              </div>

              <div className="ad-form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(x => ({ ...x, is_active: e.target.checked }))} id="chk-active" />
                <label htmlFor="chk-active" style={{ marginBottom: 0 }}>{t('admin_active_visible')}</label>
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

export default AdminOffers;
