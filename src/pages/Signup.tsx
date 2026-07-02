import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import { Mail, Lock, Landmark, UserPlus } from 'lucide-react';
import '../styles/auth.css';

export const Signup: React.FC = () => {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});

  const validate = () => {
    const tempErrors: typeof errors = {};
    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Invalid email address';
    }
    if (!password) {
      tempErrors.password = 'Password is required';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }
    if (!confirmPassword) {
      tempErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await signup(email, password);
      showToast('Account created successfully!', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      if (err.message === 'auth/email-already-in-use' || err.message?.includes('email-already-in-use')) {
        showToast('This email is already in use.', 'error');
      } else {
        showToast('Failed to create account. Please try again.', 'error');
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
          <h2 className="brand-title">Create a secure banking account.</h2>
          <p className="brand-desc">
            Sign up in seconds to start configuring your cheque deposits, tracking accounts, and reviewing real-time profiles under a hardened banking framework.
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
            <h2 className="auth-title">Create Account</h2>
            <p className="auth-subtitle">Get started with our banking portal</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              placeholder="name@bank.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={errors.email}
              icon={<Mail size={16} />}
              disabled={loading}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={errors.password}
              icon={<Lock size={16} />}
              disabled={loading}
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              icon={<Lock size={16} />}
              disabled={loading}
              required
            />

            <Button type="submit" loading={loading} style={{ marginTop: '0.5rem' }}>
              Register Account <UserPlus size={16} />
            </Button>
          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/login" className="form-link">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
