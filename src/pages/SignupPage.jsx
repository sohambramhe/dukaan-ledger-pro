import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { Wallet, Store, User, Mail, Lock, ArrowLeft, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { isAuthenticated, signup } = useAuth();
  const navigate = useNavigate();

  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [gstin, setGstin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = signup({ shopName, ownerName, email, password, gstin });
    if (!res.success) {
      setError(res.message);
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: 470 }}>
        <div className="d-flex align-items-center gap-2 mb-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-3"
            style={{ width: 42, height: 42, backgroundColor: 'rgba(24, 185, 154, 0.16)', color: '#18b99a' }}
          >
            <Wallet size={24} />
          </div>
          <div>
            <h4 className="mb-0 fw-bold">
              Register Your <span style={{ color: '#18b99a' }}>Dukaan</span>
            </h4>
            <small className="text-secondary">Create your digital cashbook & GST ledger</small>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 small" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small text-light fw-semibold">
              Dukaan / Shop Name <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <span className="input-group-text dark-input border-end-0">
                <Store size={16} color="#18b99a" />
              </span>
              <input
                type="text"
                className="form-control dark-input border-start-0"
                placeholder="e.g., Shree Ganesh General Store"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label small text-secondary">
                Owner Name <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text dark-input border-end-0">
                  <User size={15} className="text-secondary" />
                </span>
                <input
                  type="text"
                  className="form-control dark-input border-start-0"
                  placeholder="Your Name"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="col-md-6">
              <label className="form-label small text-secondary">GSTIN (Optional)</label>
              <div className="input-group">
                <span className="input-group-text dark-input border-end-0">
                  <FileText size={15} className="text-secondary" />
                </span>
                <input
                  type="text"
                  className="form-control dark-input border-start-0 text-uppercase"
                  placeholder="27AABCS1429B1Z5"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">
              Email Address <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <span className="input-group-text dark-input border-end-0">
                <Mail size={15} className="text-secondary" />
              </span>
              <input
                type="email"
                className="form-control dark-input border-start-0"
                placeholder="owner@mydukaan.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">
              Create Password <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <span className="input-group-text dark-input border-end-0">
                <Lock size={15} className="text-secondary" />
              </span>
              <input
                type="password"
                className="form-control dark-input border-start-0"
                placeholder="Minimum 4 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-teal w-100 py-2 mt-2">
            Create Dukaan Account & Open Dashboard
          </button>
        </form>

        <div className="mt-3 pt-3 border-top border-secondary border-opacity-25 text-center">
          <Link
            to="/login"
            className="text-info text-decoration-none small d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={14} />
            <span>Already registered? Sign In here</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
