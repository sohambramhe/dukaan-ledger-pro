import React, { useState } from 'react';
import { Wallet, Printer, LogOut, RotateCcw, Settings, Pencil, Store, Check, X, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLedger } from '../context/LedgerContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ onOpenSettings }) {
  const { user, updateShopProfile, deleteShopDetails, logout } = useAuth();
  const { resetDemoData } = useLedger();
  const navigate = useNavigate();

  const [isEditingName, setIsEditingName] = useState(false);
  const [draftShopName, setDraftShopName] = useState(user?.shopName || '');

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const startInlineEdit = () => {
    setDraftShopName(user?.shopName || '');
    setIsEditingName(true);
  };

  const saveInlineEdit = (e) => {
    e.preventDefault();
    updateShopProfile({ shopName: draftShopName.trim() });
    setIsEditingName(false);
  };

  const handleQuickDeleteShopName = () => {
    deleteShopDetails();
    setDraftShopName('');
    setIsEditingName(false);
  };

  const hasShopName = Boolean(user?.shopName && user.shopName.trim());

  return (
    <header className="top-navbar d-flex flex-wrap align-items-center justify-content-between gap-2 no-print">
      <div className="d-flex align-items-center gap-2">
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{
            width: 38,
            height: 38,
            backgroundColor: 'rgba(24, 185, 154, 0.16)',
            color: '#18b99a',
          }}
        >
          <Wallet size={21} />
        </div>
        <div>
          <div className="brand-title d-flex align-items-center gap-2">
            <div>
              Dukaan<span>Ledger</span>
            </div>
            <span
              className="badge rounded-pill"
              style={{
                backgroundColor: 'rgba(24, 185, 154, 0.16)',
                color: '#5eead4',
                fontSize: '0.65rem',
                fontWeight: 600,
              }}
            >
              PRO
            </span>
          </div>

          <div className="mt-1">
            {isEditingName ? (
              <form onSubmit={saveInlineEdit} className="d-inline-flex align-items-center gap-1">
                <input
                  type="text"
                  className="inline-shop-input"
                  placeholder="Enter Dukaan Name..."
                  value={draftShopName}
                  onChange={(e) => setDraftShopName(e.target.value)}
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn btn-sm btn-success py-0 px-1"
                  title="Save Dukaan Name"
                >
                  <Check size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleQuickDeleteShopName}
                  className="btn btn-sm btn-outline-danger py-0 px-1"
                  title="Delete Dukaan Name"
                >
                  <Trash2 size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingName(false)}
                  className="btn btn-sm btn-outline-secondary py-0 px-1"
                  title="Cancel"
                >
                  <X size={14} />
                </button>
              </form>
            ) : (
              <div className="d-inline-flex align-items-center gap-1">
                <button
                  type="button"
                  onClick={startInlineEdit}
                  className="shop-pill-trigger"
                  title="Click to Edit or Add Dukaan Name"
                >
                  <Store size={12} color="#18b99a" />
                  {hasShopName ? (
                    <span>
                      {user.shopName}
                      {user.gstin ? ` • GSTIN: ${user.gstin}` : ''}
                    </span>
                  ) : (
                    <span className="text-warning fw-semibold">+ Add Dukaan Name</span>
                  )}
                  <Pencil size={11} className="ms-1 text-info" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-md-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-sm btn-outline-info d-none d-md-inline-flex align-items-center gap-1"
          title="Print Day-End Z-Report"
        >
          <Printer size={14} />
          <span>Print Z-Report</span>
        </button>

        <button
          type="button"
          onClick={resetDemoData}
          className="btn btn-sm btn-outline-secondary d-none d-lg-inline-flex align-items-center gap-1"
          title="Reset sample data"
        >
          <RotateCcw size={14} />
          <span>Reset Demo</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
          title="Dukaan & App Settings"
        >
          <Settings size={15} color="#18b99a" />
          <span>Settings</span>
        </button>

        <div className="d-flex align-items-center gap-2 border-start border-secondary border-opacity-25 ps-3">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
            style={{
              width: 32,
              height: 32,
              backgroundColor: '#1e3a52',
              color: '#5eead4',
              fontSize: '0.82rem',
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="d-none d-xl-block lh-1">
            <div className="fw-semibold" style={{ fontSize: '0.82rem' }}>
              {user?.name}
            </div>
            <small className="text-secondary" style={{ fontSize: '0.7rem' }}>
              {user?.email}
            </small>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm btn-outline-danger ms-1 d-inline-flex align-items-center gap-1"
            title="Logout"
          >
            <LogOut size={14} />
            <span className="d-none d-sm-inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
