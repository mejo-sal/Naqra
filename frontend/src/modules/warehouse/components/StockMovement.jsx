import React, { useState } from 'react';
import {
  Plus,
  X,
  ChevronDown,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  SlidersHorizontal,
} from 'lucide-react';
import './StockMovement.css';

/* ── Static Movement Data ── */
const MOVEMENTS = [
  {
    id: 1,
    type: 'in',
    product: 'Ergonomic Office Chair',
    sku: 'FURN-001',
    quantity: '+50',
    qtyColor: '#00A63E',
    reason: 'Purchase Order',
    ref: 'PO-2025-001',
    warehouse: 'Main Distribution Center',
    date: '2025-02-15',
    by: 'John Doe',
    notes: 'Received initial shipment from supplier',
  },
  {
    id: 2,
    type: 'out',
    product: 'Wireless Mechanical Keyboard',
    sku: 'ELEC-KB-002',
    quantity: '-10',
    qtyColor: '#FB2C36',
    reason: 'Sales Order',
    ref: 'SO-2025-042',
    warehouse: 'Main Distribution Center',
    date: '2025-02-16',
    by: 'Jane Smith',
    notes: 'Fulfilled bulk order for tech startup',
  },
  {
    id: 3,
    type: 'transfer',
    product: 'Smart Inventory Scanner',
    sku: 'ELEC-SC-003',
    quantity: '+5',
    qtyColor: '#2B7FFF',
    reason: 'Rebalancing',
    ref: 'TR-2025-009',
    warehouseFrom: 'Main Distribution Center',
    warehouseTo: 'West Coast Hub',
    date: '2025-02-18',
    by: 'Mike Johnson',
    notes: 'Transferring stock to meet regional demand',
  },
  {
    id: 4,
    type: 'adjustment',
    product: 'Premium Copy Paper A4',
    sku: 'OFF-PPR-004',
    quantity: '-2',
    qtyColor: '#F0B100',
    reason: 'Damage',
    ref: 'ADJ-2025-015',
    warehouse: 'Texas Regional Depot',
    date: '2025-02-20',
    by: 'Sarah Connor',
    notes: 'Water damage during storage inspection',
  },
  {
    id: 5,
    type: 'in',
    product: 'Industrial Safety Gloves',
    sku: 'SAF-GLV-005',
    quantity: '+200',
    qtyColor: '#00A63E',
    reason: 'Purchase Order',
    ref: 'PO-2025-088',
    warehouse: 'Chicago Cold Storage',
    date: '2025-02-22',
    by: 'Robert Chen',
    notes: 'Winter safety gear restocking',
  },
];

const TABS = [
  { key: 'all',        label: 'All Movements' },
  { key: 'in',         label: 'Stock In'       },
  { key: 'out',        label: 'Stock Out'       },
  { key: 'transfer',   label: 'Transfers'       },
  { key: 'adjustment', label: 'Adjustments'     },
];

const TYPE_CONFIG = {
  in:         { iconBg: '#F0FDF4', iconColor: '#00C950', BadgeComp: () => <span className="sm-badge sm-badge-in">Stock In</span>,         Icon: ArrowDownLeft  },
  out:        { iconBg: '#FEF2F2', iconColor: '#FB2C36', BadgeComp: () => <span className="sm-badge sm-badge-out">Stock Out</span>,        Icon: ArrowUpRight   },
  transfer:   { iconBg: '#EFF6FF', iconColor: '#2B7FFF', BadgeComp: () => <span className="sm-badge sm-badge-transfer">Transfer</span>,    Icon: ArrowLeftRight },
  adjustment: { iconBg: '#FEFCE8', iconColor: '#F0B100', BadgeComp: () => <span className="sm-badge sm-badge-adjustment">Adjustment</span>, Icon: SlidersHorizontal },
};

