import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import { Mail, Landmark, KeyRound, ArrowLeft } from 'lucide-react';
import '../styles/auth.css';

export const ForgotPassword: React.FC = () => {
  const { resetPassword } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!email) {
      setError('Email is required');
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Invalid email address');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await resetPassword(email);
      showToast('Password reset link sent to your email.', 'success');
      setEmail('');
    } catch (err: any) {
      console.error(err);
      if (err.message === 'auth/user-not-found' || err.message?.includes('user-not-found')) {
        showToast('No account found with this email.', 'error');
      } else {
        showToast('Failed to send reset email. Please check the address.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Left Brand Panel */}
      <div className="auth-banner">
        <div className="brand-header">
          <div className="brand-logo">
            <Landmark size={24} />
          </div>
          <span className="brand-name">ChequeVault</span>
        </div>
        <div className="brand-content">
          <h2 className="brand-title">Secure account restoration.</h2>
          <p className="brand-desc">
            Provide your registered email address and our automated systems will transmit self-service credentials recovery instructions.
          </p>
        </div>
        <div className="brand-footer">
          © 2026 ChequeFlow. All rights reserved.
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-logo">
            <div className="brand-logo">
              <Landmark size={20} />
            </div>
            <span className="brand-name" style={{ color: 'var(--text-primary)' }}>ChequeVault</span>
          </div>

          <div className="auth-form-header">
            <h2 className="auth-title">Reset Password</h2>
            <p className="auth-subtitle">Get recovery instructions sent to your email</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              placeholder="name@bank.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={error}
              icon={<Mail size={16} />}
              disabled={loading}
              required
            />

            <Button type="submit" loading={loading} style={{ marginTop: '0.5rem' }}>
              Send Reset Link <KeyRound size={16} />
            </Button>
          </form>

          <div className="auth-footer">
            <Link to="/login" className="form-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
