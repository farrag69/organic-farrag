import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, Calendar, MapPin, ArrowRight, Banknote, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

const TIME_SLOTS = [
  '8 AM – 11 AM', '11 AM – 12 PM', '12 PM – 2 PM',
  '2 PM – 4 PM', '4 PM – 6 PM', '6 PM – 8 PM'
];

const Cart = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { cartItems, updateQuantity, subtotal, deliveryCharge, total, clearCart } = useCart();
  const { authFetch, isAuthenticated } = useAuth();

  const [selectedTime, setSelectedTime] = useState('11 AM – 12 PM');
  const [selectedDate, setSelectedDate] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAr = i18n.language === 'ar';

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchAddresses = async () => {
      try {
        const res = await authFetch('/api/addresses');
        if (res.ok) {
          const json = await res.json();
          const list = json.data ?? json;
          const addresses = Array.isArray(list) ? list : [];
          setAddresses(addresses);
          const def = addresses.find(a => a.is_default) || addresses[0];
          if (def) setSelectedAddressId(def.id);
        }
      } catch (e) {}
    };
    fetchAddresses();
  }, [authFetch, isAuthenticated]);

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    setError('');

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!selectedAddressId) {
      setError(t('error_address') || 'Please add a delivery address before checking out.');
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          subtotal,
          delivery_charge: deliveryCharge,
          total,
          delivery_time_slot: `${selectedDate || 'Today'}, ${selectedTime}`,
          delivery_location: selectedAddress?.full_address || '',
          payment_method: 'cash',
          items: cartItems.map(item => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
        }),
      });

      const json = await res.json();
      if (!res.ok) throw json;

      const orderData = json.data ?? json;
      clearCart();
      navigate('/order-confirmed', { state: { orderId: orderData.id, timeSlot: `${selectedDate || 'Today'}, ${selectedTime}` } });
    } catch (err) {
      setError(err?.message || t('error_order') || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cart-page page">
      <div className="page-header">
        <h1 className="page-title">{t('cart')}</h1>
        <p className="page-subtitle">{cartItems.length} {t('items_in_cart')}</p>
      </div>

      {error && (
        <div className="cart-error">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="cart-layout">
        <div className="cart-left">
          <div className="cart-card">
            <h2 className="card-title">{t('products')}</h2>
            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <span className="empty-icon">🛒</span>
                <p>{t('cart_empty') || 'Your cart is empty'}</p>
                <button className="browse-btn" onClick={() => navigate('/')}>{t('browse') || 'Browse Products'}</button>
              </div>
            ) : (
              <div className="cart-items">
                {cartItems.map(item => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={isAr && item.name_ar ? item.name_ar : item.name} className="item-img" />
                    <div className="item-details">
                      <h3>{isAr && item.name_ar ? item.name_ar : item.name}</h3>
                      <div className="item-prices">
                        {item.oldPrice && <span className="old">EG {(Number(item.oldPrice) * item.quantity).toFixed(0)}</span>}
                        <span className="current">EG {(Number(item.price) * item.quantity).toFixed(0)}</span>
                      </div>
                    </div>
                    <div className="qty-controls">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                <button className="add-more-btn" onClick={() => navigate('/')}>
                  <Plus size={16} /> {t('add_more') || 'Add More Products'}
                </button>
              </div>
            )}
          </div>

          <div className="cart-card">
            <h2 className="card-title"><Calendar size={18} /> {t('delivery_time')}</h2>
            <div className="date-picker">
              <Calendar size={16} />
              <input
                type="date"
                className="date-input"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="time-grid">
              {TIME_SLOTS.map(slot => (
                <button
                  key={slot}
                  className={`time-btn ${selectedTime === slot ? 'active' : ''}`}
                  onClick={() => setSelectedTime(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="cart-card">
            <div className="card-title-row">
              <h2 className="card-title"><MapPin size={18} /> {t('address')}</h2>
              <button className="change-link" onClick={() => navigate('/addresses')}>{t('manage') || 'Manage'}</button>
            </div>
            {addresses.length === 0 ? (
              <div className="no-address-prompt">
                <AlertCircle size={18} />
                <span>{t('no_addresses')}</span>
                <button className="change-link" onClick={() => navigate('/addresses')}>{t('add_now')}</button>
              </div>
            ) : (
              <div className="address-options">
                {addresses.map(a => (
                  <label key={a.id} className={`address-option ${selectedAddressId === a.id ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="address"
                      value={a.id}
                      checked={selectedAddressId === a.id}
                      onChange={() => setSelectedAddressId(a.id)}
                    />
                    <div className="address-option-body">
                      <strong>{a.label}</strong>
                      <p>{a.full_address}</p>
                    </div>
                    {a.is_default && <span className="default-tag">{t('default')}</span>}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="cart-right">
          <div className="cart-card summary-card">
            <h2 className="card-title">{t('order_summary') || 'Order Summary'}</h2>
            <div className="summary-rows">
              <div className="summary-row">
                <span>{t('subtotal')}</span>
                <span>EG {Number(subtotal).toFixed(0)}</span>
              </div>
              <div className="summary-row">
                <span>{t('delivery_charge')}</span>
                <span>EG {deliveryCharge}</span>
              </div>
              <div className="summary-divider" />
              <div className="summary-row total-row">
                <span>{t('total')}</span>
                <strong>EG {Number(total).toFixed(0)}</strong>
              </div>
            </div>
          </div>

          <div className="cart-card">
            <h2 className="card-title">{t('payment_method')}</h2>
            <div className="cash-only-badge">
              <Banknote size={24} />
              <div>
                <strong>{t('cash_on_delivery')}</strong>
                <p>{t('pay_on_arrival') || 'Pay when your order arrives'}</p>
              </div>
            </div>
          </div>

          <button
            className="checkout-btn"
            disabled={cartItems.length === 0 || loading}
            onClick={handleCheckout}
          >
            {loading ? t('placing_order') : t('checkout')}
            {!loading && <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
