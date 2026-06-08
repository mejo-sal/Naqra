import React, { useState } from "react";
import { Plus, Edit, Edit2, Trash2, DollarSign, TrendingDown, TrendingUp, Folder, X } from "lucide-react";
import "../../hr/components/hr-dashboard.css"; // Reuse shared styles
import "./chart-of-accounts.css";

import { useFinance } from "../context/FinanceContext";

const TYPE_STYLES = {
  Asset: { typeColor: "#1447E6", typeBg: "#DBEAFE", iconColor: "#2B7FFF" },
  Liability: { typeColor: "#C10007", typeBg: "#FFE2E2", iconColor: "#FB2C36" },
  Revenue: { typeColor: "#008236", typeBg: "#DCFCE7", iconColor: "#00C950" },
  Expense: { typeColor: "#CA3500", typeBg: "#FFEDD4", iconColor: "#FF6900" },
  Equity: { typeColor: "#AD46FF", typeBg: "#F3E8FF", iconColor: "#AD46FF" }
};

export default function ChartOfAccounts() {
  const { accounts, loading } = useFinance();
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({ id: "", name: "", type: "Asset", category: "", desc: "", balance: 0 });

  // Formatting helpers
  const formatCurrency = (val) => "$" + val.toLocaleString();

  // Dynamically calculate Top Cards
  const totalAssets = accounts.filter(a => a.type === "Asset").reduce((acc, curr) => acc + Number(curr.balance), 0);
  const totalLiabilities = accounts.filter(a => a.type === "Liability").reduce((acc, curr) => acc + Number(curr.balance), 0);
  const totalEquity = accounts.filter(a => a.type === "Equity").reduce((acc, curr) => acc + Number(curr.balance), 0);
  const totalRevenue = accounts.filter(a => a.type === "Revenue").reduce((acc, curr) => acc + Number(curr.balance), 0);
  const totalExpenses = accounts.filter(a => a.type === "Expense").reduce((acc, curr) => acc + Number(curr.balance), 0);

  const STAT_CARDS = [
    { title: "Total Assets", value: formatCurrency(totalAssets), iconColor: "#2B7FFF", icon: <DollarSign size={22} color="#2B7FFF" /> },
    { title: "Total Liabilities", value: formatCurrency(totalLiabilities), iconColor: "#FB2C36", icon: <TrendingDown size={22} color="#FB2C36" /> },
    { title: "Total Equity", value: formatCurrency(totalEquity), iconColor: "#AD46FF", icon: <Folder size={22} color="#AD46FF" /> },
    { title: "Total Revenue", value: formatCurrency(totalRevenue), iconColor: "#00C950", icon: <TrendingUp size={22} color="#00C950" /> },
    { title: "Total Expenses", value: formatCurrency(totalExpenses), iconColor: "#FF6900", icon: <TrendingDown size={22} color="#FF6900" /> }
  ];

  const handleDelete = (id) => {
    alert("Delete operation not yet supported via API context.");
  };

  const openAddModal = () => {
    setModalMode("add");
    setFormData({ id: "", name: "", type: "Asset", category: "", desc: "", balance: 0 });
    setIsModalOpen(true);
  };

  const openEditModal = (acc) => {
    setModalMode("edit");
    setFormData({ ...acc });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    alert("Save/Update operation not yet supported via API context.");
    setIsModalOpen(false);
  };

  return (
    <div className="coa-container">
      {/* Header */}
      <div className="coa-header">
        <div className="coa-header-title">
          <h2>Chart of Accounts</h2>
          <p>Manage your accounting structure and accounts</p>
        </div>
        <button onClick={openAddModal} className="coa-add-btn">
          <Plus size={16} />
          Add Account
        </button>
      </div>

      {/* Top Cards Row */}
      <div className="coa-stats-row">
        {STAT_CARDS.map((card, idx) => (
          <div key={idx} className="coa-stat-card">
            <div className="coa-stat-header">
              <span className="coa-stat-title">{card.title}</span>
              <span className="coa-stat-icon">{card.icon}</span>
            </div>
            <div className="coa-stat-value">{card.value}</div>
          </div>
        ))}
      </div>

      {/* Accounts List Container */}
      <div className="coa-card hr-card">
        <h3 className="coa-card-title">Accounts</h3>
        
        {accounts.length === 0 ? (
           <p className="coa-empty-msg">No accounts found. Create one.</p>
        ) : (
          <div className="coa-list-items">
            {accounts.map((acc, idx) => {
              const styles = TYPE_STYLES[acc.type] || TYPE_STYLES["Asset"];
              // Group by type conceptually
              const isFirstOfGroup = idx === 0 || accounts[idx - 1].type !== acc.type;

              return (
                <React.Fragment key={acc.id}>
                  {isFirstOfGroup && (
                    <div className="coa-type-group-header" style={{ marginTop: idx === 0 ? 0 : 8 }}>
                      <span style={{ color: styles.iconColor }}>
                        {acc.type === 'Asset' ? <DollarSign size={24} /> :
                         acc.type === 'Liability' ? <TrendingDown size={24} /> :
                         acc.type === 'Revenue' ? <TrendingUp size={24} /> :
                         acc.type === 'Equity' ? <Folder size={24} /> :
                         <TrendingDown size={24} />}
                      </span>
                      <span className="coa-type-group-title">{acc.type}</span>
                    </div>
                  )}
                  
                  <div className="coa-account-item">
                    {/* Left Side: Details */}
                    <div className="coa-account-details">
                      <div className="coa-account-info-row">
                        <span className="coa-account-code">{acc.id}</span>
                        <span className="coa-account-name">{acc.name}</span>
                        <span className="coa-account-badge" style={{ background: styles.typeBg, color: styles.typeColor }}>
                          {acc.type}
                        </span>
                      </div>
                      <div className="coa-account-category">{acc.category}</div>
                      <div className="coa-account-desc">{acc.desc}</div>
                    </div>

                    {/* Right Side: Balance & Actions */}
                    <div className="coa-account-right">
                      <div className="coa-balance-section">
                        <span className="coa-balance-label">Balance</span>
                        <span className="coa-balance-value">{formatCurrency(acc.balance)}</span>
                      </div>
                      
                      <div className="coa-actions">
                        <button onClick={() => openEditModal(acc)} className="coa-action-btn edit">
                          <Edit size={16} strokeWidth={1.33} color="#0A0A0A" />
                        </button>
                        <button onClick={() => handleDelete(acc.id)} className="coa-action-btn delete">
                          <Trash2 size={16} strokeWidth={1.33} color="#E7000B" />
                        </button>
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="coa-modal-overlay">
          <div className="coa-modal">
            <div className="coa-modal-header">
              <h2 className="coa-modal-title">
                {modalMode === "add" ? "Create New Account" : "Edit Account"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="coa-modal-close">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="coa-form">
              {/* Row 1: Account Code & Account Type */}
              <div className="coa-form-row">
                <div className="coa-form-group flex-1">
                  <label>Account Code *</label>
                  <input required disabled={modalMode === "edit"} type="text" value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} placeholder="1000" className="coa-input" />
                </div>
                <div className="coa-form-group flex-1">
                  <label>Account Type *</label>
                  <select required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="coa-select">
                    <option value="Asset">Asset</option>
                    <option value="Liability">Liability</option>
                    <option value="Equity">Equity</option>
                    <option value="Revenue">Revenue</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Account Name */}
              <div className="coa-form-group">
                <label>Account Name *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Cash in Bank" className="coa-input" />
              </div>

              {/* Row 3: Category and Balance */}
              <div className="coa-form-row">
                <div className="coa-form-group flex-1">
                  <label>Category</label>
                  <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Current Assets" className="coa-input" />
                </div>
                <div className="coa-form-group balance-width">
                  <label>Balance ($)</label>
                  <input required type="number" min="0" value={formData.balance} onChange={e => setFormData({...formData, balance: e.target.value})} placeholder="0" className="coa-input" />
                </div>
              </div>

              {/* Row 4: Description */}
              <div className="coa-form-group">
                <label>Description</label>
                <textarea value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} placeholder="Account description..." className="coa-textarea" />
              </div>

              {/* Row 5: Status */}
              <div className="coa-form-group">
                <label>Status</label>
                <select className="coa-select">
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>

              {/* Button */}
              <button type="submit" className="coa-submit-btn">
                {modalMode === "add" ? "Create Account" : "Update Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
