import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading, authFetch } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;


    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          authFetch('/api/products'),
          authFetch('/api/categories'),
        ]);

        if (!productsRes.ok || !categoriesRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const productsJson = await productsRes.json();
        const categoriesJson = await categoriesRes.json();

        const productsRaw = productsJson.data ?? productsJson;
        const categoriesRaw = categoriesJson.data ?? categoriesJson;

        // Normalize to camelCase to match existing component usage
        const formattedProducts = (Array.isArray(productsRaw) ? productsRaw : []).map(p => ({
          ...p,
          oldPrice: p.old_price,
          unit: p.quantity_unit,
          // Keep the full category object so ProductCard can resolve name_ar
          category: p.category ?? null,
          // Also keep a flat English name for backward-compat filters
          category_name: p.category ? p.category.name : null,
        }));

        setProducts(formattedProducts);
        setCategories(Array.isArray(categoriesRaw) ? categoriesRaw : []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, authLoading, authFetch]);

  return (
    <DataContext.Provider value={{ products, categories, loading }}>
      {children}
    </DataContext.Provider>
  );
};
