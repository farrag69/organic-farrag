import React, { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../components/ProductCard';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const { t, i18n } = useTranslation();
  const [activeBanner, setActiveBanner] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');
  const [offers, setOffers] = useState([]);
  const navigate = useNavigate();
  const { products, categories, loading } = useData();
  const { authFetch } = useAuth();

  const isAr = i18n.language === 'ar';

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await authFetch('/api/offers');
        if (res.ok) {
          const json = await res.json();
          setOffers(json.data ?? json);
        }
      } catch (e) {}
    };
    fetchOffers();
  }, [authFetch]);

  // Auto-scroll banners
  useEffect(() => {
    if (offers.length <= 1) return;
    
    const interval = setInterval(() => {
      setActiveBanner(prev => (prev + 1) % offers.length);
    }, 5000); // 5 seconds

    return () => clearInterval(interval);
  }, [offers.length]);

  if (loading) return <div className="page loading">{t('loading')}...</div>;

  const allCategory = [{ id: 0, name: 'All', label: t('all') }, ...categories.map(c => ({
    ...c,
    label: isAr && c.name_ar ? c.name_ar : c.name
  }))];

  const filtered = activeCategory === 'All'
    ? products
    : products.filter(p => p.category_name === activeCategory);

  const displayBanners = offers.filter(o => o.type === 'banner' || o.image).map(o => {
    const offerTitle = isAr && o.title_ar ? o.title_ar : o.title;
    const offerDesc = isAr && o.description_ar ? o.description_ar : o.description;
    return {
      title: t('limited_offer') || 'Limited Offer',
      highlight: o.discount_percentage ? (isAr ? `خصم ${o.discount_percentage}%` : `${o.discount_percentage}% OFF`) : offerTitle,
      sub: offerDesc || offerTitle,
      cta: t('check_deals') || 'Check Deals',
      bg: 'linear-gradient(135deg, #4CAF7D 0%, #2D7A52 100%)',
      img: o.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600',
      path: `/products?offer_id=${o.id}`
    };
  });

  return (
    <div className="home-page page">

      {/* ─── Hero Banner ─────────────────────────────────────── */}
      {displayBanners.length > 0 && (
        <section className="hero-section section">
          <div className="hero-banner" style={{ background: displayBanners[activeBanner]?.bg }}>
            <div className="hero-text" key={`text-${activeBanner}`}>
              <p className="hero-label">{displayBanners[activeBanner]?.title}</p>
              <h1 className="hero-heading">{displayBanners[activeBanner]?.highlight}</h1>
              <p className="hero-sub">{displayBanners[activeBanner]?.sub}</p>
              <button className="hero-btn" onClick={() => navigate(displayBanners[activeBanner]?.path)}>
                {displayBanners[activeBanner]?.cta} <ChevronRight size={16} />
              </button>
            </div>
            <div className="hero-img-wrap">
              <img src={displayBanners[activeBanner]?.img} alt="banner" key={`img-${activeBanner}`} />
            </div>
          </div>
          <div className="banner-dots">
            {displayBanners.map((_, i) => (
              <button
                key={i}
                className={`dot ${i === activeBanner ? 'active' : ''}`}
                onClick={() => setActiveBanner(i)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ─── Categories ─────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">{t('categories')}</h2>
          <button className="see-all-btn" onClick={() => navigate('/products')}>{t('see_all') || 'See all'}</button>
        </div>
        <div className="categories-bar">
          {allCategory.map(cat => (
            <button
              key={cat.id}
              className={`cat-chip ${activeCategory === cat.name ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.name)}
            >
              {cat.icon && (
                <img src={cat.icon} alt={cat.label} className="cat-img" />
              )}
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* ─── Special Deals ───────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">{t('special_deals')}</h2>
          <button className="see-all-btn" onClick={() => navigate('/products?deals=true')}>{t('see_all') || 'See all'}</button>
        </div>
        <div className="deals-grid">
          {products.filter(p => (p.oldPrice > p.price) || (p.offers?.length > 0)).slice(0, 4).map(product => {
            const pName = isAr && product.name_ar ? product.name_ar : product.name;
            const discount = product.oldPrice ? Math.round(((Number(product.oldPrice) - Number(product.price)) / Number(product.oldPrice)) * 100) : null;
            return (
              <div key={product.id} className="deal-card" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                <img src={product.image} alt={pName} />
                {discount && <div className="deal-badge">-{discount}%</div>}
                <div className="deal-info">
                  <span>{pName}</span>
                  <div className="deal-pricing">
                    <strong>EG {product.price}</strong>
                    {product.oldPrice && Number(product.oldPrice) > Number(product.price) && (
                      <span className="deal-old-price">EG {product.oldPrice}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {products.filter(p => (p.oldPrice > p.price) || (p.offers?.length > 0)).length === 0 && (
             <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '20px', color: 'var(--text-3)' }}>{t('no_deals') || 'No deals at the moment.'}</div>
          )}
        </div>
      </section>

      {/* ─── All Products ────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">{t('all_products')}</h2>
          <button className="see-all-btn" onClick={() => navigate('/products')}>{t('see_all') || 'See all'}</button>
        </div>
        <div className="products-grid">
          {filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
