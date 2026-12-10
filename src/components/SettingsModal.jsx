import React, { useState, useEffect } from 'react';
import { X, Store, Trash2, Save, RotateCcw, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLedger } from '../context/LedgerContext';
import { GST_RATES } from '../data/mockTransactions';

export default function SettingsModal({ isOpen, onClose }) {
  const { user, updateShopProfile, deleteShopDetails } = useAuth();
  const { resetDemoData, clearAllTransactions, transactions } = useLedger();

  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [gstin, setGstin] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [defaultGst, setDefaultGst] = useState(5);

  const [confirmDeleteShop, setConfirmDeleteShop] = useState(false);
  const [confirmClearLedger, setConfirmClearLedger] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Load current user values only when the modal opens
  useEffect(() => {
    if (isOpen && user) {
      setShopName(user.shopName || '');
      setOwnerName(user.name || '');
      setGstin(user.gstin || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setDefaultGst(user.defaultGst ?? 5);
      setConfirmDeleteShop(false);
      setConfirmClearLedger(false);
      setFeedback('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateShopProfile({
      shopName: shopName.trim(),
      name: ownerName.trim() || user?.name,
      gstin: gstin.trim().toUpperCase(),
      phone: phone.trim(),
      address: address.trim(),
      defaultGst: Number(defaultGst),
    });
    setFeedback('Shop settings saved to localStorage!');
    setTimeout(() => {
      setFeedback('');
      onClose();
    }, 800);
  };

  const handleDeleteShop = () => {
    deleteShopDetails();
    setShopName('');
    setGstin('');
    setPhone('');
    setAddress('');
    setConfirmDeleteShop(false);
    setFeedback('Dukaan name and shop details deleted.');
    setTimeout(() => setFeedback(''), 2500);
  };

  const handleClearAllTxns = () => {
    clearAllTransactions();
    setConfirmClearLedger(false);
    setFeedback('All ledger transactions cleared.');
    setTimeout(() => setFeedback(''), 2500);
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ backgroundColor: 'rgba(2, 6, 12, 0.82)', zIndex: 1060, padding: '1rem' }}
    >
      <div
        className="ledger-card w-100"
        style={{ maxWidth: 560, backgroundColor: '#112131', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-3"
              style={{ width: 36, height: 36, backgroundColor: 'rgba(24, 185, 154, 0.16)', color: '#18b99a' }}
            >
              <Store size={19} />
            </div>
            <div>
              <h5 className="mb-0 fw-bold">Dukaan & App Settings</h5>
              <small className="text-secondary">Edit or delete Dukaan name, GSTIN, defaults, and ledger data</small>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-sm text-secondary p-1">
            <X size={20} />
          </button>
        </div>

        {feedback && (
          <div className="alert alert-success py-2 px-3 small d-flex align-items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{feedback}</span>
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label small text-secondary mb-0 fw-semibold">
                Dukaan / Shop Name
              </label>
              {shopName && !confirmDeleteShop && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteShop(true)}
                  className="btn btn-link btn-sm text-danger p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                  style={{ fontSize: '0.76rem' }}
                >
                  <Trash2 size={12} />
                  <span>Delete Dukaan Name</span>
                </button>
              )}
            </div>
            <input
              type="text"
              className="form-control dark-input"
              placeholder="Enter your Dukaan / Store Name (e.g., Shree Ganesh General Store)"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
            />
          </div>

          {confirmDeleteShop && (
            <div
              className="p-2 px-3 rounded-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2"
              style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)' }}
            >
              <span className="small text-danger">
                Remove Dukaan Name & GST details from header and Z-Report?
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteShop(false)}
                  className="btn btn-sm btn-outline-secondary py-0 px-2"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteShop}
                  className="btn btn-sm btn-danger py-0 px-2"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          )}

          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label small text-secondary">Owner Name</label>
              <input
                type="text"
                className="form-control dark-input"
                placeholder="Owner Name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small text-secondary">GSTIN Number (Optional)</label>
              <input
                type="text"
                className="form-control dark-input text-uppercase"
                placeholder="e.g., 27AABCS1429B1Z5"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
              />
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label small text-secondary">Shop Phone / WhatsApp</label>
              <input
                type="text"
                className="form-control dark-input"
                placeholder="+91 98XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small text-secondary">Default GST Slab (%)</label>
              <select
                className="form-select dark-select"
                value={defaultGst}
                onChange={(e) => setDefaultGst(Number(e.target.value))}
              >
                {GST_RATES.map((rate) => (
                  <option key={rate} value={rate}>
                    {rate}% GST
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">Shop Address (Shown on Print Z-Report)</label>
            <input
              type="text"
              className="form-control dark-input"
              placeholder="Market Road, City, State"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="d-flex justify-content-end mb-4">
            <button type="submit" className="btn btn-teal px-4 d-inline-flex align-items-center gap-1">
              <Save size={15} />
              <span>Save Shop Settings</span>
            </button>
          </div>
        </form>

        <div
          className="p-3 rounded-3"
          style={{ backgroundColor: '#0c1723', border: '1px solid rgba(148, 163, 184, 0.14)' }}
        >
          <div className="d-flex align-items-center gap-2 mb-2">
            <ShieldAlert size={16} className="text-warning" />
            <span className="fw-semibold small">Ledger Data & Storage Management</span>
          </div>
          <p className="text-secondary mb-3" style={{ fontSize: '0.76rem' }}>
            Currently storing <strong>{transactions.length}</strong> transactions in local browser storage.
          </p>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setFeedback('Sample demo transactions restored.');
                setTimeout(() => setFeedback(''), 2500);
              }}
              className="btn btn-sm btn-outline-info d-inline-flex align-items-center gap-1"
            >
              <RotateCcw size={13} />
              <span>Restore Demo Data</span>
            </button>

            {!confirmClearLedger ? (
              <button
                type="button"
                onClick={() => setConfirmClearLedger(true)}
                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
              >
                <Trash2 size={13} />
                <span>Clear All Transactions</span>
              </button>
            ) : (
              <div className="d-inline-flex align-items-center gap-2">
                <span className="text-danger small">Sure?</span>
                <button
                  type="button"
                  onClick={handleClearAllTxns}
                  className="btn btn-sm btn-danger py-0 px-2"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearLedger(false)}
                  className="btn btn-sm btn-outline-secondary py-0 px-2"
                >
                  No
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
