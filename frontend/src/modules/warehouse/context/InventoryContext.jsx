import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getProducts, getWarehouses, getPurchaseOrders, getStockMovements, getDashboardStats,
  createPurchaseOrder, updatePurchaseOrderStatus
} from '../services/inventoryApi';

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [stockMovements, setStockMovements] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, whs, pos, moves, sts] = await Promise.all([
        getProducts(),
        getWarehouses(),
        getPurchaseOrders(),
        getStockMovements(),
        getDashboardStats()
      ]);
      setProducts(prods);
      setWarehouses(whs);
      setPurchaseOrders(pos);
      setStockMovements(moves);
      setStats(sts);
    } catch (e) {
      console.error("Failed to fetch inventory data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addPurchaseOrder = async (data) => {
    const newPO = await createPurchaseOrder(data);
    setPurchaseOrders(prev => [newPO, ...prev]);
    return newPO;
  };

  const setOrderStatus = async (id, status) => {
    const updated = await updatePurchaseOrderStatus(id, status);
    setPurchaseOrders(prev => prev.map(po => po.id === id ? { ...po, status: updated.status || status } : po));
    return updated;
  };

  return (
    <InventoryContext.Provider value={{
      loading,
      products,
      warehouses,
      purchaseOrders,
      stockMovements,
      stats,
      addPurchaseOrder,
      setOrderStatus,
      refreshData: loadData
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export const useInventory = () => {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used inside <InventoryProvider>');
  return ctx;
};
