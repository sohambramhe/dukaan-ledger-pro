import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const USER_STORAGE_KEY = 'dukaan_ledger_pro_user_v5';
const ACCOUNTS_STORAGE_KEY = 'dukaan_ledger_pro_accounts_v5';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const readAccounts = () => {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const writeAccounts = (accounts) => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // ignore storage errors
    }
  };

  const persistUser = (updatedUser) => {
    setUser(updatedUser);
    try {
      if (updatedUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
        // Always persist user profile keyed by email so logout/login or page refresh never loses settings
        const accounts = readAccounts();
        const emailKey = updatedUser.email?.trim().toLowerCase();
        if (emailKey) {
          accounts[emailKey] = {
            ...(accounts[emailKey] || {}),
            ...updatedUser,
          };
          writeAccounts(accounts);
        }
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  // Register a new user with their Dukaan Name
  const signup = ({ shopName, ownerName, email, password, gstin = '' }) => {
    if (!shopName.trim()) {
      return { success: false, message: 'Dukaan / Shop Name is required.' };
    }
    if (!ownerName.trim()) {
      return { success: false, message: 'Owner Name is required.' };
    }
    if (!email.trim() || !password || password.length < 4) {
      return { success: false, message: 'Enter a valid email and password (min 4 characters).' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readAccounts();

    if (accounts[normalizedEmail]) {
      return { success: false, message: 'An account with this email already exists. Please login.' };
    }

    const newProfile = {
      name: ownerName.trim(),
      email: normalizedEmail,
      password,
      shopName: shopName.trim(),
      gstin: gstin.trim().toUpperCase(),
      phone: '',
      address: '',
      defaultGst: 5,
      role: 'Owner',
    };

    accounts[normalizedEmail] = newProfile;
    writeAccounts(accounts);

    const { password: _, ...sessionUser } = newProfile;
    persistUser(sessionUser);
    return { success: true };
  };

  const login = (email, password) => {
    if (!email || !password || password.length < 4) {
      return {
        success: false,
        message: 'Please enter a valid email and password (minimum 4 characters).',
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readAccounts();

    // 1. If this email already exists in localStorage (signed up OR previously edited settings)
    if (accounts[normalizedEmail]) {
      if (accounts[normalizedEmail].password && accounts[normalizedEmail].password !== password) {
        return { success: false, message: 'Incorrect password for this account.' };
      }
      const { password: _, ...sessionUser } = accounts[normalizedEmail];
      persistUser(sessionUser);
      return { success: true };
    }

    // 2. Demo admin account comes pre-configured with Shree Ganesh General Store
    if (normalizedEmail === 'admin@dukaanledger.in') {
      const demoOwner = {
        name: 'Soham Bramhe (Owner)',
        email: normalizedEmail,
        shopName: 'Shree Ganesh General Store',
        gstin: '27AABCS1429B1Z5',
        phone: '+91 98230 45120',
        address: 'Shivajinagar, Pune, Maharashtra',
        defaultGst: 5,
        role: 'Admin',
      };
      persistUser(demoOwner);
      return { success: true };
    }

    // 3. Any brand-new user logging in starts with empty shopName so dashboard shows "+ Add Dukaan Name"
    const newVisitorOwner = {
      name: normalizedEmail.split('@')[0],
      email: normalizedEmail,
      shopName: '',
      gstin: '',
      phone: '',
      address: '',
      defaultGst: 5,
      role: 'Owner',
    };

    persistUser(newVisitorOwner);
    return { success: true };
  };

  // Edit Dukaan / Shop Profile & Preferences and save immediately to localStorage
  const updateShopProfile = (updates) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updatedUser = {
        ...prevUser,
        ...updates,
      };
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
        const accounts = readAccounts();
        const emailKey = updatedUser.email?.trim().toLowerCase();
        if (emailKey) {
          accounts[emailKey] = {
            ...(accounts[emailKey] || {}),
            ...updatedUser,
          };
          writeAccounts(accounts);
        }
      } catch {
        // ignore storage errors
      }
      return updatedUser;
    });
  };

  // Delete / Clear Dukaan Name & Shop Details
  const deleteShopDetails = () => {
    updateShopProfile({
      shopName: '',
      gstin: '',
      phone: '',
      address: '',
    });
  };

  const logout = () => {
    persistUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signup,
        login,
        updateShopProfile,
        deleteShopDetails,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
