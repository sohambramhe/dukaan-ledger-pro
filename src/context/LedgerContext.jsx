import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { INITIAL_TRANSACTIONS } from '../data/mockTransactions';
import { useAuth } from './AuthContext';

const LedgerContext = createContext(null);

function getStorageKeyForUser(email) {
  const cleanEmail = (email || 'guest').trim().toLowerCase();
  return `dukaan_ledger_pro_txns_v5_${cleanEmail}`;
}

export function LedgerProvider({ children }) {
  const { user } = useAuth();
  const activeKey = getStorageKeyForUser(user?.email);

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(activeKey);
      return saved !== null ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  // Reload user's persisted transactions when active user changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(activeKey);
      if (saved !== null) {
        setTransactions(JSON.parse(saved));
      } else {
        setTransactions(INITIAL_TRANSACTIONS);
        localStorage.setItem(activeKey, JSON.stringify(INITIAL_TRANSACTIONS));
      }
    } catch {
      setTransactions(INITIAL_TRANSACTIONS);
    }
  }, [activeKey]);

  const [deletedRecord, setDeletedRecord] = useState(null);
  const undoTimerRef = useRef(null);

  const saveTransactions = (updater) => {
    setTransactions((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(activeKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const addTransaction = (txn) => {
    const total = Number(txn.totalAmount);
    const paid = Number(txn.paidAmount);
    const status = paid >= total ? 'Paid' : paid > 0 ? 'Partial' : 'Pending';

    const newEntry = {
      ...txn,
      id: `TXN-${Math.floor(100 + Math.random() * 900)}`,
      totalAmount: total,
      paidAmount: Math.min(total, paid),
      gstRate: Number(txn.gstRate || 0),
      status,
    };
    saveTransactions((prev) => [newEntry, ...prev]);
  };

  const updateTransaction = (id, updated) => {
    const total = Number(updated.totalAmount);
    const paid = Number(updated.paidAmount);
    const status = paid >= total ? 'Paid' : paid > 0 ? 'Partial' : 'Pending';

    saveTransactions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...updated,
              totalAmount: total,
              paidAmount: Math.min(total, paid),
              gstRate: Number(updated.gstRate || 0),
              status,
            }
          : item
      )
    );
  };

  const settleFullDue = (id) => {
    saveTransactions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, paidAmount: item.totalAmount, status: 'Paid' } : item
      )
    );
  };

  const deleteTransaction = (id) => {
    const targetIndex = transactions.findIndex((item) => item.id === id);
    if (targetIndex === -1) return;
    const targetItem = transactions[targetIndex];

    saveTransactions((prev) => prev.filter((item) => item.id !== id));
    setDeletedRecord({ item: targetItem, index: targetIndex });

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setDeletedRecord(null);
    }, 5000);
  };

  const undoDelete = () => {
    if (!deletedRecord) return;
    saveTransactions((prev) => {
      const copy = [...prev];
      copy.splice(deletedRecord.index, 0, deletedRecord.item);
      return copy;
    });
    setDeletedRecord(null);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  };

  const dismissUndo = () => {
    setDeletedRecord(null);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  };

  const resetDemoData = () => {
    saveTransactions(INITIAL_TRANSACTIONS);
    setDeletedRecord(null);
  };

  const clearAllTransactions = () => {
    saveTransactions([]);
    setDeletedRecord(null);
  };

  return (
    <LedgerContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        settleFullDue,
        deleteTransaction,
        deletedRecord,
        undoDelete,
        dismissUndo,
        resetDemoData,
        clearAllTransactions,
      }}
    >
      {children}
    </LedgerContext.Provider>
  );
}

export function useLedger() {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('useLedger must be used inside LedgerProvider');
  return ctx;
}
