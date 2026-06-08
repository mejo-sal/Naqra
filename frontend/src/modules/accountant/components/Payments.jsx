import React, { useState } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight, CreditCard, Calendar, X } from "lucide-react";
import "../../hr/components/hr-dashboard.css";
import "./Payments.css";

import { useFinance } from "../context/FinanceContext";

export default function Payments() {
  const { payments, addPayment } = useFinance();
  const [activeTab, setActiveTab] = useState("All Payments");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    type: "received",
    amount: "",
    from: "",
    to: "",
    method: "BANK TRANSFER",
    category: "",
    date: "",
    ref: "",
    invoice: "",
    desc: ""
  });

  const TABS = ["All Payments", "Money Received", "Money Sent"];

  const filteredPayments = activeTab === "All Payments"
    ? payments
    : payments.filter(p => activeTab === "Money Received" ? p.type === "received" : p.type === "sent");

  const totalReceived = payments.filter(p => p.type === "received").reduce((acc, p) => acc + p.amount, 0);
  const receivedCount = payments.filter(p => p.type === "received").length;

  const totalSent = payments.filter(p => p.type === "sent").reduce((acc, p) => acc + p.amount, 0);
  const sentCount = payments.filter(p => p.type === "sent").length;

  const netCashFlow = totalReceived - totalSent;

  const formatCurrency = (val) => "$" + Number(val).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  const handleSave = async (e) => {
    e.preventDefault();
    const newPayment = {
      id: `PAY-2025-${String(payments.length + 1).padStart(3, '0')}`,
      type: formData.type,
      status: "Completed",
      method: formData.method,
      from: formData.type === "received" ? formData.from : "Naqrah ERP",
      to: formData.type === "sent" ? formData.to : "Naqrah ERP",
      category: formData.category || "General",
      date: formData.date || new Date().toISOString().split('T')[0],
      ref: formData.ref || `TXN-${Math.floor(Math.random() * 100000000)}`,
      invoice: formData.invoice || "N/A",
      desc: formData.desc || "Manual Payment Entry",
      amount: Number(formData.amount) || 0
    };

    try {
      await addPayment(newPayment);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save payment.");
    }
  };

  const openModal = () => {
    setFormData({
      type: "received", amount: "", from: "", to: "", method: "BANK TRANSFER",
      category: "", date: "", ref: "", invoice: "", desc: ""
    });
    setIsModalOpen(true);
  };

  return (
    <div className="payments-container">

      {/* Header */}
      <div className="payments-header">
        <div>
          <h2 className="payments-title">Payments & Receipts</h2>
          <p className="payments-subtitle">Track all money received and paid</p>
        </div>
        <button className="btn-record-payment" onClick={openModal}>
          <Plus size={16} /> Record Payment
        </button>
      </div>

      {/* Stats */}
      <div className="payments-stats-wrapper">

        {/* Money Received */}
        <div className="payment-stat-card">
          <div className="stat-header">
            <span className="stat-title">Money Received</span>
            <div className="stat-icon-received"><ArrowDownLeft size={24} /></div>
          </div>
          <div className="stat-amount stat-amount-received">+{formatCurrency(totalReceived)}</div>
          <span className="stat-desc">{receivedCount} transactions</span>
        </div>

        {/* Money Sent */}
        <div className="payment-stat-card">
          <div className="stat-header">
            <span className="stat-title">Money Sent</span>
            <div className="stat-icon-sent"><ArrowUpRight size={24} /></div>
          </div>
          <div className="stat-amount stat-amount-sent">-${totalSent}</div>
          <span className="stat-desc">{sentCount} transactions</span>
        </div>

        {/* Net Cash Flow */}
        <div className="payment-stat-card">
          <div className="stat-header">
            <span className="stat-title">Net Cash Flow</span>
            <div className="stat-icon-net"><CreditCard size={24} /></div>
          </div>
          <div className={`stat-amount ${netCashFlow >= 0 ? "stat-amount-received" : "stat-amount-sent"}`}>
            {netCashFlow >= 0 ? "+" : "-"}{formatCurrency(Math.abs(netCashFlow))}
          </div>
          <span className="stat-desc">Current period</span>
        </div>

      </div>

      {/* Main List Card */}
      <div className="payments-main-card">

        {/* Tabs */}
        <div className="payments-tabs-wrapper">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`payment-tab-button ${activeTab === tab ? "active" : ""}`}>
              {tab}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="payments-list">
          {filteredPayments.map(pay => (
            <div key={pay.id} className="payment-item">

              {/* Icon Column */}
              <div className={`payment-icon-col ${pay.type}`}>
                {pay.type === "received" ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
              </div>

              {/* Content Column */}
              <div className="payment-content-col">

                {/* Top Row */}
                <div className="payment-row-1">
                  <div className="payment-tags">
                    <span className="payment-id">{pay.id}</span>
                    <span className="payment-badge-status">{pay.status}</span>
                    <span className="payment-badge-method">{pay.method}</span>
                  </div>
                  <div className={`payment-amount ${pay.type}`}>
                    {pay.type === "received" ? "+" : "-"}{formatCurrency(pay.amount)}
                  </div>
                </div>

                {/* Second Row */}
                <div className="payment-row-2">
                  <div className="payment-info-group">
                    <div className="payment-info-item">
                      <span className="payment-info-label">From:</span>
                      <span className="payment-info-value">{pay.from}</span>
                    </div>
                    <div className="payment-info-item">
                      <span className="payment-info-label">To:</span>
                      <span className="payment-info-value">{pay.to}</span>
                    </div>
                    <div className="payment-info-item">
                      <span className="payment-info-label">Category:</span>
                      <span className="payment-info-value">{pay.category}</span>
                    </div>
                  </div>
                  <div className="payment-date">
                    <Calendar size={16} color="#99A1AF" /> {pay.date}
                  </div>
                </div>

                {/* Third Row */}
                <div className="payment-row-3">
                  <span>Ref: {pay.ref}</span>
                  <span>Invoice: {pay.invoice}</span>
                </div>

                {/* Fourth Row */}
                <div className="payment-row-4">
                  {pay.desc}
                </div>

              </div>
            </div>
          ))}

          {filteredPayments.length === 0 && (
            <div className="empty-state">
              No transactions found for this category.
            </div>
          )}
        </div>
      </div>

      {/* Record Payment Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Record Payment</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="btn-close"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="record-payment-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Payment Type *</label>
                  <select required value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="form-input">
                    <option value="received">Money Received</option>
                    <option value="sent">Money Sent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount ($) *</label>
                  <input required type="number" min="1" placeholder="0.00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} className="form-input" />
                </div>
              </div>

              <div className="form-row">
                {formData.type === "received" ? (
                  <div className="form-group">
                    <label className="form-label">From (Customer/Client) *</label>
                    <input required type="text" placeholder="e.g. ABC Corporation" value={formData.from} onChange={e => setFormData({ ...formData, from: e.target.value })} className="form-input" />
                  </div>
                ) : (
                  <div className="form-group">
                    <label className="form-label">To (Vendor/Supplier) *</label>
                    <input required type="text" placeholder="e.g. Software Services Ltd" value={formData.to} onChange={e => setFormData({ ...formData, to: e.target.value })} className="form-input" />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Payment Method *</label>
                  <select required value={formData.method} onChange={e => setFormData({ ...formData, method: e.target.value })} className="form-input">
                    <option value="BANK TRANSFER">Bank Transfer</option>
                    <option value="CREDIT CARD">Credit Card</option>
                    <option value="CASH">Cash</option>
                    <option value="CHECK">Check</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <input required type="text" placeholder="e.g. Service Revenue" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="form-input" style={{ color: formData.date ? "#0A0A0A" : "#717182" }} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Reference Number</label>
                  <input type="text" placeholder="e.g. TXN-1234" value={formData.ref} onChange={e => setFormData({ ...formData, ref: e.target.value })} className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Invoice Number</label>
                  <input type="text" placeholder="e.g. INV-001" value={formData.invoice} onChange={e => setFormData({ ...formData, invoice: e.target.value })} className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea placeholder="Payment details..." value={formData.desc} onChange={e => setFormData({ ...formData, desc: e.target.value })} className="form-textarea" />
              </div>

              <button type="submit" className="btn-submit">
                Save Record
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
