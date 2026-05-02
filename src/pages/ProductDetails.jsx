import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Heart, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import './ProductDetails.css';

const ProductDetails = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products, loading } = useData();
  const { user, favorites, toggleFavorite } = useAuth();

  // ALL hooks must be at the top — before any conditional returns
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [added, setAdded] = useState(false);

  if (loading) return <div className="page loading">{t('loading')}...</div>;

  const product = products.find(p => p.id === parseInt(id));

  if (!product) {
    return <div className="page" style={{ padding: '100px 20px', textAlign: 'center' }}>Product not found</div>;
  }

  const related = products.filter(p => p.id !== product.id && p.category_name === product.category_name).slice(0, 4);

  const liked = favorites?.includes(product.id);
  const isAr = i18n.language === 'ar';
  const name = isAr && product.name_ar ? product.name_ar : product.name;
  const description = isAr && product.description_ar ? product.description_ar : product.description;
  const categoryName = product.category && typeof product.category === 'object'
    ? (isAr && product.category.name_ar ? product.category.name_ar : product.category.name)
    : (product.category_name || product.category || '');

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleFavorite = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFavorite(product.id);
  };

  return (
    <div className="details-page page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button onClick={() => navigate(-1)} className="breadcrumb-back">
          <ChevronLeft size={18} /> {t('back') || 'Back'}
        </button>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-cat">{categoryName}</span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">{name}</span>
      </div>

      {/* ─── Main Detail Section ──────────────────────────── */}
      <div className="details-grid">

          {/* Image Panel */}
        <div className="image-panel">
          <div className="image-main-wrap">
            <img src={product.image} alt={name} />
            <button
              className={`fav-btn-detail ${liked ? 'liked' : ''}`}
              onClick={handleFavorite}
            >
              <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Info Panel */}
        <div className="info-panel">
          <div className="detail-category">{categoryName}</div>
          <h1 className="detail-title">{name}</h1>

          {/* Price */}
          <div className="price-row">
            <span className="price-main">EG {Number(product.price).toFixed(2)}</span>
            <span className="price-unit">/ {product.unit}</span>
            {product.oldPrice && (
              <span className="price-old">EG {Number(product.oldPrice).toFixed(2)}</span>
            )}
            {product.oldPrice && (
              <span className="discount-badge">
                -{Math.round(((Number(product.oldPrice) - Number(product.price)) / Number(product.oldPrice)) * 100)}%
              </span>
            )}
          </div>

          {/* Tabs */}
          <div className="tabs">
            {['description', 'nutrition'].map(tab => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'description' ? t('description') : t('nutrition') || 'Nutrition Facts'}
              </button>
            ))}
          </div>
          <div className="tab-body">
            {activeTab === 'description' ? <p>{description}</p> : <p>{product.nutrition}</p>}
          </div>

          {/* Quantity + Add */}
          <div className="action-row">
            <div className="qty-wrap">
              <button
                className="qty-btn-detail"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus size={18} />
              </button>
              <span className="qty-num">{quantity}</span>
              <button
                className="qty-btn-detail"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus size={18} />
              </button>
            </div>
            <button
              className={`add-cart-detail-btn ${added ? 'added' : ''}`}
              onClick={handleAdd}
            >
              <ShoppingCart size={20} />
              {added ? t('added_to_cart') : t('add_to_cart')}
            </button>
          </div>

          {/* Total */}
          <div className="total-line">
            <span>{t('total')}</span>
            <strong>EG {(Number(product.price) * quantity).toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {/* ─── Related Products ──────────────────────────────── */}
      <section className="section" style={{ marginTop: '48px' }}>
        <div className="section-head">
          <h2 className="section-title">{t('related_products') || 'Related Products'}</h2>
        </div>
        <div className="related-grid">
          {related.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
