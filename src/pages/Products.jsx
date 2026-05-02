import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Tag } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ProductCard from '../components/ProductCard';
import { useData } from '../context/DataContext';
import './Products.css';

const Products = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  
  const querySearch = searchParams.get('q') || '';
  const queryOfferId = searchParams.get('offer_id');
  const queryDealsOnly = searchParams.get('deals') === 'true';

  const SORT_OPTIONS = [
    { value: 'Newest', label: t('newest') || 'Newest' },
    { value: 'Price: Low to High', label: t('price_low') || 'Price: Low to High' },
    { value: 'Price: High to Low', label: t('price_high') || 'Price: High to Low' },
  ];

  const [search, setSearch] = useState(querySearch);
  const [activeCategory, setActiveCategory] = useState('All');
  const [sort, setSort] = useState('Newest');
  const [showOffersOnly, setShowOffersOnly] = useState(queryDealsOnly || !!queryOfferId);
  const { products, categories, loading } = useData();

  React.useEffect(() => {
    setSearch(querySearch);
    if (queryDealsOnly || queryOfferId) setShowOffersOnly(true);
  }, [querySearch, queryDealsOnly, queryOfferId]);

  const filtered = useMemo(() => {
    return products
      .filter(p => {
        // Category filter
        if (activeCategory !== 'All' && p.category_name !== activeCategory) return false;
        
        // Search filter
        const name = i18n.language === 'ar' && p.name_ar ? p.name_ar : p.name;
        if (search && !name.toLowerCase().includes(search.toLowerCase())) return false;
        
        // Offer/Deals filters
        if (showOffersOnly) {
          if (queryOfferId) {
            // Check if product belongs to this specific offer
            // Note: product.offers should be an array of offer IDs or objects
            const hasOffer = p.offers?.some(o => String(o.id || o) === String(queryOfferId));
            if (!hasOffer) return false;
          } else {
            // General "Deals" filter: has old_price or any offer
            const isDeal = (p.old_price > p.price) || (p.offers && p.offers.length > 0);
            if (!isDeal) return false;
          }
        }
        
        return true;
      });
  }, [products, activeCategory, search, showOffersOnly, queryOfferId, i18n.language]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sort === 'Price: Low to High') return a.price - b.price;
      if (sort === 'Price: High to Low') return b.price - a.price;
      return 0;
    });
  }, [filtered, sort]);

  if (loading) return <div className="page loading">{t('loading')}...</div>;

  const allCats = [{ name: 'All', label: t('all') || 'All' }, ...categories.map(c => ({ 
    name: c.name, 
    label: i18n.language === 'ar' && c.name_ar ? c.name_ar : c.name 
  }))];

  return (
    <div className="products-page page">
      <div className="page-header">
        <h1 className="page-title">{queryOfferId ? t('special_deals') : t('all_products')}</h1>
        <p className="page-subtitle">{sorted.length} {t('products_count')}</p>
      </div>

      {/* ─── Filters ─────────────────────────────────────── */}
      <div className="filters-bar">
        <div className="filter-search">
          <Search size={16} />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="cat-filters">
          {allCats.map(cat => (
            <button
              key={cat.name}
              className={`cat-filter-btn ${activeCategory === cat.name ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.name)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="filter-options">
          <button 
            className={`filter-toggle ${showOffersOnly ? 'active' : ''}`}
            onClick={() => setShowOffersOnly(!showOffersOnly)}
          >
            <Tag size={14} />
            {t('filter_offers')}
          </button>

          <div className="sort-wrap">
            <SlidersHorizontal size={16} />
            <select value={sort} onChange={e => setSort(e.target.value)}>
              {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* ─── Grid ─────────────────────────────────────────── */}
      {sorted.length === 0 ? (
        <div className="no-results">
          <p>{t('no_results')}</p>
          <button className="ad-btn ghost" onClick={() => { setShowOffersOnly(false); setActiveCategory('All'); setSearch(''); }}>
            {i18n.language === 'ar' ? 'مسح التصفية' : 'Clear Filters'}
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {sorted.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  );
};

export default Products;
