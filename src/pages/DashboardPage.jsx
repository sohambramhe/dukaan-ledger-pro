import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Download, Plus, Pencil, Trash2, Home, FolderKanban, Printer, CheckCircle2, RotateCcw, X, Settings } from 'lucide-react';
import Navbar from '../components/Navbar';
import KpiCards from '../components/KpiCards';
import AnalyticsSection from '../components/AnalyticsSection';
import TransactionModal from '../components/TransactionModal';
import SettingsModal from '../components/SettingsModal';
import ErrorBoundary from '../components/ErrorBoundary';
import { useLedger } from '../context/LedgerContext';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { useLedgerStats } from '../hooks/useLedgerStats';
import { CATEGORIES, PAYMENT_MODES, REFERENCE_TODAY } from '../data/mockTransactions';

const ITEMS_PER_PAGE = 6;

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    transactions,
    addTransaction,
    updateTransaction,
    settleFullDue,
    deleteTransaction,
    deletedRecord,
    undoDelete,
    dismissUndo,
  } = useLedger();

  const [searchParams, setSearchParams] = useSearchParams();
  const dateRange = searchParams.get('range') || 'This Month';
  const selectedCategory = searchParams.get('category') || 'All';
  const selectedPayment = searchParams.get('mode') || 'All';
  const selectedStatus = searchParams.get('status') || 'All';
  const urlQuery = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 250);
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTxn, setEditingTxn] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const updateFilterParam = (key, value, defaultValue) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultValue) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
    setCurrentPage(1);
  };

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (!debouncedSearch.trim()) next.delete('q');
    else next.set('q', debouncedSearch.trim());
    setSearchParams(next, { replace: true });
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingTxn(null);
        setIsModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const { filteredTransactions, stats } = useLedgerStats(transactions, {
    dateRange,
    selectedCategory,
    selectedPayment,
    selectedStatus,
    debouncedSearch,
  });

  const activeChips = useMemo(() => {
    const chips = [{ key: 'range', label: dateRange }];
    if (selectedCategory !== 'All') chips.push({ key: 'category', label: selectedCategory });
    if (selectedPayment !== 'All') chips.push({ key: 'mode', label: selectedPayment });
    if (selectedStatus !== 'All') chips.push({ key: 'status', label: selectedStatus });
    return chips;
  }, [dateRange, selectedCategory, selectedPayment, selectedStatus]);

  const handleRemoveChip = (key) => {
    if (key === 'range') updateFilterParam('range', 'This Month', 'This Month');
    if (key === 'category') updateFilterParam('category', 'All', 'All');
    if (key === 'mode') updateFilterParam('mode', 'All', 'All');
    if (key === 'status') updateFilterParam('status', 'All', 'All');
  };

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE));
  const paginatedTxns = filteredTransactions.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleExportCSV = () => {
    const headers = ['ID', 'Date', 'Time', 'Description', 'Category', 'Type', 'Total Bill (INR)', 'Paid (INR)', 'Balance Due (INR)', 'GST %', 'Payment Mode', 'Status'];
    const rows = filteredTransactions.map((t) => [
      t.id, t.date, t.time, `"${t.description.replace(/"/g, '""')}"`, t.category, t.type, t.totalAmount, t.paidAmount, Math.max(0, t.totalAmount - t.paidAmount), t.gstRate || 0, t.paymentMode, t.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `dukaan_ledger_pro_${dateRange.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenAdd = () => { setEditingTxn(null); setIsModalOpen(true); };
  const handleOpenEdit = (txn) => { setEditingTxn(txn); setIsModalOpen(true); };
  const handleSaveTxn = (formData) => {
    if (editingTxn) updateTransaction(editingTxn.id, formData);
    else addTransaction(formData);
    setCurrentPage(1);
  };

  return (
    <div className="app-shell">
      <aside className="left-rail justify-content-between no-print">
        <div className="d-flex flex-column align-items-center">
          <button type="button" className="rail-btn active" title="Dashboard Overview"><Home size={20} /></button>
          <button type="button" className="rail-btn" title="New Transaction (Alt + N)" onClick={handleOpenAdd}><FolderKanban size={20} /></button>
          <button type="button" className="rail-btn" title="Print Day-End Z-Report" onClick={() => window.print()}><Printer size={20} /></button>
          <button type="button" className="rail-btn" title="Dukaan & App Settings" onClick={() => setIsSettingsOpen(true)}><Settings size={20} /></button>
        </div>
      </aside>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <Navbar onOpenSettings={() => setIsSettingsOpen(true)} />

        <main className="container-fluid px-3 px-md-4 py-4">
          <div className="print-only-header">
            <h3 className="mb-1 fw-bold">{user?.shopName || 'DukaanLedger Store'} — Day-End Z-Report</h3>
            <div>
              {user?.gstin ? `GSTIN: ${user.gstin} | ` : ''}
              {user?.address ? `${user.address} | ` : ''}
              Period: {dateRange} | Date: {REFERENCE_TODAY}
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4 no-print">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <div className="position-relative" style={{ minWidth: 230 }}>
                <Search size={15} className="position-absolute top-50 translate-middle-y text-secondary" style={{ left: 12 }} />
                <input type="text" className="form-control dark-input ps-5" placeholder="Search party, ID, UPI..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              </div>

              <div className="d-flex align-items-center gap-1 bg-dark bg-opacity-50 p-1 rounded-3 border border-secondary border-opacity-25">
                {['This Month', 'Today', 'Last 7 Days'].map((tab) => (
                  <button key={tab} type="button" className={`pill-tab ${dateRange === tab ? 'active' : ''}`} onClick={() => updateFilterParam('range', tab, 'This Month')}>
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <select className="form-select dark-select w-auto" value={selectedStatus} onChange={(e) => updateFilterParam('status', e.target.value, 'All')}>
                <option value="All">Status: All</option>
                <option value="Paid">Paid</option>
                <option value="Udhaar / Due">Udhaar / Due</option>
                <option value="Overdue">Overdue Only</option>
              </select>

              <select className="form-select dark-select w-auto" value={selectedCategory} onChange={(e) => updateFilterParam('category', e.target.value, 'All')}>
                <option value="All">Category: All</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <select className="form-select dark-select w-auto" value={selectedPayment} onChange={(e) => updateFilterParam('mode', e.target.value, 'All')}>
                <option value="All">Payment: All</option>
                {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <ErrorBoundary>
            <KpiCards stats={stats} />
          </ErrorBoundary>

          <div className="row g-3">
            <div className="col-12 col-xl-5">
              <ErrorBoundary>
                <AnalyticsSection transactions={filteredTransactions} stats={stats} activeChips={activeChips} onRemoveChip={handleRemoveChip} />
              </ErrorBoundary>
            </div>

            <div className="col-12 col-xl-7">
              <ErrorBoundary>
                <div className="ledger-card h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                      <div>
                        <h6 className="mb-0 fw-semibold">Recent Transactions Ledger</h6>
                        <small className="text-secondary">Showing {filteredTransactions.length} entries • Press <kbd>Alt + N</kbd> to add</small>
                      </div>

                      <div className="d-flex gap-2 no-print">
                        <button type="button" onClick={handleExportCSV} className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
                          <Download size={14} />
                          <span>Export CSV</span>
                        </button>

                        <button type="button" onClick={handleOpenAdd} className="btn btn-sm btn-teal d-inline-flex align-items-center gap-1 px-3">
                          <Plus size={15} />
                          <span>Add Transaction</span>
                        </button>
                      </div>
                    </div>

                    <div className="table-responsive">
                      <table className="table ledger-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Party / Description</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th className="text-end">Amount / Due</th>
                            <th>Mode</th>
                            <th className="text-end no-print">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedTxns.length === 0 ? (
                            <tr>
                              <td colSpan="7" className="text-center py-4 text-secondary">No matching transactions found. Clear filters or add a new entry.</td>
                            </tr>
                          ) : (
                            paginatedTxns.map((txn) => {
                              const due = Math.max(0, txn.totalAmount - txn.paidAmount);
                              const isOverdue = due > 0 && txn.dueDate && txn.dueDate < REFERENCE_TODAY;

                              return (
                                <tr key={txn.id}>
                                  <td className="text-nowrap text-secondary">
                                    <div>{txn.date}</div>
                                    <small style={{ fontSize: '0.7rem' }}>{txn.time}</small>
                                  </td>
                                  <td>
                                    <div className="fw-medium">{txn.description}</div>
                                    <small className="text-secondary" style={{ fontSize: '0.7rem' }}>
                                      {txn.id} {txn.gstRate > 0 ? `• GST ${txn.gstRate}%` : ''}
                                      {due > 0 && txn.dueDate ? ` • Due: ${txn.dueDate}` : ''}
                                    </small>
                                  </td>
                                  <td><span className="text-secondary">{txn.category}</span></td>
                                  <td className="text-nowrap">
                                    {due === 0 ? <span className="badge-paid">Paid</span> : isOverdue ? <span className="badge-overdue">Overdue</span> : <span className="badge-pending">Udhaar</span>}
                                  </td>
                                  <td className="text-end text-nowrap">
                                    <div className={`fw-semibold ${txn.type === 'Credit' ? 'text-success' : 'text-danger'}`}>
                                      {txn.type === 'Credit' ? '+' : '-'}₹{txn.paidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                    {due > 0 && <small className="text-warning d-block" style={{ fontSize: '0.7rem' }}>Due: ₹{due.toLocaleString('en-IN')}</small>}
                                  </td>
                                  <td className="text-nowrap">
                                    <span className="badge bg-dark border border-secondary border-opacity-25 text-light fw-normal">{txn.paymentMode}</span>
                                  </td>
                                  <td className="text-end text-nowrap no-print">
                                    {due > 0 && (
                                      <button type="button" onClick={() => settleFullDue(txn.id)} className="btn btn-sm text-success p-1 me-1" title="Mark Full Due Paid">
                                        <CheckCircle2 size={15} />
                                      </button>
                                    )}
                                    <button type="button" onClick={() => handleOpenEdit(txn)} className="btn btn-sm text-secondary p-1 me-1" title="Edit"><Pencil size={14} /></button>
                                    <button type="button" onClick={() => deleteTransaction(txn.id)} className="btn btn-sm text-danger p-1" title="Delete (with Undo)"><Trash2 size={14} /></button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center pt-3 mt-3 border-top border-secondary border-opacity-25 no-print">
                    <small className="text-secondary">Page {currentPage} of {totalPages}</small>
                    <div className="btn-group btn-group-sm">
                      <button type="button" className="btn btn-outline-secondary" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>Prev</button>
                      <button type="button" className="btn btn-outline-secondary" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>Next</button>
                    </div>
                  </div>
                </div>
              </ErrorBoundary>
            </div>
          </div>
        </main>
      </div>

      {deletedRecord && (
        <div className="undo-toast" role="status">
          <span className="small">Deleted <strong>{deletedRecord.item.description}</strong></span>
          <button type="button" onClick={undoDelete} className="btn btn-sm btn-teal py-1 px-2 d-inline-flex align-items-center gap-1">
            <RotateCcw size={13} />
            <span>Undo</span>
          </button>
          <button type="button" onClick={dismissUndo} className="btn btn-sm text-secondary p-0" aria-label="Close notification">
            <X size={15} />
          </button>
        </div>
      )}

      <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveTxn} editingTxn={editingTxn} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}
