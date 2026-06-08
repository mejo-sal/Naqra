import React, { useState } from 'react';
import {
  Plus,
  Warehouse,
  MapPin,
  User,
  Box,
  Edit2,
  Trash2,
} from 'lucide-react';
import AddWarehouseModal from './AddWarehouseModal';
import './WarehouseManagement.css';

const INITIAL_WAREHOUSES = [
  {
    id: 1,
    name: 'Main Distribution Center',
    city: 'New York',
    address: '100 Logistics Blvd, New York, NY 10001',
    manager: 'Sarah Johnson',
    capacity: 50000,
    used: 32500,
    phone: '+1 (212) 555-0100',
    email: 'ny.hub@naqrah.com',
    status: 'active',
  },
  {
    id: 2,
    name: 'North Branch Warehouse',
    city: 'Chicago',
    address: '450 Industrial Ave, Chicago, IL 60601',
    manager: 'James Miller',
    capacity: 30000,
    used: 21000,
    phone: '+1 (312) 555-0200',
    email: 'chi.branch@naqrah.com',
    status: 'active',
  },
];

function WarehouseCard({ warehouse, onDelete }) {
  const capacity = warehouse.capacity || 0;
  const used = warehouse.used || 0;
  const pct = capacity > 0 ? Math.round((used / capacity) * 100) : 0;
  
  const city = warehouse.city || warehouse.location || 'Unknown City';
  const address = warehouse.address || warehouse.location || 'Unknown Address';

  return (
    <div className="wh-card">
      {/* Header */}
      <div className="wh-card-header">
        <div className="wh-card-icon-wrap">
          <Warehouse size={24} color="#155DFC" />
        </div>
        <div className="wh-card-title-block">
          <h3 className="wh-card-title">{warehouse.name}</h3>
          <div className="wh-card-location-row">
            <MapPin size={16} color="#99A1AF" />
            <span className="wh-card-city">{city}</span>
            <span className={warehouse.status === 'active' || warehouse.status === 'Active' ? 'wh-badge-active' : 'wh-badge-inactive'}>
              {warehouse.status || 'Active'}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="wh-card-body">
        {/* Address */}
        <p className="wh-card-address">{address}</p>

        {/* Manager & Capacity */}
        <div className="wh-card-meta-row">
          <div className="wh-card-meta-item">
            <User size={16} className="wh-meta-icon" />
            <div className="wh-meta-content">
              <span className="wh-meta-label">Manager</span>
              <span className="wh-meta-value">{warehouse.manager || 'Unassigned'}</span>
            </div>
          </div>
          <div className="wh-card-meta-item">
            <Box size={16} className="wh-meta-icon" />
            <div className="wh-meta-content">
              <span className="wh-meta-label">Capacity</span>
              <span className="wh-meta-value">{capacity.toLocaleString()} units</span>
            </div>
          </div>
        </div>

        {/* Contact */}
        <p className="wh-card-contact">Phone: {warehouse.phone || 'N/A'}</p>
        <p className="wh-card-contact">Email: {warehouse.email || 'N/A'}</p>

        {/* Storage Utilization */}
        <div className="wh-utilization-block">
          <div className="wh-util-top">
            <span className="wh-util-label">Storage Utilization</span>
            <span className="wh-util-pct">{pct}%</span>
          </div>
          <div className="wh-progress-track">
            <div className="wh-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="wh-util-bottom">
            <span className="wh-util-sub">{used.toLocaleString()} units</span>
            <span className="wh-util-sub">{capacity.toLocaleString()} max</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="wh-card-actions">
        <button className="wh-edit-btn">
          <Edit2 size={16} />
          Edit
        </button>
        <button className="wh-delete-btn" onClick={() => onDelete(warehouse.id)}>
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

import { useInventory } from '../context/InventoryContext';

export default function WarehouseManagement() {
  const { warehouses } = useInventory();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAdd = (data) => {
    alert("Add functionality pending API integration.");
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this warehouse?')) {
      alert("Delete functionality pending API integration.");
    }
  };

  return (
    <div className="wh-page-container">
      {/* Page Header */}
      <div className="wh-page-header">
        <div>
          <h2 className="wh-page-title">Warehouse Management</h2>
          <p className="wh-page-subtitle">Manage warehouse locations and capacity</p>
        </div>
        <button className="wh-add-btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} />
          Add Warehouse
        </button>
      </div>

      {/* Warehouse Cards */}
      <div className="wh-cards-grid">
        {warehouses.length === 0 ? (
          <div className="wh-empty">No warehouses yet. Click "Add Warehouse" to get started.</div>
        ) : (
          warehouses.map(w => (
            <WarehouseCard key={w.id} warehouse={w} onDelete={handleDelete} />
          ))
        )}
      </div>

      {/* Modal */}
      <AddWarehouseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
