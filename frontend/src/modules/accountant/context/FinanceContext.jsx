import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getAccounts, getInvoices, getPayments, getDashboardStats, createInvoice, createPayment
} from '../services/financeApi';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [accounts, setAccounts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [accs, invs, pays, sts] = await Promise.all([
        getAccounts(),
        getInvoices(),
        getPayments(),
        getDashboardStats()
      ]);
      setAccounts(accs);
      setInvoices(invs);
      setPayments(pays);
      setStats(sts);
    } catch (e) {
      console.error("Failed to fetch finance data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addInvoice = async (data) => {
    const newInvoice = await createInvoice(data);
    setInvoices(prev => [newInvoice, ...prev]);
    return newInvoice;
  };

  const addPayment = async (data) => {
    const newPayment = await createPayment(data);
    setPayments(prev => [newPayment, ...prev]);
    return newPayment;
  };

  return (
    <FinanceContext.Provider value={{
      loading,
      accounts,
      invoices,
      payments,
      stats,
      addInvoice,
      addPayment,
      refreshData: loadData
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside <FinanceProvider>');
  return ctx;
};
