import React, { useState } from 'react';
import {
  Plus, X, Eye, Check, CheckCircle, Clock, XCircle, ShoppingCart,
} from 'lucide-react';

import './PurchaseOrders.css';
import { useInventory } from '../context/InventoryContext';

const TABS = [
  { key: 'all',       label: 'All Orders'  },
  { key: 'pending',   label: 'Pending'     },
  { key: 'approved',  label: 'Approved'    },
  { key: 'received',  label: 'Received'    },
  { key: 'cancelled', label: 'Cancelled'   },
];

const STATUS_CONFIG = {
  received:  { iconBg: '#F0FDF4', Icon: CheckCircle, iconColor: '#00C950', badgeClass: 'po-badge-received',  label: 'Received'  },
  approved:  { iconBg: '#EFF6FF', Icon: Check,       iconColor: '#2B7FFF', badgeClass: 'po-badge-approved',  label: 'Approved'  },
  pending:   { iconBg: '#FEFCE8', Icon: Clock,       iconColor: '#F0B100', badgeClass: 'po-badge-pending',   label: 'Pending'   },
  cancelled: { iconBg: '#FEF2F2', Icon: XCircle,     iconColor: '#FB2C36', badgeClass: 'po-badge-cancelled', label: 'Cancelled' },
};

/* ── Create Purchase Order Modal ── */
function CreateOrderModal({ isOpen, onClose, onAdd }) {
  const EMPTY_ITEM = { product: '', sku: '', qty: '', price: '' };
  const [form, setForm] = useState({
    supplier: '', contact: '', deliveryDate: '',
    shippingCost: '', notes: '',
  });
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [loading, setLoading] = useState(false);

  const changeForm = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const changeItem = (idx, field, val) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it));
  const addItem  = () => setItems(prev => [...prev, { ...EMPTY_ITEM }]);
  const removeItem = idx => setItems(prev => prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev);

  const submit = async e => {
    e.preventDefault();
    if (!form.supplier || !form.contact || !form.deliveryDate) {
      alert('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const total = items.reduce((s, it) => s + (parseFloat(it.price) || 0) * (parseFloat(it.qty) || 0), 0)
                  + (parseFloat(form.shippingCost) || 0);
      if (onAdd) onAdd({ ...form, items, total });
      setForm({ supplier: '', contact: '', deliveryDate: '', shippingCost: '', notes: '' });
      setItems([{ ...EMPTY_ITEM }]);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="cpo-modal-overlay" onClick={onClose}>
      <div className="cpo-modal-content" onClick={e => e.stopPropagation()}>
        <div className="cpo-modal-header">
          <h2>Create Purchase Order</h2>
          <button className="cpo-close-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <form id="create-po-form" className="cpo-form" onSubmit={submit}>
          {/* Supplier + Contact */}
          <div className="cpo-form-row">
            <div className="cpo-form-group">
              <label>Supplier *</label>
              <input type="text" name="supplier" placeholder="Supplier name"
                value={form.supplier} onChange={changeForm} />
            </div>
            <div className="cpo-form-group">
              <label>Supplier Contact *</label>
              <input type="email" name="contact" placeholder="email@supplier.com"
                value={form.contact} onChange={changeForm} />
            </div>
          </div>

          {/* Delivery Date */}
          <div className="cpo-form-group">
            <label>Expected Delivery Date *</label>
            <input type="date" name="deliveryDate"
              value={form.deliveryDate} onChange={changeForm} />
          </div>

          {/* Order Items */}
          <div>
            <div className="cpo-items-header">
              <span className="cpo-items-label">Order Items *</span>
              <button type="button" className="cpo-add-item-btn" onClick={addItem}>
                <Plus size={14} /> Add Item
              </button>
            </div>
            <div style={{ height: 8 }} />
            <div className="cpo-items-box">
              {items.map((item, idx) => (
                <div key={idx} className="cpo-item-row">
                  <div className="cpo-item-top">
                    <input className="cpo-item-input" type="text" placeholder="Product name"
                      value={item.product} onChange={e => changeItem(idx, 'product', e.target.value)} />
                    <input className="cpo-item-input" type="text" placeholder="SKU"
                      value={item.sku} onChange={e => changeItem(idx, 'sku', e.target.value)} />
                  </div>
                  <div className="cpo-item-bottom">
                    <input className="cpo-item-input" type="number" placeholder="Qty"
                      value={item.qty} onChange={e => changeItem(idx, 'qty', e.target.value)} />
                    <input className="cpo-item-input" type="number" placeholder="Unit price"
                      value={item.price} onChange={e => changeItem(idx, 'price', e.target.value)} />
                    <button type="button" className="cpo-remove-btn"
                      onClick={() => removeItem(idx)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Cost */}
          <div className="cpo-form-group">
            <label>Shipping Cost</label>
            <input type="number" name="shippingCost" placeholder="0"
              value={form.shippingCost} onChange={changeForm} />
          </div>

          {/* Notes */}
          <div className="cpo-form-group">
            <label>Notes</label>
            <textarea name="notes" placeholder="Additional notes..."
              value={form.notes} onChange={changeForm} />
          </div>
        </form>

        <div className="cpo-modal-footer">
          <button type="submit" form="create-po-form"
            className="cpo-submit-btn" disabled={loading}>
            {loading ? 'Creating...' : 'Create Purchase Order'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Order Card ── */
function OrderCard({ order, onMarkReceived, onApprove, onCancel }) {
  const cfg = STATUS_CONFIG[order.status];
  const Icon = cfg.Icon;

  return (
    <div className="po-order-card">
      {/* Top */}
      <div className="po-card-top">
        <div className="po-card-left">
          <div className="po-status-icon" style={{ background: cfg.iconBg }}>
            <Icon size={18} color={cfg.iconColor} />
          </div>
          <div className="po-card-info">
            <div className="po-card-id-row">
              <h3 className="po-order-id">{order.id}</h3>
              {order.isDemo && <span className="po-badge-demo">Demo</span>}
              <span className={`po-badge ${cfg.badgeClass}`}>{cfg.label}</span>
            </div>
            <p className="po-supplier-text">Supplier: {order.supplier}</p>
          </div>
        </div>
        <div className="po-card-right">
          <p className="po-total-amount">${order.total.toFixed(2)}</p>
          <p className="po-items-count">{order.items} item{order.items !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Meta */}
      <div className="po-card-meta">
        <span className="po-meta-text">Order Date: <strong>{order.orderDate}</strong></span>
        <span className="po-meta-text">Expected: <strong>{order.expectedDate}</strong></span>
        {order.receivedDate
          ? <span className="po-meta-text">Received: <strong>{order.receivedDate}</strong></span>
          : null}
        <span className="po-meta-text">Created By: <strong>{order.createdBy}</strong></span>
      </div>

      {/* Actions */}
      <div className="po-card-actions">
        <button className="po-action-btn">
          <Eye size={16} /> View Details
        </button>
        {order.status === 'approved' && (
          <button className="po-action-btn green" onClick={() => onMarkReceived(order.id)}>
            <Check size={16} /> Mark as Received
          </button>
        )}
        {order.status === 'pending' && (
          <>
            <button className="po-action-btn blue" onClick={() => onApprove(order.id)}>
              <Check size={16} /> Approve
            </button>
            <button className="po-action-btn red" onClick={() => onCancel(order.id)}>
              <X size={16} /> Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Page ── */
export default function PurchaseOrders() {
  const [activeTab, setActiveTab] = useState('all');
  const { purchaseOrders: orders, setOrderStatus, addPurchaseOrder } = useInventory();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAdd = async (data) => {
    try {
      await addPurchaseOrder({
        supplier: data.supplier,
        expected_date: data.deliveryDate,
        items: data.items,
        total_amount: data.total
      });
    } catch (e) {
      alert("Failed to create order");
    }
  };

  const markReceived = async (id) => {
    try { await setOrderStatus(id, 'received'); } catch (e) {}
  };
  const approve = async (id) => {
    try { await setOrderStatus(id, 'approved'); } catch (e) {}
  };
  const cancel  = async (id) => {
    try { await setOrderStatus(id, 'cancelled'); } catch (e) {}
  };

  const filtered = activeTab === 'all' ? orders : orders.filter(o => o.status === activeTab);

  return (
    <div className="po-page-container">
      {/* Header */}
      <div className="po-page-header">
        <div>
          <h2 className="po-page-title">Purchase Orders</h2>
          <p className="po-page-subtitle">Manage supplier orders and track deliveries</p>
        </div>
        <button className="po-create-btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Create Order
        </button>
      </div>

      {/* Main card */}
      <div className="po-main-card">
        {/* Tabs */}
        <div className="po-tab-list">
          {TABS.map(tab => (
            <button
              key={tab.key}
              className={`po-tab-btn${activeTab === tab.key ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders */}
        <div className="po-orders-list">
          {filtered.length === 0 ? (
            <p className="po-empty">No orders found for this filter.</p>
          ) : (
            filtered.map(o => (
              <OrderCard
                key={o.id}
                order={o}
                onMarkReceived={markReceived}
                onApprove={approve}
                onCancel={cancel}
              />
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      <CreateOrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
