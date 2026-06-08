import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Package, 
  Tag, 
  DollarSign, 
  BarChart2, 
  MapPin, 
  Factory 
} from 'lucide-react';
import AddProductModal from './AddProductModal';
import './WarehouseDashboard.css';

import { useInventory } from '../context/InventoryContext';

export default function ProductManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { products } = useInventory();

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      alert("Delete functionality pending API integration.");
    }
  };

  return (
    <div className="product-mgmt-container">
      {/* Header Section */}
      <div className="product-mgmt-header">
        <div className="header-text">
          <h2 className="product-mgmt-title">Product Management</h2>
          <p className="product-mgmt-subtitle">Manage your product catalog and specifications</p>
        </div>
        <button className="add-product-btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Main Card Container */}
      <div className="product-list-card">
        {/* Search Bar */}
        <div className="search-container">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search products by name, SKU, or category..." 
              className="product-search-input"
            />
          </div>
        </div>

        {/* Product List */}
        <div className="product-items-list">
          {products.map((product) => {
            const stockColor = product.stock_status === 'out-of-stock' ? '#EF4444' : 
                               product.stock_status === 'low-stock' ? '#F59E0B' : '#10B981';
            
            return (
            <div key={product.id} className="product-item-card">
              <div className="product-item-main">
                {/* Product Info Left */}
                <div className="product-info-top">
                  <div className="product-icon-box">
                    <Package size={20} color="#4F39F6" />
                  </div>
                  <h3 className="product-name">{product.name}</h3>
                  {product.is_demo && <span className="badge-demo">Demo</span>}
                  <span className="badge-active">{product.status}</span>
                  
                  <div className="product-actions">
                    <button className="action-btn edit"><Edit2 size={16} /></button>
                    <button className="action-btn delete" onClick={() => handleDelete(product.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Product Details Grid */}
                <div className="product-details-grid">
                  <div className="detail-col">
                    <span className="detail-label">SKU</span>
                    <span className="detail-value">{product.sku}</span>
                  </div>
                  <div className="detail-col">
                    <span className="detail-label">Category</span>
                    <span className="detail-value">{product.category || 'Uncategorized'}</span>
                  </div>
                  <div className="detail-col">
                    <span className="detail-label">Price</span>
                    <span className="detail-value">${parseFloat(product.price).toFixed(2)}</span>
                  </div>
                  <div className="detail-col">
                    <span className="detail-label">Stock</span>
                    <span className="detail-value" style={{ color: stockColor }}>
                      {product.stock_quantity} units
                    </span>
                  </div>
                </div>

                {/* Description Box */}
                <div className="product-desc-box">
                  <p>{product.description || 'No description available.'}</p>
                </div>

                {/* Footer Metadata */}
                <div className="product-item-footer">
                  <div className="footer-meta">
                    <BarChart2 size={14} />
                    <span>{product.barcode || 'N/A'}</span>
                  </div>
                  <div className="footer-meta">
                    <span>Supplier: {product.supplier || 'N/A'}</span>
                  </div>
                  <div className="footer-meta">
                    <span>Warehouse ID: {product.warehouse || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          )})}
        </div>
      </div>

      {/* Add Product Modal */}
      <AddProductModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
