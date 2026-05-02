import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { requestForTokenWithOptions } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const TOKEN_KEY = 'organic_auth_token';
const FCM_KEY = 'organic_fcm_token';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const getUrl = (path) => `${API_BASE}${path}`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [notificationPromptOpen, setNotificationPromptOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  // Helper: authed fetch — automatically attaches Bearer token
  const authFetch = useCallback((url, options = {}) => {
    const currentToken = localStorage.getItem(TOKEN_KEY);
    const fullUrl = url.startsWith('/') ? getUrl(url) : url;
    return fetch(fullUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
        ...(options.headers || {}),
      },
    });
  }, []);

  // Register FCM Token
  const persistFcmToken = useCallback(async (fcmToken) => {
    if (!fcmToken) return false;
    localStorage.setItem(FCM_KEY, fcmToken);
    await authFetch('/api/user', {
      method: 'PATCH',
      body: JSON.stringify({ fcm_token: fcmToken })
    });
    return true;
  }, [authFetch]);

  const syncFcmToken = useCallback(async ({ interactive = false, openPromptOnFailure = true } = {}) => {
    try {
      const result = await requestForTokenWithOptions({ interactive });
      setNotificationPermission(result.permission);
      if (result.token) {
        await persistFcmToken(result.token);
        setNotificationPromptOpen(false);
        return result.token;
      }

      if (openPromptOnFailure && localStorage.getItem(TOKEN_KEY) && result.supported && result.permission !== 'granted') {
        setNotificationPromptOpen(true);
      }
    } catch (e) {}
    return null;
  }, [persistFcmToken]);

  const loadFavorites = useCallback(async () => {
    try {
      const res = await authFetch('/api/favorites');
      if (res.ok) {
        const json = await res.json();
        const list = json.data ?? json;
        setFavorites(Array.isArray(list) ? list.map(f => f.id) : []);
      }
    } catch (e) { }
  }, [authFetch]);

  // Verify stored token and fetch current user on boot
  useEffect(() => {
    const verifyToken = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(getUrl('/api/user'), {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${storedToken}`,
          },
        });
        if (res.ok) {
          const json = await res.json();
          const userData = json.data ?? json;
          setUser(userData);
          setToken(storedToken);
          if (userData.language) {
            import('../i18n').then(m => m.default.changeLanguage(userData.language));
          }
          await loadFavorites();
          syncFcmToken({ interactive: false, openPromptOnFailure: true });
        } else {
          // Token is invalid/expired — clear it
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
          setFavorites([]);
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    };
    verifyToken();
  }, [loadFavorites, syncFcmToken]);

  useEffect(() => {
    if (!user) {
      setNotificationPromptOpen(false);
      return;
    }

    const retrySync = () => {
      syncFcmToken({ interactive: false, openPromptOnFailure: true });
    };

    window.addEventListener('focus', retrySync);
    document.addEventListener('visibilitychange', retrySync);

    return () => {
      window.removeEventListener('focus', retrySync);
      document.removeEventListener('visibilitychange', retrySync);
    };
  }, [user, syncFcmToken]);

  const toggleFavorite = async (productIdOrObject) => {
    if (!user) return false;
    const productId = typeof productIdOrObject === 'object' ? productIdOrObject.id : productIdOrObject;
    try {
      const res = await authFetch('/api/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({ product_id: productId })
      });
      if (res.ok) {
        const json = await res.json();
        const inner = json.data ?? json;
        if (inner.status === 'added') {
          setFavorites(prev => [...prev, productId]);
          return true;
        } else {
          setFavorites(prev => prev.filter(id => id !== productId));
          return false;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return favorites.includes(productId);
  };

  const register = async (phone, password, firstName = null, lastName = null, fcmToken = null) => {
    const res = await fetch(getUrl('/api/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        phone,
        password,
        first_name: firstName,
        last_name: lastName,
        name: [firstName, lastName].filter(Boolean).join(' ') || null,
        fcm_token: fcmToken,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw json;
    // API wraps response: { success, message, data: { user, token } }
    const inner = json.data ?? json;
    const userData = inner.user?.data ?? inner.user ?? (inner.id ? inner : null);
    const authToken = inner.token ?? json.token;

    localStorage.setItem(TOKEN_KEY, authToken);
    setToken(authToken);
    setUser(userData);
    setTimeout(() => syncFcmToken({ interactive: false, openPromptOnFailure: true }), 200);
    return { ...inner, user: userData, token: authToken };
  };

  const login = async (phone, password, fcmToken = null) => {
    const res = await fetch(getUrl('/api/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ phone, password, fcm_token: fcmToken }),
    });
    const json = await res.json();
    if (!res.ok) throw json;
    // API wraps response: { success, message, data: { user, token } }
    const inner = json.data ?? json;
    const userData = inner.user?.data ?? inner.user ?? (inner.id ? inner : null);
    const authToken = inner.token ?? json.token;

    localStorage.setItem(TOKEN_KEY, authToken);
    setToken(authToken);
    setUser(userData);
    setTimeout(() => syncFcmToken({ interactive: false, openPromptOnFailure: true }), 200);
    return { ...inner, user: userData, token: authToken };
  };

  const enableNotifications = useCallback(async () => {
    return syncFcmToken({ interactive: true, openPromptOnFailure: true });
  }, [syncFcmToken]);

  const dismissNotificationPrompt = useCallback(() => {
    setNotificationPromptOpen(false);
  }, []);

  const uploadAvatar = async (file) => {
    if (!user) return false;
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const currentToken = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(getUrl('/api/user/avatar'), {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
        },
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        const inner = json.data ?? json;
        const userData = inner.user?.data ?? inner.user;
        if (userData) {
          setUser(userData);
          return true;
        }
      }
    } catch (e) {
      console.error('Failed to upload avatar', e);
    }
    return false;
  };

  const removeAvatar = async () => {
    if (!user) return false;
    try {
      const res = await authFetch('/api/user/avatar', { method: 'DELETE' });
      if (res.ok) {
        const json = await res.json();
        const inner = json.data ?? json;
        const userData = inner.user?.data ?? inner.user;
        if (userData) {
          setUser(userData);
          return true;
        }
      }
    } catch (e) {
      console.error('Failed to remove avatar', e);
    }
    return false;
  };

  const logout = async () => {
    try {
      const fcmToken = localStorage.getItem(FCM_KEY);
      await authFetch('/api/logout', { 
        method: 'POST',
        body: JSON.stringify({ fcm_token: fcmToken })
      });
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(FCM_KEY);
      setToken(null);
      setUser(null);
    }
  };

  const logoutAll = async () => {
    try {
      await authFetch('/api/logout-all', { method: 'POST' });
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(FCM_KEY);
      setToken(null);
      setUser(null);
    }
  };

  const hasAdminAccess = ['admin', 'product_manager', 'order_admin', 'offers_manager'].includes(user?.role);

  return (
    <AuthContext.Provider value={{ 
      user, setUser, token, loading, isAuthenticated: !!user, isAdmin: hasAdminAccess, 
      login, register, logout, logoutAll, authFetch, favorites, toggleFavorite, uploadAvatar, removeAvatar,
      notificationPromptOpen, notificationPermission, enableNotifications, dismissNotificationPrompt
    }}>
      {children}
    </AuthContext.Provider>
  );
};
