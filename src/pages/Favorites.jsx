import React from 'react';
import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../components/ProductCard';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import './Favorites.css';

const Favorites = () => {
  const { t, i18n } = useTranslation();
  const { products, loading: dataLoading } = useData();
  const { favorites: favoriteIds, loading: authLoading } = useAuth();

  if (dataLoading || authLoading) return <div className="page loading">{t('loading')}...</div>;

  const favoriteProducts = products.filter(p => favoriteIds?.includes(p.id));

  return (
    <div className="favorites-page page">
      <div className="page-header">
        <h1 className="page-title">{t('favorites')}</h1>
        <p className="page-subtitle">{favoriteProducts.length} {t('products_count')}</p>
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="empty-state">
          <Heart size={64} strokeWidth={1} color="var(--border)" />
          <h3>{t('no_favorites')}</h3>
          <p>{i18n.language === 'ar' ? 'أضف المنتجات التي تحبها بالضغط على أيقونة القلب في أي منتج.' : 'Add items you love by tapping the heart icon on any product.'}</p>
        </div>
      ) : (
        <div className="products-grid">
          {favoriteProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
