import React from 'react';
import { ArrowUp, ArrowDown, TrendingUp, TrendingDown, Clock } from 'lucide-react';

const formatINR = (num) =>
  new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);

export default function KpiCards({ stats }) {
  const {
    totalCashIn,
    totalCashOut,
    netCashBalance,
    customerReceivable,
    supplierPayable,
    overdueCount,
    cashInDrawer,
    upiBalance,
  } = stats;

  return (
    <div className="row g-3 mb-4">
      <div className="col-12 col-md-6 col-xl-3">
        <div className="ledger-card kpi-card-in h-100">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="text-light fw-medium" style={{ fontSize: '0.88rem' }}>
              Cash-In (Collected)
            </span>
            <span className="badge-credit">▲ Credit</span>
          </div>

          <div className="d-flex justify-content-between align-items-center my-2">
            <div className="d-flex align-items-center gap-1">
              <ArrowUp size={21} color="#18b99a" strokeWidth={2.6} />
              <span className="kpi-amount">₹{formatINR(totalCashIn)}</span>
            </div>
            <svg width="72" height="28" viewBox="0 0 96 34" fill="none">
              <path d="M2 28 L16 22 L30 25 L45 14 L60 17 L76 6 L94 11" stroke="#18b99a" strokeWidth="2.4" fill="none" />
            </svg>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-2">
            <small className="text-secondary" style={{ fontSize: '0.74rem' }}>
              Cust. Udhaar: ₹{Math.round(customerReceivable).toLocaleString('en-IN')}
            </small>
            <small className="text-success fw-semibold d-inline-flex align-items-center gap-1" style={{ fontSize: '0.74rem' }}>
              <TrendingUp size={12} /> +18.6%
            </small>
          </div>
        </div>
      </div>

      <div className="col-12 col-md-6 col-xl-3">
        <div className="ledger-card kpi-card-out h-100">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="text-light fw-medium" style={{ fontSize: '0.88rem' }}>
              Cash-Out (Expenses)
            </span>
            <span className="badge-debit">▼ Debit</span>
          </div>

          <div className="d-flex justify-content-between align-items-center my-2">
            <div className="d-flex align-items-center gap-1">
              <ArrowDown size={21} color="#ef4444" strokeWidth={2.6} />
              <span className="kpi-amount">₹{formatINR(totalCashOut)}</span>
            </div>
            <svg width="72" height="28" viewBox="0 0 96 34" fill="none">
              <path d="M2 12 L18 16 L34 10 L50 20 L66 15 L80 24 L94 21" stroke="#ef4444" strokeWidth="2.4" fill="none" />
            </svg>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-2">
            <small className="text-secondary" style={{ fontSize: '0.74rem' }}>
              Supplier Due: ₹{Math.round(supplierPayable).toLocaleString('en-IN')}
            </small>
            <small className="text-danger fw-semibold d-inline-flex align-items-center gap-1" style={{ fontSize: '0.74rem' }}>
              <TrendingDown size={12} /> -1.6%
            </small>
          </div>
        </div>
      </div>

      <div className="col-12 col-md-6 col-xl-3">
        <div className="ledger-card kpi-card-net h-100">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="text-light fw-medium" style={{ fontSize: '0.88rem' }}>
              Net Cash Balance
            </span>
            <span className="badge-paid">{netCashBalance >= 0 ? 'Surplus' : 'Deficit'}</span>
          </div>

          <div className="my-2">
            <span className="kpi-amount" style={{ color: netCashBalance >= 0 ? '#f8fafc' : '#f87171' }}>
              {netCashBalance < 0 ? '-' : ''}₹{formatINR(Math.abs(netCashBalance))}
            </span>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-2">
            <small className="text-secondary" style={{ fontSize: '0.74rem' }}>
              Drawer: ₹{Math.round(cashInDrawer).toLocaleString('en-IN')}
            </small>
            <small className="text-info" style={{ fontSize: '0.74rem' }}>
              UPI: ₹{Math.round(upiBalance).toLocaleString('en-IN')}
            </small>
          </div>
        </div>
      </div>

      <div className="col-12 col-md-6 col-xl-3">
        <div className="ledger-card kpi-card-udhaar h-100">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="text-light fw-medium" style={{ fontSize: '0.88rem' }}>
              Khata / Pending Dues
            </span>
            {overdueCount > 0 ? (
              <span className="badge-overdue d-inline-flex align-items-center gap-1">
                <Clock size={11} /> {overdueCount} Overdue
              </span>
            ) : (
              <span className="badge-credit">All Clear</span>
            )}
          </div>

          <div className="my-2">
            <span className="kpi-amount" style={{ color: '#c4b5fd' }}>
              ₹{formatINR(customerReceivable + supplierPayable)}
            </span>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-2">
            <small className="text-success" style={{ fontSize: '0.74rem' }}>
              To Receive: ₹{Math.round(customerReceivable).toLocaleString('en-IN')}
            </small>
            <small className="text-warning" style={{ fontSize: '0.74rem' }}>
              To Pay: ₹{Math.round(supplierPayable).toLocaleString('en-IN')}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
