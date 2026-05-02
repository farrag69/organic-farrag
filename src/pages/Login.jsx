import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Phone, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestForTokenWithOptions } from '../firebase';
import './Auth.css';

const Login = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { login, isAuthenticated, isAdmin } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAr = i18n.language === 'ar';

  // Already logged in — redirect to correct home
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token: fcmToken } = await requestForTokenWithOptions({ interactive: true });
      const data = await login(phone, password, fcmToken);
      if (data?.user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err?.message || err?.phone?.[0] || (isAr ? 'رقم الهاتف أو كلمة المرور غير صحيحة.' : 'Invalid phone number or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-header-curve">
        <button className="auth-back" onClick={() => navigate('/')}>
          <ChevronLeft size={24} color="white" style={{ transform: isAr ? 'rotate(180deg)' : 'none' }} />
        </button>
        <h1 className="auth-title">{t('login')}</h1>
        <div className="auth-illustration">
          <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80" alt="Shopping" />
        </div>
      </div>

      <div className="auth-form-container">
        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label>{t('phone_number')}</label>
            <div className="input-icon-wrap">
              <Phone size={16} className="input-icon" />
              <input
                type="tel"
                placeholder="01012345678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>{t('password') || 'Password'}</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-eye"
                onClick={() => setShowPassword(p => !p)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? '...' : t('login')}
          </button>
        </form>

        <p className="auth-footer-text">
          {isAr ? 'ليس لديك حساب؟ ' : 'Don\'t have an account? '}
          <Link to="/register">{t('register')}</Link>
        </p>
        <p className="auth-legal-text">
          {isAr ? 'من خلال المتابعة، فإنك توافق على ' : 'By continuing, you agree to our '}
          <Link to="/terms">{isAr ? 'الشروط والأحكام' : 'Terms & Conditions'}</Link>
          {isAr ? ' و ' : ' and '}
          <Link to="/privacy">{isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}</Link>.
        </p>
      </div>
    </div>
  );
};

export default Login;
