import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="auth-wrapper text-center">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle" style={{ width: 64, height: 64, backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
          <AlertTriangle size={32} />
        </div>

        <h1 className="display-5 fw-bold mb-1" style={{ color: '#18b99a' }}>404</h1>
        <h4 className="fw-semibold mb-2">Page Not Found</h4>
        <p className="text-secondary small mb-4">
          Aap jis URL par jaane ki koshish kar rahe hain woh DukaanLedger mein exist nahi karta.
        </p>

        <Link to={isAuthenticated ? '/' : '/login'} className="btn btn-teal d-inline-flex align-items-center gap-2 px-4 py-2">
          <ArrowLeft size={16} />
          <span>{isAuthenticated ? 'Back to Dashboard' : 'Go to Login Page'}</span>
        </Link>
      </div>
    </div>
  );
}
