import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, Home, Briefcase, Navigation, ChevronLeft, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Addresses.css';

// Fix leaflet default icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LABEL_ICONS = {
  home: Home,
  work: Briefcase,
};

const LocationPicker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return position ? <Marker position={position} /> : null;
};

const MapUpdater = ({ center }) => {
  const map = useMapEvents({});
  useEffect(() => {
    if (center) map.flyTo(center, 15);
  }, [center, map]);
  return null;
};

const Addresses = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { authFetch } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null); 
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [label, setLabel] = useState('Home');
  const [fullAddress, setFullAddress] = useState('');
  const [city, setCity] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [position, setPosition] = useState(null); 
  const isAr = i18n.language === 'ar';

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/addresses');
      if (res.ok) {
        const json = await res.json();
        setAddresses(json.data ?? json);
      }
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetchAddresses(); }, [authFetch]);

  const openAddModal = () => {
    setEditTarget(null);
    setLabel('Home'); setFullAddress(''); setCity(''); setIsDefault(false); setPosition(null);
    setError('');
    setShowModal(true);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.warn('Geolocation error or denied:', err)
      );
    }
  };

  const openEditModal = (address) => {
    setEditTarget(address);
    setLabel(address.label);
    setFullAddress(address.full_address);
    setCity(address.city || '');
    setIsDefault(address.is_default);
    setPosition(address.latitude && address.longitude ? [parseFloat(address.latitude), parseFloat(address.longitude)] : null);
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!fullAddress.trim()) { setError(t('error_address')); return; }
    setSaving(true);
    setError('');
    try {
      const body = { 
        label, 
        full_address: fullAddress, 
        city, 
        is_default: isDefault,
        latitude: position ? position[0] : null,
        longitude: position ? position[1] : null
      };
      const res = editTarget
        ? await authFetch(`/api/addresses/${editTarget.id}`, { method: 'PUT', body: JSON.stringify(body) })
        : await authFetch('/api/addresses', { method: 'POST', body: JSON.stringify(body) });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.message || 'Failed to save address.');
      }
      await fetchAddresses();
      setShowModal(false);
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('delete_address_confirm') || 'Delete this address?')) return;
    try {
      await authFetch(`/api/addresses/${id}`, { method: 'DELETE' });
      setAddresses(prev => prev.filter(a => a.id !== id));
    } catch (e) {}
  };

  const handleSetDefault = async (address) => {
    try {
      await authFetch(`/api/addresses/${address.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...address, is_default: true }),
      });
      await fetchAddresses();
    } catch (e) {}
  };

  const getLabelIcon = (lbl) => {
    const Icon = LABEL_ICONS[lbl.toLowerCase()] || Navigation;
    return <Icon size={18} />;
  };

  return (
    <div className="addresses-page page">
      <div className="page-header-with-back">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} style={{ transform: i18n.language === 'ar' ? 'rotate(180deg)' : 'none' }} />
        </button>
        <div>
          <h1 className="page-title">{t('manage_addresses')}</h1>
          <p className="page-subtitle">{t('manage_account')}</p>
        </div>
      </div>

      {loading ? (
        <div className="addresses-loading">{t('loading')}...</div>
      ) : (
        <div className="addresses-grid">
          {addresses.map(address => (
            <div key={address.id} className={`address-card ${address.is_default ? 'default' : ''}`}>
              <div className="address-card-header">
                <div className="address-type">
                  {getLabelIcon(address.label)}
                  <span>{address.label}</span>
                </div>
                {address.is_default && <span className="default-badge">{t('default')}</span>}
              </div>

              <div className="address-card-body">
                <p className="address-text">{address.full_address}</p>
                {address.city && <p className="address-city">{address.city}</p>}
              </div>

              <div className="address-card-actions">
                <button className="action-link edit" onClick={() => openEditModal(address)}>{t('manage')}</button>
                {!address.is_default && (
                  <button className="action-link default-btn" onClick={() => handleSetDefault(address)}>
                    <Star size={14} /> {t('set_as_default')}
                  </button>
                )}
                <button className="action-link delete" onClick={() => handleDelete(address.id)}>
                  <Trash2 size={14} /> {t('cancel')}
                </button>
              </div>
            </div>
          ))}

          <button className="add-new-card" onClick={openAddModal}>
            <div className="add-icon-wrap"><Plus size={24} /></div>
            <span>{t('add_new_address')}</span>
          </button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">{editTarget ? t('manage') : t('add_new_address')}</h2>

            {error && <div className="modal-error">{error}</div>}

            <form className="modal-form" onSubmit={handleSave}>
              <div className="form-group">
                <label>{t('label')}</label>
                <div className="label-chips">
                  {['Home', 'Work', 'Other'].map(l => (
                    <button
                      key={l}
                      type="button"
                      className={`chip ${label === l ? 'active' : ''}`}
                      onClick={() => setLabel(l)}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>{t('full_address')} *</label>
                <textarea
                  className="form-input"
                  placeholder="e.g. Building name, Street, Apartment number"
                  rows="3"
                  value={fullAddress}
                  onChange={e => setFullAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('city')}</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Cairo"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>{t('address')}</label>
                <div className="map-container-wrap">
                  <MapContainer 
                    center={position || [30.0444, 31.2357]} 
                    zoom={13} 
                    scrollWheelZoom={true} 
                    style={{ height: '200px', width: '100%', borderRadius: '12px', zIndex: 1 }}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapUpdater center={position} />
                    <LocationPicker position={position} setPosition={setPosition} />
                  </MapContainer>
                  <small className="field-note">{isAr ? 'اضغط على الخريطة لتحديد موقعك بدقة.' : 'Tap on the map to pin your exact location.'}</small>
                </div>
              </div>

              <label className="default-checkbox">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={e => setIsDefault(e.target.checked)}
                />
                {t('set_as_default')}
              </label>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>{t('cancel')}</button>
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? '...' : t('save_changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Addresses;
