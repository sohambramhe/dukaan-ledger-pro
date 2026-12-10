import { useMemo } from 'react';
import { REFERENCE_TODAY } from '../data/mockTransactions';

export function useLedgerStats(transactions, filters) {
  const { dateRange, selectedCategory, selectedPayment, selectedStatus, debouncedSearch } = filters;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      if (dateRange === 'Today' && txn.date !== REFERENCE_TODAY) return false;
      if (dateRange === 'Last 7 Days' && txn.date < '2026-12-04') return false;
      if (selectedCategory !== 'All' && txn.category !== selectedCategory) return false;
      if (selectedPayment !== 'All' && txn.paymentMode !== selectedPayment) return false;

      const dueAmount = Math.max(0, txn.totalAmount - txn.paidAmount);
      const isOverdue = dueAmount > 0 && txn.dueDate && txn.dueDate < REFERENCE_TODAY;

      if (selectedStatus === 'Paid' && dueAmount > 0) return false;
      if (selectedStatus === 'Udhaar / Due' && dueAmount <= 0) return false;
      if (selectedStatus === 'Overdue' && !isOverdue) return false;

      if (debouncedSearch.trim() !== '') {
        const q = debouncedSearch.toLowerCase();
        const matchDesc = txn.description.toLowerCase().includes(q);
        const matchCat = txn.category.toLowerCase().includes(q);
        const matchMode = txn.paymentMode.toLowerCase().includes(q);
        const matchId = txn.id.toLowerCase().includes(q);
        if (!matchDesc && !matchCat && !matchMode && !matchId) return false;
      }

      return true;
    });
  }, [transactions, dateRange, selectedCategory, selectedPayment, selectedStatus, debouncedSearch]);

  const stats = useMemo(() => {
    let totalCashIn = 0;
    let totalCashOut = 0;
    let customerReceivable = 0;
    let supplierPayable = 0;
    let overdueCount = 0;
    let outputGst = 0;
    let inputGst = 0;
    let cashInDrawer = 0;
    let upiBalance = 0;
    let bankBalance = 0;

    filteredTransactions.forEach((t) => {
      const due = Math.max(0, t.totalAmount - t.paidAmount);
      const isOverdue = due > 0 && t.dueDate && t.dueDate < REFERENCE_TODAY;
      if (isOverdue) overdueCount += 1;

      const rate = Number(t.gstRate || 0);
      const gstComponent = rate > 0 ? t.totalAmount - t.totalAmount / (1 + rate / 100) : 0;

      if (t.type === 'Credit') {
        totalCashIn += t.paidAmount;
        customerReceivable += due;
        outputGst += gstComponent;
        if (t.paymentMode === 'Cash') cashInDrawer += t.paidAmount;
        else if (t.paymentMode === 'UPI') upiBalance += t.paidAmount;
        else bankBalance += t.paidAmount;
      } else {
        totalCashOut += t.paidAmount;
        supplierPayable += due;
        inputGst += gstComponent;
        if (t.paymentMode === 'Cash') cashInDrawer -= t.paidAmount;
        else if (t.paymentMode === 'UPI') upiBalance -= t.paidAmount;
        else bankBalance -= t.paidAmount;
      }
    });

    return {
      totalCashIn,
      totalCashOut,
      netCashBalance: totalCashIn - totalCashOut,
      customerReceivable,
      supplierPayable,
      overdueCount,
      outputGst,
      inputGst,
      netGstPayable: Math.max(0, outputGst - inputGst),
      cashInDrawer,
      upiBalance,
      bankBalance,
    };
  }, [filteredTransactions]);

  return { filteredTransactions, stats };
}
