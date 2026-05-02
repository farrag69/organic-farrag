import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Home, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './OrderConfirmed.css';

const OrderConfirmed = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId;
  const timeSlot = location.state?.timeSlot || 'Today, 11 AM – 12 PM';

  return (
    <div className="order-confirmed-page page">
      <div className="confirmation-card">
        <div className="success-icon-wrap">
          <CheckCircle size={64} className="success-icon" />
        </div>

        <h1 className="success-title">Order Confirmed!</h1>
        <p className="success-message">
          Your order has been placed successfully.<br/>
          We will contact you to confirm the delivery.
        </p>

        <div className="order-details-box">
          {orderId && (
            <div className="detail-row">
              <span>Order Number</span>
              <strong>#ORG-{orderId}</strong>
            </div>
          )}
          <div className="detail-row">
            <span>Expected Delivery</span>
            <strong>{timeSlot}</strong>
          </div>
          <div className="detail-row">
            <span>Payment</span>
            <strong>Cash on Delivery 💵</strong>
          </div>
        </div>

        <div className="action-buttons">
          <button className="primary-action" onClick={() => navigate('/profile', { state: { tab: 'My Requests' } })}>
            <ShoppingBag size={18} />
            My Orders
          </button>
          <button className="secondary-action" onClick={() => navigate('/')}>
            <Home size={18} />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmed;
