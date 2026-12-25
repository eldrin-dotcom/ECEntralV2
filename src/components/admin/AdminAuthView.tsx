import React, { useState } from 'react';
import {
  Shield,
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Wrench,
  LogIn,
} from 'lucide-react';
import { isSupabaseConfigured, signInWithEmailPassword } from '../../lib/supabase';

interface AdminAuthViewProps {
  deniedEmail?: string | null;
  externalError?: string | null;
  onClearDenied?: () => void;
  onSignedIn?: () => Promise<void>;
  onCancel: () => void;
}

export const AdminAuthView: React.FC<AdminAuthViewProps> = ({
  deniedEmail,
  externalError,
  onClearDenied,
  onSignedIn,
  onCancel,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your officer email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    onClearDenied?.();

    const { error } = await signInWithEmailPassword(trimmedEmail, password);
    if (error) {
      setErrorMessage(
        error.message.toLowerCase().includes('invalid login credentials')
          ? 'Invalid email or password. Please check your officer credentials and try again.'
          : error.message
      );
      setIsLoading(false);
      return;
    }

    // Clear password and trigger allowlist verification immediately after auth lock releases
    setPassword('');
    if (onSignedIn) {
      await onSignedIn();
    }
    setIsLoading(false);
  };

  const handleSwitchAccount = () => {
    onClearDenied?.();
    setErrorMessage('');
    setPassword('');
  };

  return (
    <div className="admin-auth-overlay">
      <div className="admin-auth-card glass-card">
        {/* Seal & Branding Header */}
        <div className="admin-auth-header">
          <div className="admin-auth-emblem-wrap">
            <img
              src="/LogoJIECEP.png"
              alt="JIECEP PUP-MC Emblem"
              className="admin-auth-emblem"
            />
            <div className="admin-shield-indicator">
              <Shield size={18} />
            </div>
          </div>

          <h2 className="admin-auth-title">ECENTRAL OFFICER PORTAL</h2>
          <p className="admin-auth-subtitle">
            Authorized Content Management System for JIECEP PUP Maragondon Campus Officers
          </p>
        </div>

        {/* ACCESS DENIED STATE */}
        {deniedEmail && (
          <div className="access-denied-box" role="alert">
            <div className="access-denied-icon">
              <XCircle size={32} />
            </div>
            <h3 className="access-denied-title">Access Denied</h3>
            <p className="access-denied-desc">
              The account <strong>{deniedEmail}</strong> is not on the authorized administrator
              allowlist (or has been deactivated).
            </p>
            <p className="access-denied-hint">
              Only pre-approved JIECEP PUP-MC officers listed in <code>admin_users</code> have
              publishing access. Contact a Super Admin to authorize your email.
            </p>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
                marginTop: '1rem',
              }}
            >
              <button
                type="button"
                className="primary-btn"
                style={{ justifyContent: 'center' }}
                onClick={handleSwitchAccount}
              >
                <RefreshCw size={16} />
                <span>Sign in with Another Officer Account</span>
              </button>
              <button
                type="button"
                className="ghost-btn"
                style={{ justifyContent: 'center', fontSize: '0.82rem' }}
                onClick={onCancel}
              >
                Return to Public Website
              </button>
            </div>
          </div>
        )}

        {/* GENERAL ERROR BANNER */}
        {(errorMessage || externalError) && !deniedEmail && (
          <div className="auth-error-banner" role="alert">
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMessage || externalError}</span>
          </div>
        )}

        {/* MAIN SIGN-IN INTERFACE */}
        {!deniedEmail && (
          <div className="admin-auth-body">
            <div className="admin-security-badge">
              <Lock size={15} />
              <span>Supabase Auth • RLS Officer Allowlist Enforced</span>
            </div>

            {isSupabaseConfigured ? (
              <form className="admin-auth-form" onSubmit={handleSubmit} noValidate>
                <div className="auth-field-group">
                  <label htmlFor="admin-login-email" className="auth-field-label">
                    Officer Email Address
                  </label>
                  <div className="auth-input-wrap">
                    <Mail size={16} className="auth-input-icon" />
                    <input
                      id="admin-login-email"
                      type="email"
                      className="auth-input"
                      placeholder="officer@gmail.com"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <div className="auth-field-group">
                  <label htmlFor="admin-login-password" className="auth-field-label">
                    Password
                  </label>
                  <div className="auth-input-wrap">
                    <KeyRound size={16} className="auth-input-icon" />
                    <input
                      id="admin-login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="auth-input auth-input-has-toggle"
                      placeholder="Enter your officer password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    padding: '0.85rem 1.25rem',
                    gap: '0.6rem',
                    fontSize: '0.95rem',
                    marginTop: '0.35rem',
                  }}
                  disabled={isLoading}
                >
                  <LogIn size={17} />
                  <span>{isLoading ? 'Signing in...' : 'Sign In to Officer Portal'}</span>
                </button>

                <p className="auth-fineprint" style={{ textAlign: 'center', marginTop: '0.35rem' }}>
                  Officer accounts are provisioned directly by the JIECEP PUP-MC Super Admin. Public
                  registration is disabled.
                </p>
              </form>
            ) : (
              <div className="oauth-setup-notice">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  <Wrench size={16} style={{ color: '#FFD54F' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    Supabase Configuration Required
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-dim)',
                    margin: 0,
                    lineHeight: 1.55,
                  }}
                >
                  Set <code>VITE_SUPABASE_URL</code> and{' '}
                  <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (or{' '}
                  <code>VITE_SUPABASE_ANON_KEY</code>) in your <code>.env</code> file (or Vercel
                  Environment Variables) and add your officer accounts in Supabase{' '}
                  <strong>Authentication → Users</strong>.
                </p>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                type="button"
                className="ghost-btn"
                style={{ fontSize: '0.82rem', opacity: 0.85 }}
                onClick={onCancel}
              >
                Return to Public Website
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
