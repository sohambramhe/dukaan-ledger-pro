import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { Wallet, Lock, Mail, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const fromPath = location.state?.from?.pathname || '/';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(email.trim(), password);
    if (!res.success) {
      setError(res.message);
      return;
    }
    navigate(fromPath, { replace: true });
  };

  const fillDemo = () => {
    setEmail('admin@dukaanledger.in');
    setPassword('shop1234');
    setError('');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="d-flex align-items-center gap-2 mb-3">
          <div className="d-flex align-items-center justify-content-center rounded-3" style={{ width: 42, height: 42, backgroundColor: 'rgba(24, 185, 154, 0.16)', color: '#18b99a' }}>
            <Wallet size={24} />
          </div>
          <div>
            <h4 className="mb-0 fw-bold">
              Dukaan<span style={{ color: '#18b99a' }}>Ledger</span>{' '}
              <span className="badge bg-info bg-opacity-25 text-info fs-6">Pro</span>
            </h4>
            <small className="text-secondary">Shop Owner & Accounting Portal</small>
          </div>
        </div>

        <p className="text-secondary small mb-4">
          Sign in to access your daily cashbook, GST Input Tax Credit summary, and supplier Udhaar ledger.
        </p>

        {error && <div className="alert alert-danger py-2 px-3 small" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-secondary">Email Address</label>
            <div className="input-group">
              <span className="input-group-text dark-input border-end-0"><Mail size={16} className="text-secondary" /></span>
              <input type="email" className="form-control dark-input border-start-0" placeholder="admin@dukaanledger.in" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">Password</label>
            <div className="input-group">
              <span className="input-group-text dark-input border-end-0"><Lock size={16} className="text-secondary" /></span>
              <input type="password" className="form-control dark-input border-start-0" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </div>

          <button type="submit" className="btn btn-teal w-100 py-2 mt-2">Sign In to Dashboard</button>
        </form>

        <div className="mt-3 pt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-2 text-center">
          <Link
            to="/signup"
            className="btn btn-sm btn-outline-light d-inline-flex align-items-center justify-content-center gap-1"
          >
            <UserPlus size={14} color="#18b99a" />
            <span>New Shop? Create Account with Dukaan Name</span>
          </Link>

          <button
            type="button"
            onClick={fillDemo}
            className="btn btn-sm btn-outline-info d-inline-flex align-items-center justify-content-center gap-1"
          >
            <Sparkles size={14} />
            <span>Fill Demo Credentials</span>
          </button>
        </div>
      </div>
    </div>
  );
}
