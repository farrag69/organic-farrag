import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Plus, Pencil, Trash2, X, Search, Upload, ImageIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const EMPTY = { name: '', name_ar: '', category_id: '', quantity_unit: 'kg', price: '', old_price: '', description: '', description_ar: '', stock: '' };

const ImageUploadField = ({ currentImageUrl, onFileChange, label = 'Product Image' }) => {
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
      <label>{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        style={{
          border: '2px dashed var(--ad-border)',
          borderRadius: 12,
          padding: 16,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          background: 'var(--ad-surface-2)',
          transition: 'border-color 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--ad-primary)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--ad-border)'}
      >
        {preview ? (
          <img src={preview} alt="Preview"
            style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
        ) : (
          <div style={{
            width: 64, height: 64, borderRadius: 8,
            background: 'var(--ad-surface)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <ImageIcon size={24} color="var(--ad-text-3)" />
          </div>
        )}
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--ad-text-1)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Upload size={14} /> {preview ? t('admin_change') : t('admin_upload')} {t('admin_image')}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ad-text-3)', marginTop: 4 }}>JPEG, PNG, WebP — max 2MB</div>
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp"
          style={{ display: 'none' }} onChange={handleChange} />
      </div>
    </div>
  );
};

const AdminProducts = () => {
  const { authFetch } = useAuth();
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [pr, cr] = await Promise.all([
      authFetch('/api/admin/products'),
      authFetch('/api/admin/categories'),
    ]);
    const pJson = await pr.json();
    const cJson = await cr.json();
    setProducts(pJson.data ?? pJson);
    setCategories(cJson.data ?? cJson);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setImageFile(null); setError(''); setModal('add'); };
  const openEdit = (p) => {
    setForm({
      name: p.name, name_ar: p.name_ar || '', category_id: p.category_id, quantity_unit: p.quantity_unit,
      price: p.price, old_price: p.old_price || '', description: p.description || '', description_ar: p.description_ar || '', stock: p.stock,
    });
    setImageFile(null);
    setModal({ type: 'edit', id: p.id, existingImage: p.image });
    setError('');
  };

  const save = async () => {
    setSaving(true); setError('');
    try {
      const isEdit = modal?.type === 'edit';
      const url = isEdit ? `/api/admin/products/${modal.id}` : '/api/admin/products';

      const res = await authFetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      if (!res.ok) { const d = await res.json(); throw d; }
      const json = await res.json();
      const saved = json.data ?? json;

      if (imageFile) {
        const fd = new FormData();
        fd.append('image', imageFile);
        const productId = saved.id || modal?.id;
        const currentToken = localStorage.getItem('organic_auth_token');
        const base = import.meta.env.VITE_API_BASE_URL || '';
        await fetch(`${base}/api/admin/products/${productId}/upload`, {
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
      setError(e?.message || Object.values(e?.errors || {})?.[0]?.[0] || 'Failed to save product.');
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm(t('admin_delete') + '?')) return;
    await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    setProducts(p => p.filter(x => x.id !== id));
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || (p.name_ar && p.name_ar.includes(search))
  );

  return (
    <div>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <span className="admin-table-title">{t('products')} ({products.length})</span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ad-text-3)' }} />
              <input className="admin-search-input" style={{ paddingLeft: 32 }} placeholder={t('admin_search') + '...'}
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="ad-btn primary" onClick={openAdd}><Plus size={15} /> {t('admin_add')} {t('products')}</button>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">{t('loading')}...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('admin_image')}</th><th>{t('name')}</th><th>{t('category')}</th>
                <th>{t('price')}</th><th>{t('stock')}</th><th>{t('admin_actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    {p.image
                      ? <img className="admin-table-img" src={p.image} alt={p.name} />
                      : <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--ad-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon size={16} color="var(--ad-text-3)" /></div>
                    }
                  </td>
                  <td style={{ color: 'var(--ad-text-1)', fontWeight: 600 }}>
                    <div>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ad-text-3)', fontWeight: 400 }}>{p.name_ar || '—'}</div>
                  </td>
                  <td><span className="ad-badge blue">{p.category?.name || '—'}</span></td>
                  <td style={{ color: 'var(--ad-primary)', fontWeight: 700 }}>EGP {p.price}</td>
                  <td>
                    <span className={`ad-badge ${p.stock > 10 ? 'green' : p.stock > 0 ? 'yellow' : 'red'}`}>
                      {p.stock} {p.quantity_unit}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="ad-btn ghost icon-only" onClick={() => openEdit(p)}><Pencil size={14} /></button>
                      <button className="ad-btn danger icon-only" onClick={() => remove(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}><div className="admin-empty"><p>{t('no_results')}</p></div></td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="ad-modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="ad-modal">
            <div className="ad-modal-head">
              <span className="ad-modal-title">{modal?.type === 'edit' ? t('admin_edit') : t('admin_add')} {t('products')}</span>
              <button className="ad-btn ghost icon-only" onClick={() => setModal(null)}><X size={16} /></button>
            </div>
            <div className="ad-modal-body">
              {error && <div style={{ background: 'var(--ad-danger-dim)', color: 'var(--ad-danger)', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{error}</div>}

              <ImageUploadField
                currentImageUrl={modal?.existingImage || ''}
                onFileChange={setImageFile}
                label={t('admin_image')}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="ad-form-group">
                  <label>{t('admin_name_en')}</label>
                  <input type="text" value={form.name} onChange={e => setForm(x => ({ ...x, name: e.target.value }))} />
                </div>
                <div className="ad-form-group">
                  <label>{t('admin_name_ar')}</label>
                  <input type="text" value={form.name_ar} dir="rtl" onChange={e => setForm(x => ({ ...x, name_ar: e.target.value }))} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div className="ad-form-group">
                  <label>{t('price')} (EGP)</label>
                  <input type="number" value={form.price} onChange={e => setForm(x => ({ ...x, price: e.target.value }))} />
                </div>
                <div className="ad-form-group">
                  <label>{t('old_price') || 'Old Price'}</label>
                  <input type="number" value={form.old_price} onChange={e => setForm(x => ({ ...x, old_price: e.target.value }))} />
                </div>
                <div className="ad-form-group">
                  <label>{t('stock')}</label>
                  <input type="number" value={form.stock} onChange={e => setForm(x => ({ ...x, stock: e.target.value }))} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="ad-form-group">
                  <label>{t('unit')}</label>
                  <input type="text" value={form.quantity_unit} onChange={e => setForm(x => ({ ...x, quantity_unit: e.target.value }))} />
                </div>
                <div className="ad-form-group">
                  <label>{t('category')}</label>
                  <select value={form.category_id} onChange={e => setForm(x => ({ ...x, category_id: e.target.value }))}>
                    <option value="">— {t('admin_search')} —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="ad-form-group">
                <label>{t('admin_desc_en')}</label>
                <textarea rows={2} value={form.description} onChange={e => setForm(x => ({ ...x, description: e.target.value }))} />
              </div>
              <div className="ad-form-group">
                <label>{t('admin_desc_ar')}</label>
                <textarea rows={2} value={form.description_ar} dir="rtl" onChange={e => setForm(x => ({ ...x, description_ar: e.target.value }))} />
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

export default AdminProducts;
