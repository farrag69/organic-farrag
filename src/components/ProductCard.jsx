import React, { useState } from 'react';
import { Plus, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const { user, favorites, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const liked = favorites?.includes(product.id);
  const isAr = i18n.language === 'ar';
  const name = isAr && product.name_ar ? product.name_ar : product.name;
  const discount = product.oldPrice ? Math.round(((Number(product.oldPrice) - Number(product.price)) / Number(product.oldPrice)) * 100) : null;
  
  // Handle category translation if it's an object or string
  let categoryName = product.category_name || (typeof product.category === 'string' ? product.category : '');
  if (product.category && typeof product.category === 'object') {
    categoryName = isAr && product.category.name_ar ? product.category.name_ar : product.category.name;
  }

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleFavorite = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFavorite(product.id);
  };

  return (
    <div className="product-card">
      <button
        className={`favorite-btn ${liked ? 'liked' : ''}`}
        onClick={handleFavorite}
      >
        <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
      </button>

      <Link to={`/product/${product.id}`} className="product-link">
        <div className="product-image-wrap">
          <img src={product.image} alt={name} loading="lazy" />
          {discount > 0 && <div className="product-badge">-{discount}%</div>}
        </div>
        <div className="product-info">
          {categoryName && (
            <span className="product-category">{categoryName}</span>
          )}
          <h3 className="product-name">{name}</h3>
          <div className="product-pricing">
            <span className="product-price">EG {Number(product.price).toFixed(2)}</span>
            {product.oldPrice && Number(product.oldPrice) > Number(product.price) && (
              <span className="product-old-price">EG {Number(product.oldPrice).toFixed(2)}</span>
            )}
            <span className="product-unit">/{product.unit}</span>
          </div>
        </div>
      </Link>

      <button className={`add-to-cart-btn ${added ? 'added' : ''}`} onClick={handleAdd}>
        <Plus size={18} />
        <span>{added ? t('added') : t('add_to_cart')}</span>
      </button>
    </div>
  );
};

export default ProductCard;
