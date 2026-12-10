import React, { useMemo } from 'react';
import { X, ReceiptIndianRupee } from 'lucide-react';

const DONUT_COLORS = {
  Rent: '#18b99a',
  Staff: '#facc15',
  Inventory: '#f97316',
  Bills: '#ef4444',
  'Tea & Snacks': '#8b5cf6',
  'Misc.': '#38bdf8',
};

export default function AnalyticsSection({ transactions, stats, activeChips, onRemoveChip }) {
  const categoryBreakdown = useMemo(() => {
    const debitTxns = transactions.filter((t) => t.type === 'Debit');
    const totals = {};
    let grandTotal = 0;

    debitTxns.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + t.totalAmount;
      grandTotal += t.totalAmount;
    });

    const entries = Object.entries(totals)
      .map(([name, value]) => ({
        name,
        value,
        percent: grandTotal > 0 ? Math.round((value / grandTotal) * 100) : 0,
        color: DONUT_COLORS[name] || '#94a3b8',
      }))
      .sort((a, b) => b.value - a.value);

    return { entries, grandTotal };
  }, [transactions]);

  const conicGradient = useMemo(() => {
    if (categoryBreakdown.entries.length === 0) return 'conic-gradient(#1e293b 0% 100%)';
    let cumulative = 0;
    const stops = categoryBreakdown.entries.map((item) => {
      const start = cumulative;
      cumulative += item.percent;
      return `${item.color} ${start}% ${cumulative}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }, [categoryBreakdown]);

  const barGroups = useMemo(() => {
    const groups = [
      { label: 'Wk 1', income: 31200, expense: 16200 },
      { label: 'Wk 2', income: 24500, expense: 18500 },
      { label: 'Wk 3', income: 28900, expense: 19400 },
      { label: 'Current', income: Math.round(stats.totalCashIn), expense: Math.round(stats.totalCashOut) },
    ];
    const maxVal = Math.max(35000, stats.totalCashIn, stats.totalCashOut);
    return groups.map((g) => ({
      ...g,
      incPct: Math.min(100, Math.round((g.income / maxVal) * 100)),
      expPct: Math.min(100, Math.round((g.expense / maxVal) * 100)),
    }));
  }, [stats.totalCashIn, stats.totalCashOut]);

  return (
    <div className="ledger-card h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h6 className="mb-0 fw-semibold">Financial Breakdown & Insights</h6>
        </div>

        {activeChips.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-3 no-print">
            {activeChips.map((chip) => (
              <span key={chip.key} className="filter-chip">
                <span>{chip.label}</span>
                <button type="button" onClick={() => onRemoveChip(chip.key)} aria-label={`Remove ${chip.label}`}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="row g-3 mb-3">
          <div className="col-12 col-md-6">
            <div className="p-3 rounded-3 h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: '#0c1723', border: '1px solid rgba(148,163,184,0.1)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-semibold" style={{ fontSize: '0.85rem' }}>Income vs. Expenses</span>
                <div className="d-flex gap-2" style={{ fontSize: '0.7rem' }}>
                  <span className="d-flex align-items-center gap-1 text-secondary">
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#18b99a', display: 'inline-block' }} /> In
                  </span>
                  <span className="d-flex align-items-center gap-1 text-secondary">
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#ef4444', display: 'inline-block' }} /> Out
                  </span>
                </div>
              </div>

              <div className="d-flex align-items-end justify-content-around pt-3 pb-1" style={{ height: 155, borderBottom: '1px solid rgba(148,163,184,0.14)' }}>
                {barGroups.map((bar) => (
                  <div key={bar.label} className="d-flex flex-column align-items-center h-100 justify-content-end">
                    <div className="d-flex align-items-end gap-1 h-100">
                      <div title={`Income: ₹${bar.income.toLocaleString('en-IN')}`} style={{ width: 11, height: `${Math.max(6, bar.incPct)}%`, backgroundColor: '#18b99a', borderRadius: '4px 4px 0 0', transition: 'height 0.3s ease' }} />
                      <div title={`Expense: ₹${bar.expense.toLocaleString('en-IN')}`} style={{ width: 11, height: `${Math.max(6, bar.expPct)}%`, backgroundColor: '#ef4444', borderRadius: '4px 4px 0 0', transition: 'height 0.3s ease' }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-around mt-2">
                {barGroups.map((bar) => (
                  <small key={bar.label} className="text-secondary" style={{ fontSize: '0.72rem' }}>{bar.label}</small>
                ))}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="p-3 rounded-3 h-100 d-flex flex-column justify-content-between" style={{ backgroundColor: '#0c1723', border: '1px solid rgba(148,163,184,0.1)' }}>
              <div className="fw-semibold mb-2" style={{ fontSize: '0.85rem' }}>Expense Category Share</div>

              <div className="d-flex justify-content-center my-1">
                <div style={{ width: 120, height: 120, borderRadius: '50%', background: conicGradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 72, height: 72, borderRadius: '50%', backgroundColor: '#0c1723', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <small className="text-secondary" style={{ fontSize: '0.62rem' }}>Total Out</small>
                    <span className="fw-bold" style={{ fontSize: '0.74rem' }}>₹{Math.round(categoryBreakdown.grandTotal).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <div className="row g-1 mt-1">
                {categoryBreakdown.entries.length === 0 ? (
                  <small className="text-secondary text-center">No expense entries</small>
                ) : (
                  categoryBreakdown.entries.map((item) => (
                    <div key={item.name} className="col-6 d-flex align-items-center gap-1" style={{ fontSize: '0.72rem' }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: item.color, flexShrink: 0 }} />
                      <span className="text-truncate text-light">{item.name}</span>
                      <span className="text-secondary ms-auto">{item.percent}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-3" style={{ backgroundColor: '#0c1723', border: '1px solid rgba(24, 185, 154, 0.22)' }}>
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="fw-semibold d-flex align-items-center gap-1" style={{ fontSize: '0.85rem' }}>
            <ReceiptIndianRupee size={15} color="#18b99a" />
            GST & Input Tax Credit (ITC) Summary
          </span>
          <span className="badge-credit">GST Filing Ready</span>
        </div>

        <div className="row g-2 text-center mt-1">
          <div className="col-4">
            <div className="p-2 rounded-2" style={{ backgroundColor: '#101e2c' }}>
              <small className="text-secondary d-block" style={{ fontSize: '0.7rem' }}>Output GST (Sales)</small>
              <span className="fw-bold text-light" style={{ fontSize: '0.86rem' }}>₹{stats.outputGst.toFixed(2)}</span>
            </div>
          </div>
          <div className="col-4">
            <div className="p-2 rounded-2" style={{ backgroundColor: '#101e2c' }}>
              <small className="text-secondary d-block" style={{ fontSize: '0.7rem' }}>Input ITC (Purchases)</small>
              <span className="fw-bold text-info" style={{ fontSize: '0.86rem' }}>₹{stats.inputGst.toFixed(2)}</span>
            </div>
          </div>
          <div className="col-4">
            <div className="p-2 rounded-2" style={{ backgroundColor: '#101e2c' }}>
              <small className="text-secondary d-block" style={{ fontSize: '0.7rem' }}>Net GST Payable</small>
              <span className="fw-bold text-warning" style={{ fontSize: '0.86rem' }}>₹{stats.netGstPayable.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
