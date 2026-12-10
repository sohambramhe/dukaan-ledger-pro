import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, PAYMENT_MODES, GST_RATES, REFERENCE_TODAY } from '../data/mockTransactions';
import { useAuth } from '../context/AuthContext';

export default function TransactionModal({ isOpen, onClose, onSave, editingTxn }) {
  const { user } = useAuth();
  const defaultShopGst = user?.defaultGst ?? 5;

  const [form, setForm] = useState({
    date: REFERENCE_TODAY,
    time: '18:30',
    description: '',
    category: 'Sales',
    type: 'Credit',
    totalAmount: '',
    paidAmount: '',
    gstRate: defaultShopGst,
    paymentMode: 'UPI',
    dueDate: '',
  });
  const [isPartial, setIsPartial] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingTxn) {
      const partial = editingTxn.paidAmount < editingTxn.totalAmount;
      setIsPartial(partial);
      setForm({
        date: editingTxn.date,
        time: editingTxn.time,
        description: editingTxn.description,
        category: editingTxn.category,
        type: editingTxn.type,
        totalAmount: String(editingTxn.totalAmount),
        paidAmount: String(editingTxn.paidAmount),
        gstRate: editingTxn.gstRate ?? 0,
        paymentMode: editingTxn.paymentMode,
        dueDate: editingTxn.dueDate || '',
      });
    } else {
      setIsPartial(false);
      setForm({
        date: REFERENCE_TODAY,
        time: new Date().toTimeString().slice(0, 5),
        description: '',
        category: 'Sales',
        type: 'Credit',
        totalAmount: '',
        paidAmount: '',
        gstRate: defaultShopGst,
        paymentMode: 'UPI',
        dueDate: '',
      });
    }
    setError('');
  }, [editingTxn, isOpen, defaultShopGst]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalNum = Number(form.totalAmount) || 0;
  const paidNum = isPartial ? Number(form.paidAmount) || 0 : totalNum;
  const duePreview = Math.max(0, totalNum - paidNum);
  const gstAmountPreview = form.gstRate > 0 ? totalNum - totalNum / (1 + Number(form.gstRate) / 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.description.trim()) {
      setError('Description / Party name is required.');
      return;
    }
    if (totalNum <= 0) {
      setError('Bill amount must be greater than ₹0.');
      return;
    }
    if (isPartial && (paidNum < 0 || paidNum > totalNum)) {
      setError('Paid amount must be between ₹0 and total bill amount.');
      return;
    }

    onSave({
      ...form,
      totalAmount: totalNum,
      paidAmount: paidNum,
      dueDate: duePreview > 0 ? form.dueDate : '',
    });
    onClose();
  };

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(2, 6, 12, 0.8)', zIndex: 1050, padding: '1rem' }}>
      <div className="ledger-card w-100" style={{ maxWidth: 520, backgroundColor: '#112131', maxHeight: '92vh', overflowY: 'auto' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="mb-0 fw-bold">{editingTxn ? 'Edit Transaction' : '+ Add New Transaction'}</h5>
            <small className="text-secondary">Shortcut: <kbd>Alt + N</kbd> to open • <kbd>Esc</kbd> to close</small>
          </div>
          <button type="button" onClick={onClose} className="btn btn-sm text-secondary p-1"><X size={20} /></button>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <div className="d-flex gap-2">
              <button type="button" className={`btn flex-fill ${form.type === 'Credit' ? 'btn-success' : 'btn-outline-secondary'}`} onClick={() => setForm((f) => ({ ...f, type: 'Credit', category: 'Sales' }))}>
                ▲ Cash-In (Sale / Receipt)
              </button>
              <button type="button" className={`btn flex-fill ${form.type === 'Debit' ? 'btn-danger' : 'btn-outline-secondary'}`} onClick={() => setForm((f) => ({ ...f, type: 'Debit', category: 'Inventory' }))}>
                ▼ Cash-Out (Expense / Bill)
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small text-secondary">Description / Customer or Supplier Name</label>
            <input type="text" className="form-control dark-input" placeholder="e.g., Supplier Payment - Sona Traders" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="row g-2 mb-3">
            <div className="col-5">
              <label className="form-label small text-secondary">Total Bill (₹)</label>
              <input type="number" step="0.01" className="form-control dark-input" placeholder="0.00" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} />
            </div>
            <div className="col-3">
              <label className="form-label small text-secondary">GST Slab</label>
              <select className="form-select dark-select" value={form.gstRate} onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })}>
                {GST_RATES.map((rate) => <option key={rate} value={rate}>{rate}%</option>)}
              </select>
            </div>
            <div className="col-4">
              <label className="form-label small text-secondary">Category</label>
              <select className="form-select dark-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          {totalNum > 0 && form.gstRate > 0 && (
            <div className="p-2 px-3 rounded-2 mb-3 d-flex justify-content-between small" style={{ backgroundColor: '#0c1723', border: '1px solid rgba(148,163,184,0.14)' }}>
              <span className="text-secondary">Taxable Base: ₹{(totalNum - gstAmountPreview).toFixed(2)}</span>
              <span className="text-info">GST ({form.gstRate}%): ₹{gstAmountPreview.toFixed(2)}</span>
            </div>
          )}

          <div className="form-check form-switch mb-2">
            <input className="form-check-input" type="checkbox" id="partialSwitch" checked={isPartial} onChange={(e) => setIsPartial(e.target.checked)} />
            <label className="form-check-label small text-light" htmlFor="partialSwitch">Partial Payment / Udhaar (Balance Due)</label>
          </div>

          {isPartial && (
            <div className="row g-2 p-2 rounded-3 mb-3" style={{ backgroundColor: '#0c1723', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
              <div className="col-6">
                <label className="form-label small text-secondary">Amount Paid Now (₹)</label>
                <input type="number" step="0.01" className="form-control dark-input" placeholder="0.00" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} />
              </div>
              <div className="col-6">
                <label className="form-label small text-secondary">Due Date</label>
                <input type="date" className="form-control dark-input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div className="col-12">
                <small className="text-warning fw-semibold">Remaining Balance Due: ₹{duePreview.toFixed(2)}</small>
              </div>
            </div>
          )}

          <div className="row g-2 mb-4">
            <div className="col-4">
              <label className="form-label small text-secondary">Date</label>
              <input type="date" className="form-control dark-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="col-4">
              <label className="form-label small text-secondary">Time</label>
              <input type="time" className="form-control dark-input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
            <div className="col-4">
              <label className="form-label small text-secondary">Payment Mode</label>
              <select className="form-select dark-select" value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>
                {PAYMENT_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button type="button" onClick={onClose} className="btn btn-outline-secondary">Cancel</button>
            <button type="submit" className="btn btn-teal px-4">{editingTxn ? 'Update Entry' : 'Save Transaction'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
