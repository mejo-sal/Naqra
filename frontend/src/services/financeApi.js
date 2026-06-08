import apiFetch from './api';

export const getFinanceStats = () => apiFetch('/finance/dashboard/stats/');
export const getMonthlyStats = () => apiFetch('/finance/dashboard/monthly/');
export const getCashFlow = () => apiFetch('/finance/dashboard/cash-flow/');
export const getTransactions = () => apiFetch('/finance/dashboard/transactions/');

export const getAccounts = () => apiFetch('/finance/accounts/');
export const createAccount = (data) => apiFetch('/finance/accounts/', { method: 'POST', body: JSON.stringify(data) });

export const getInvoices = () => apiFetch('/finance/invoices/');
export const createInvoice = (data) => apiFetch('/finance/invoices/', { method: 'POST', body: JSON.stringify(data) });
