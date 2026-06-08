import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import './AddProductModal.css';

export default function AddProductModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    productName: '',
    sku: '',
    barcode: '',
    category: '',
    description: '',
    sellingPrice: '',
    costPrice: '',
    supplier: '',
    warehouse: '',
    minQuantity: '',
    maxQuantity: '',
    unit: 'piece',
    status: 'active',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.productName || !formData.sku || !formData.category || !formData.sellingPrice || !formData.costPrice) {
      alert('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    
    try {
      // API call to add product
      const response = await fetch('/api/warehouse/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert('Product added successfully!');
        // Reset form
        setFormData({
          productName: '',
          sku: '',
          barcode: '',
          category: '',
          description: '',
          sellingPrice: '',
          costPrice: '',
          supplier: '',
          warehouse: '',
          minQuantity: '',
          maxQuantity: '',
          unit: 'piece',
          status: 'active',
        });
        onClose();
      } else {
        alert('Failed to add product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Error adding product');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Product</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form id="add-product-form" className="product-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Product Name *</label>
              <input 
                type="text" 
                name="productName"
                placeholder="Enter product name"
                value={formData.productName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>SKU *</label>
              <input 
                type="text" 
                name="sku"
                placeholder="SKU-12345"
                value={formData.sku}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Barcode</label>
              <input 
                type="text" 
                name="barcode"
                placeholder="1234567890123"
                value={formData.barcode}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <div className="select-wrapper">
                <select 
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="">Select category</option>
                  <option value="electronics">Electronics</option>
                  <option value="furniture">Furniture</option>
                  <option value="clothing">Clothing</option>
                </select>
                <ChevronDown className="select-icon" size={16} />
              </div>
            </div>
          </div>

          <div className="form-group full-width">
            <label>Description</label>
            <textarea 
              name="description"
              placeholder="Product description..." 
              rows="2"
              value={formData.description}
              onChange={handleChange}
            ></textarea>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Selling Price *</label>
              <input 
                type="number" 
                name="sellingPrice"
                placeholder="0"
                value={formData.sellingPrice}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Cost Price *</label>
              <input 
                type="number" 
                name="costPrice"
                placeholder="0"
                value={formData.costPrice}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row three-cols">
            <div className="form-group">
              <label>Supplier</label>
              <input 
                type="text" 
                name="supplier"
                placeholder="Supplier name"
                value={formData.supplier}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Warehouse</label>
              <div className="select-wrapper">
                <select 
                  name="warehouse"
                  value={formData.warehouse}
                  onChange={handleChange}
                >
                  <option value="">Select warehouse</option>
                  <option value="main">Main Warehouse</option>
                  <option value="north">North Branch</option>
                  <option value="south">South Branch</option>
                </select>
                <ChevronDown className="select-icon" size={16} />
              </div>
            </div>
            <div className="form-group">
              <label>Status</label>
              <div className="select-wrapper">
                <select 
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <ChevronDown className="select-icon" size={16} />
              </div>
            </div>
          </div>

          <div className="form-row three-cols">
            <div className="form-group">
              <label>Min Quantity *</label>
              <input 
                type="number" 
                name="minQuantity"
                placeholder="0"
                value={formData.minQuantity}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Max Quantity *</label>
              <input 
                type="number" 
                name="maxQuantity"
                placeholder="0"
                value={formData.maxQuantity}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <div className="select-wrapper">
                <select 
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                >
                  <option value="piece">Piece</option>
                  <option value="box">Box</option>
                  <option value="kg">KG</option>
                </select>
                <ChevronDown className="select-icon" size={16} />
              </div>
            </div>
          </div>
        </form>
        <div className="modal-footer">
          <button 
            type="submit"
            form="add-product-form"
            className="submit-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Adding...' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
