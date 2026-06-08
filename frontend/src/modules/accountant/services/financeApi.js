import apiFetch from '../../../services/api';

export const getDashboardStats = async () => {
  try { return await apiFetch('/finance/dashboard/stats/'); } catch { return {}; }
};

export const getAccounts = async () => {
  try {
    const res = await apiFetch('/finance/accounts/');
    return res.results || res || [];
  } catch { return []; }
};

export const getInvoices = async () => {
  try {
    const res = await apiFetch('/finance/invoices/');
    return res.results || res || [];
  } catch { return []; }
};

export const createInvoice = async (data) => {
  return await apiFetch('/finance/invoices/', {
    method: 'POST',
    body: JSON.stringify(data)
  });
};

export const getPayments = async () => {
  try {
    const res = await apiFetch('/finance/payments/');
    return res.results || res || [];
  } catch { return []; }
};

export const createPayment = async (data) => {
  return await apiFetch('/finance/payments/', {
    method: 'POST',
    body: JSON.stringify(data)
  });
};