/* ── Record Movement Modal ── */
function RecordMovementModal({ isOpen, onClose, onAdd }) {
  const [form, setForm] = useState({
    type: 'in', product: '', sku: '', quantity: '',
    warehouse: '', reason: '', ref: '', notes: '',
  });
  const [loading, setLoading] = useState(false);

  const change = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.product || !form.sku || !form.quantity || !form.warehouse || !form.reason) {
      alert('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      if (onAdd) onAdd(form);
      setForm({ type: 'in', product: '', sku: '', quantity: '', warehouse: '', reason: '', ref: '', notes: '' });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="rm-modal-overlay" onClick={onClose}>
      <div className="rm-modal-content" onClick={e => e.stopPropagation()}>
        <div className="rm-modal-header">
          <h2>Record Stock Movement</h2>
          <button className="rm-close-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <form id="record-movement-form" className="rm-form" onSubmit={submit}>
          {/* Movement Type */}
          <div className="rm-form-group">
            <label>Movement Type *</label>
            <div className="rm-select-wrapper">
              <select name="type" value={form.type} onChange={change}>
                <option value="in">Stock In (Receiving)</option>
                <option value="out">Stock Out (Dispatch)</option>
                <option value="transfer">Transfer</option>
                <option value="adjustment">Adjustment</option>
              </select>
              <ChevronDown className="rm-select-icon" size={16} />
            </div>
          </div>

          {/* Product Name + SKU */}
          <div className="rm-form-row">
            <div className="rm-form-group">
              <label>Product Name *</label>
              <input type="text" name="product" placeholder="Product name"
                value={form.product} onChange={change} />
            </div>
            <div className="rm-form-group">
              <label>SKU *</label>
              <input type="text" name="sku" placeholder="SKU-12345"
                value={form.sku} onChange={change} />
            </div>
          </div>

          {/* Quantity */}
          <div className="rm-form-group">
            <label>Quantity *</label>
            <input type="number" name="quantity" placeholder="0"
              value={form.quantity} onChange={change} />
          </div>

          {/* Warehouse */}
          <div className="rm-form-group">
            <label>Warehouse *</label>
            <div className="rm-select-wrapper">
              <select name="warehouse" value={form.warehouse} onChange={change}>
                <option value="">Select warehouse</option>
                <option value="Main Distribution Center">Main Distribution Center</option>
                <option value="North Branch Warehouse">North Branch Warehouse</option>
                <option value="West Coast Hub">West Coast Hub</option>
                <option value="Texas Regional Depot">Texas Regional Depot</option>
                <option value="Chicago Cold Storage">Chicago Cold Storage</option>
              </select>
              <ChevronDown className="rm-select-icon" size={16} />
            </div>
          </div>

          {/* Reason */}
          <div className="rm-form-group">
            <label>Reason *</label>
            <div className="rm-select-wrapper">
              <select name="reason" value={form.reason} onChange={change}>
                <option value="">Select reason</option>
                <option value="Purchase Order">Purchase Order</option>
                <option value="Sales Order">Sales Order</option>
                <option value="Rebalancing">Rebalancing</option>
                <option value="Damage">Damage</option>
                <option value="Expiry">Expiry</option>
                <option value="Audit Correction">Audit Correction</option>
              </select>
              <ChevronDown className="rm-select-icon" size={16} />
            </div>
          </div>

          {/* Reference Number */}
          <div className="rm-form-group">
            <label>Reference Number</label>
            <input type="text" name="ref" placeholder="PO-12345 or SO-67890"
              value={form.ref} onChange={change} />
          </div>

          {/* Notes */}
          <div className="rm-form-group">
            <label>Notes</label>
            <textarea name="notes" placeholder="Additional notes..."
              value={form.notes} onChange={change} />
          </div>
        </form>

        <div className="rm-modal-footer">
          <button type="submit" form="record-movement-form"
            className="rm-submit-btn" disabled={loading}>
            {loading ? 'Recording...' : 'Record Movement'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Movement Card ── */
function MovementCard({ m }) {
  const type = m.movement_type || m.type || 'in';
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG['in'];
  const Icon = cfg.Icon;
  const Badge = cfg.BadgeComp;
  
  const sign = type === 'out' || type === 'adjustment' ? '-' : '+';
  const qtyColor = type === 'out' || type === 'adjustment' ? '#FB2C36' : '#00A63E';

  return (
    <div className="sm-movement-card">
      {/* Top */}
      <div className="sm-card-top">
        <div className="sm-type-icon" style={{ background: cfg.iconBg }}>
          <Icon size={18} color={cfg.iconColor} />
        </div>
        <h3 className="sm-product-name">{m.product?.name || m.product || 'Unknown Product'}</h3>
        <Badge />
      </div>

      {/* Meta */}
      <div className="sm-card-meta">
        <span className="sm-meta-text">SKU: <strong>{m.product?.sku || m.sku || 'N/A'}</strong></span>
        <span className="sm-meta-text">
          Quantity: <strong style={{ color: qtyColor }}>{sign}{Math.abs(m.quantity)} units</strong>
        </span>
        <span className="sm-meta-text">Reason: <strong>{m.reason}</strong></span>
        <span className="sm-meta-text">Ref: <strong>{m.reference || m.ref || 'N/A'}</strong></span>
      </div>

      {/* Footer */}
      <div className="sm-card-footer">
        {type === 'transfer' ? (
          <span className="sm-footer-text">
            From <strong>&nbsp;{m.warehouse_from || m.warehouseFrom}&nbsp;</strong> → To <strong>&nbsp;{m.warehouse_to || m.warehouseTo}</strong>
          </span>
        ) : (
          <span className="sm-footer-text">Warehouse: <strong>&nbsp;{m.warehouse || 'N/A'}</strong></span>
        )}
        <span className="sm-separator">•</span>
        <span className="sm-footer-text">
          <Calendar size={12} />
          {m.date}
        </span>
        <span className="sm-separator">•</span>
        <span className="sm-footer-text">By {m.performed_by?.first_name || m.by || 'System'}</span>
      </div>

      {/* Notes */}
      {m.notes && (
        <div className="sm-card-notes">
          <p>{m.notes}</p>
        </div>
      )}
    </div>
  );
}

import { useInventory } from '../context/InventoryContext';

export default function StockMovement() {
  const [activeTab, setActiveTab] = useState('all');
  const { stockMovements: movements } = useInventory();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAdd = (form) => {
    alert("Record movement pending API integration.");
  };

  const filtered = activeTab === 'all'
    ? movements
    : movements.filter(m => (m.movement_type || m.type) === activeTab);

  return (
    <div className="sm-page-container">
      {/* Header */}
      <div className="sm-page-header">
        <div>
          <h2 className="sm-page-title">Stock Movement</h2>
          <p className="sm-page-subtitle">Track all inventory movements and transfers</p>
        </div>
        <button className="sm-record-btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} />
          Record Movement
        </button>
      </div>

      {/* Main card */}
      <div className="sm-main-card">
        {/* Tabs */}
        <div className="sm-tab-list">
          {TABS.map(tab => (
            <button
              key={tab.key}
              className={`sm-tab-btn${activeTab === tab.key ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Movement cards */}
        <div className="sm-movement-list">
          {filtered.length === 0 ? (
            <p style={{ color: '#9CA3AF', textAlign: 'center', padding: '40px 0' }}>
              No movements found for this filter.
            </p>
          ) : (
            filtered.map(m => <MovementCard key={m.id} m={m} />)
          )}
        </div>
      </div>

      {/* Modal */}
      <RecordMovementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
