import apiFetch from '../../../services/api';

export const getDashboardStats = async () => {
  try { return await apiFetch('/inventory/dashboard/stats/'); } catch { return {}; }
};

export const getProducts = async () => {
  try {
    const res = await apiFetch('/inventory/products/');
    return res.results || res || [];
  } catch { return []; }
};

export const getWarehouses = async () => {
  try {
    const res = await apiFetch('/inventory/warehouses/');
    return res.results || res || [];
  } catch { return []; }
};

export const getPurchaseOrders = async () => {
  try {
    const res = await apiFetch('/inventory/purchase-orders/');
    return res.results || res || [];
  } catch { return []; }
};

export const createPurchaseOrder = async (data) => {
  return await apiFetch('/inventory/purchase-orders/', {
    method: 'POST',
    body: JSON.stringify(data)
  });
};

export const updatePurchaseOrderStatus = async (id, status) => {
  return await apiFetch(`/inventory/purchase-orders/${id}/status/`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
};

export const getStockMovements = async () => {
  try {
    const res = await apiFetch('/inventory/stock-movements/');
    return res.results || res || [];
  } catch { return []; }
};
