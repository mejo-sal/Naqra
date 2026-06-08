import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import './AddWarehouseModal.css';

export default function AddWarehouseModal({ isOpen, onClose, onAdd }) {
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    manager: '',
    address: '',
    phone: '',
    email: '',
    capacity: '',
    status: 'active',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.city || !formData.manager || !formData.capacity) {
      alert('Please fill in all required fields');
      return;
    }
    setIsLoading(true);
    try {
      if (onAdd) onAdd(formData);
      setFormData({ name: '', city: '', manager: '', address: '', phone: '', email: '', capacity: '', status: 'active' });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="wh-modal-overlay" onClick={onClose}>
      <div className="wh-modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="wh-modal-header">
          <h2>Add New Warehouse</h2>
          <button className="wh-close-btn" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Form fields */}
        <form id="add-warehouse-form" className="wh-form" onSubmit={handleSubmit}>
          {/* Warehouse Name */}
          <div className="wh-form-group">
            <label>Warehouse Name *</label>
            <input type="text" name="name" placeholder="Main Warehouse"
              value={formData.name} onChange={handleChange} />
          </div>

          {/* Location / Manager */}
          <div className="wh-form-row">
            <div className="wh-form-group">
              <label>Location/City *</label>
              <input type="text" name="city" placeholder="New York"
                value={formData.city} onChange={handleChange} />
            </div>
            <div className="wh-form-group">
              <label>Manager *</label>
              <input type="text" name="manager" placeholder="John Smith"
                value={formData.manager} onChange={handleChange} />
            </div>
          </div>

          {/* Full Address */}
          <div className="wh-form-group">
            <label>Full Address</label>
            <textarea name="address" placeholder="123 Main St, City, State, ZIP"
              value={formData.address} onChange={handleChange} />
          </div>

          {/* Phone / Email */}
          <div className="wh-form-row">
            <div className="wh-form-group">
              <label>Phone</label>
              <input type="text" name="phone" placeholder="+1 (555) 123-4567"
                value={formData.phone} onChange={handleChange} />
            </div>
            <div className="wh-form-group">
              <label>Email</label>
              <input type="email" name="email" placeholder="warehouse@company.com"
                value={formData.email} onChange={handleChange} />
            </div>
          </div>

          {/* Storage Capacity */}
          <div className="wh-form-group">
            <label>Storage Capacity (units) *</label>
            <input type="number" name="capacity" placeholder="0"
              value={formData.capacity} onChange={handleChange} />
          </div>

          {/* Status */}
          <div className="wh-form-group">
            <label>Status</label>
            <div className="wh-select-wrapper">
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <ChevronDown className="wh-select-icon" size={16} />
            </div>
          </div>
        </form>

        {/* Footer — pinned submit button */}
        <div className="wh-modal-footer">
          <button
            type="submit"
            form="add-warehouse-form"
            className="wh-submit-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Adding...' : 'Add Warehouse'}
          </button>
        </div>
      </div>
    </div>
  );
}
