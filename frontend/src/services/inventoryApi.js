import apiFetch from './api';

export const getInventoryStats = () => apiFetch('/inventory/dashboard/stats/');
export const getInventoryTurnover = () => apiFetch('/inventory/dashboard/turnover/');
export const getInventoryByCategory = () => apiFetch('/inventory/dashboard/by-category/');

export const getProducts = () => apiFetch('/inventory/products/');
export const createProduct = (data) => apiFetch('/inventory/products/', { method: 'POST', body: JSON.stringify(data) });

export const getWarehouses = () => apiFetch('/inventory/warehouses/');
export const getPurchaseOrders = () => apiFetch('/inventory/purchase-orders/');
export const getStockMovements = () => apiFetch('/inventory/stock-movements/');
