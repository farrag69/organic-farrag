import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Phone, Lock, Eye, EyeOff, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestForTokenWithOptions } from '../firebase';
import './Auth.css';

const Register = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { register } = useAuth();
  const isAr = i18n.language === 'ar';

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!acceptTerms) {
      setError(isAr ? 'يجب عليك قبول الشروط والأحكام للتسجيل.' : 'You must accept the Terms and Conditions to register.');
      return;
    }

    if (password !== confirmPassword) {
      setError(isAr ? 'كلمات المرور غير متطابقة.' : 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { token: fcmToken } = await requestForTokenWithOptions({ interactive: true });
      await register(phone, password, firstName, lastName, fcmToken);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err?.message || err?.phone?.[0] || t('error_order'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-header-curve">
        <button className="auth-back" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} color="white" style={{ transform: isAr ? 'rotate(180deg)' : 'none' }} />
        </button>
        <h1 className={`auth-title ${isAr ? 'left-align' : 'right-align'}`}>{t('register')}</h1>
        <div className={`auth-illustration ${isAr ? 'right-align' : 'left-align'}`}>
          <img src="https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&q=80" alt="Groceries" />
        </div>
      </div>

      <div className="auth-form-container">
        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleRegister} className="auth-form">
          <div className="form-row-two">
            <div className="form-group">
              <label>{t('first_name')}</label>
              <div className="input-icon-wrap">
                <User size={16} className="input-icon" />
                <input
                  type="text"
                  placeholder="John"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>{t('last_name')}</label>
              <div className="input-icon-wrap">
                <User size={16} className="input-icon" />
                <input
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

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
                minLength={6}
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

          <div className="form-group">
            <label>{t('confirm_password')}</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <label className="auth-terms-checkbox">
            <input 
              type="checkbox" 
              checked={acceptTerms} 
              onChange={(e) => setAcceptTerms(e.target.checked)} 
              required
            />
            <span>
              {isAr ? 'أوافق على ' : 'I agree to the '}
              <Link to="/terms">{isAr ? 'الشروط والأحكام' : 'Terms & Conditions'}</Link>
              {isAr ? ' و ' : ' and '}
              <Link to="/privacy">{isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}</Link>.
            </span>
          </label>

          <button type="submit" className="auth-submit-btn" disabled={loading || !acceptTerms}>
            {loading ? '...' : t('register')}
          </button>
        </form>

        <p className="auth-footer-text">
          {isAr ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
          <Link to="/login">{t('login')}</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
