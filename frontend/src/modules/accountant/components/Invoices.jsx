import React, { useState } from "react";
import { Plus, Eye, Download, Check, Clock, AlertCircle, FileText, X } from "lucide-react";
import "../../hr/components/hr-dashboard.css";
import "./Invoices.css";

import { useFinance } from "../context/FinanceContext";

export default function Invoices() {
  const { invoices, addInvoice, loading } = useFinance();
  const [activeTab, setActiveTab] = useState("All Invoices");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState(null);

  const [formData, setFormData] = useState({
    id: "", type: "Sales Invoice", client: "", email: "", dueDate: "",
    lineItems: [{ desc: "", qty: 1, rate: 0, amount: 0 }],
    tax: 0, discount: 0, notes: "", paymentTerms: "", status: "Draft"
  });

  const TABS = ["All Invoices", "Draft", "Sent", "Paid", "Overdue"];

  const totalInvoiced = invoices.reduce((acc, inv) => acc + Number(inv.amount), 0);
  const totalPaid = invoices.filter(inv => inv.status === "Paid").reduce((acc, inv) => acc + Number(inv.amount), 0);
  const totalPending = invoices.filter(inv => inv.status === "Sent" || inv.status === "Draft").reduce((acc, inv) => acc + Number(inv.amount), 0);
  const totalOverdue = invoices.filter(inv => inv.status === "Overdue").reduce((acc, inv) => acc + Number(inv.amount), 0);

  const formatCurrency = (val) => "$" + Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatCurrencyNoDec = (val) => "$" + Number(val).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  const filteredInvoices = activeTab === "All Invoices"
    ? invoices
    : invoices.filter(inv => inv.status === activeTab);

  const handleLineItemChange = (index, field, value) => {
    const newItems = [...formData.lineItems];
    newItems[index][field] = value;

    // Auto-update amount if qty or rate changes
    if (field === 'qty' || field === 'rate') {
      newItems[index].amount = Number(newItems[index].qty) * Number(newItems[index].rate);
    }

    setFormData({ ...formData, lineItems: newItems });
  };

  const addLineItem = () => {
    setFormData({ ...formData, lineItems: [...formData.lineItems, { desc: "", qty: 1, rate: 0, amount: 0 }] });
  };

  const removeLineItem = (index) => {
    const newItems = formData.lineItems.filter((_, i) => i !== index);
    setFormData({ ...formData, lineItems: newItems.length ? newItems : [{ desc: "", qty: 1, rate: 0, amount: 0 }] });
  };

  const calculateSubtotal = () => formData.lineItems.reduce((acc, item) => acc + Number(item.amount), 0);
  const calculateTotal = () => {
    const sub = calculateSubtotal();
    return sub + (sub * (formData.tax / 100)) - (sub * (formData.discount / 100));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const invoiceId = formData.id || `INV-2025-00${invoices.length + 1}`;
    if (invoices.some(inv => inv.id === invoiceId)) {
      alert("Invoice ID already exists!");
      return;
    }

    const newInvoice = {
      id: invoiceId,
      client: formData.client,
      email: formData.email,
      amount: calculateTotal(),
      items: formData.lineItems.length,
      dueDate: formData.dueDate || "2025-12-31",
      status: formData.status,
      invoice_type: formData.type === "Sales Invoice" ? "sales" : "purchase"
    };

    try {
      await addInvoice(newInvoice);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save invoice.");
    }
  };

  const getStatusIcon = (status) => {
    if (status === "Paid") return <Check size={18} color="#00C950" />;
    if (status === "Overdue") return <AlertCircle size={18} color="#E7000B" />;
    if (status === "Draft") return <FileText size={18} color="#6A7282" />;
    return <Clock size={18} color="#155DFC" />; // Sent
  };

  const getStatusBg = (status) => {
    if (status === "Paid") return { bg: "#DCFCE7", text: "#008236" };
    if (status === "Overdue") return { bg: "#FFE2E2", text: "#C10007" };
    if (status === "Draft") return { bg: "#F3F3F5", text: "#4A5565" };
    return { bg: "#DBEAFE", text: "#1447E6" }; // Sent
  };

  return (
    <div className="invoices-container">

      <div className="invoices-header">
        <div>
          <h2 className="invoices-title">Invoices</h2>
          <p className="invoices-subtitle">Manage sales and purchase invoices</p>
        </div>
        <button onClick={() => {
          setFormData({ id: "", type: "Sales Invoice", client: "", email: "", dueDate: "", lineItems: [{ desc: "", qty: 1, rate: 0, amount: 0 }], tax: 0, discount: 0, notes: "", paymentTerms: "", status: "Draft" });
          setIsModalOpen(true);
        }} className="btn-create-invoice">
          <Plus size={16} />
          Create Invoice
        </button>
      </div>

      <div className="stats-container">
        {[
          { title: "Total Invoiced", value: formatCurrencyNoDec(totalInvoiced) },
          { title: "Paid", value: formatCurrencyNoDec(totalPaid) },
          { title: "Pending", value: formatCurrencyNoDec(totalPending) },
          { title: "Overdue", value: formatCurrencyNoDec(totalOverdue) }
        ].map((card, idx) => (
          <div key={idx} className="hr-stat-card stat-card">
            <span className="stat-title">{card.title}</span>
            <div className="stat-value">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="hr-card main-card">
        <div className="tabs-wrapper">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`tab-button ${activeTab === tab ? "active" : ""}`}>
              {tab}
            </button>
          ))}
        </div>

        <div className="list-wrapper">
          {filteredInvoices.length === 0 ? (
            <div className="empty-state">
              <FileText size={48} color="#D0D5DD" strokeWidth={1.5} />
              <p className="empty-state-text">No invoices found.</p>
            </div>
          ) : (
            filteredInvoices.map((inv) => {
              const statusStyle = getStatusBg(inv.status);
              return (
                <div key={inv.id} className="invoice-item">
                  <div className="invoice-item-header">
                    <div className="invoice-icon-wrapper">
                      <div className="invoice-icon-inner">{getStatusIcon(inv.status)}</div>
                      <div className="invoice-details">
                        <div className="invoice-title-row">
                          <span className="invoice-id">{inv.id}</span>
                          <span className="status-badge" style={{ background: statusStyle.bg, color: statusStyle.text }}>{inv.status}</span>
                          <span className="type-badge">{inv.type}</span>
                        </div>
                        <span className="client-name">{inv.client}</span>
                      </div>
                    </div>
                    <div className="amount-section">
                      <span className="amount-value">{formatCurrencyNoDec(inv.amount)}.00</span>
                      <span className="items-count">{inv.items} items</span>
                    </div>
                  </div>

                  <div className="info-row">
                    <div>Date: <span>{inv.date}</span></div>
                    <div>Due: <span>{inv.dueDate}</span></div>
                    <div>Email: <span>{inv.email}</span></div>
                  </div>

                  <div className="action-buttons">
                    <button onClick={() => setViewingInvoice(inv)} className="action-btn">
                      <Eye size={16} /> View
                    </button>
                    <button onClick={() => alert(`Downloading PDF for ${inv.id}`)} className="action-btn">
                      <Download size={16} /> PDF
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="inv-modal-overlay">
          <div className="inv-modal-content">
            <div className="inv-modal-header">
              <h2 className="inv-modal-title">Create New Invoice</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="inv-close-btn"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="inv-form">
              <div className="inv-form-group">
                <label className="inv-label">Invoice Type *</label>
                <div className="inv-select-wrapper">
                  <select required value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="inv-input">
                    <option value="Sales Invoice">Sales Invoice</option>
                    <option value="Purchase Invoice">Purchase Invoice</option>
                  </select>
                </div>
              </div>

              <div className="inv-form-row">
                <div className="inv-form-group">
                  <label className="inv-label">Customer Name *</label>
                  <input required type="text" placeholder="Company/Person name" value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })} className="inv-input" />
                </div>
                <div className="inv-form-group">
                  <label className="inv-label">Email *</label>
                  <input required type="email" placeholder="email@example.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="inv-input" />
                </div>
              </div>

              <div className="inv-form-group">
                <label className="inv-label">Due Date *</label>
                <input required type="date" value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })} className="inv-input form-input-color-muted" />
              </div>

              <div className="inv-form-group">
                <div className="inv-line-items-header">
                  <label className="inv-label">Line Items *</label>
                  <button type="button" onClick={addLineItem} className="inv-add-item-btn">
                    <Plus size={14} /> Add Item
                  </button>
                </div>

                <div className="inv-grid-header">
                  <span className="inv-grid-col-desc">Description</span>
                  <span className="inv-grid-col-qty">Quantity</span>
                  <span className="inv-grid-col-rate">Rate</span>
                  <span className="inv-grid-col-amount">Amount</span>
                  <span className="inv-grid-col-action"></span>
                </div>

                {formData.lineItems.map((item, index) => (
                  <div key={index} className="inv-item-row">
                    <input required type="text" placeholder="Item description" value={item.desc} onChange={(e) => handleLineItemChange(index, "desc", e.target.value)} className="inv-input inv-grid-col-desc" />
                    <input required type="number" min="1" placeholder="1" value={item.qty} onChange={(e) => handleLineItemChange(index, "qty", Number(e.target.value))} className="inv-input inv-grid-col-qty" />
                    <input required type="number" min="0" placeholder="0" value={item.rate} onChange={(e) => handleLineItemChange(index, "rate", Number(e.target.value))} className="inv-input inv-grid-col-rate" />
                    <input required type="number" min="0" placeholder="0" value={item.amount} onChange={(e) => handleLineItemChange(index, "amount", Number(e.target.value))} className="inv-input inv-grid-col-amount" />
                    <button type="button" onClick={() => removeLineItem(index)} className="inv-remove-btn">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="inv-form-row">
                <div className="inv-form-group">
                  <label className="inv-label">Tax (%)</label>
                  <input type="number" min="0" placeholder="0" value={formData.tax} onChange={e => setFormData({ ...formData, tax: Number(e.target.value) })} className="inv-input" />
                </div>
                <div className="inv-form-group">
                  <label className="inv-label">Discount (%)</label>
                  <input type="number" min="0" placeholder="0" value={formData.discount} onChange={e => setFormData({ ...formData, discount: Number(e.target.value) })} className="inv-input" />
                </div>
              </div>

              <div className="inv-form-group">
                <label className="inv-label">Notes</label>
                <textarea placeholder="Additional notes..." value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} className="inv-textarea" />
              </div>

              <div className="inv-form-group">
                <label className="inv-label">Payment Terms</label>
                <textarea placeholder="Payment terms and conditions..." value={formData.paymentTerms} onChange={e => setFormData({ ...formData, paymentTerms: e.target.value })} className="inv-textarea" />
              </div>

              <button type="submit" className="inv-submit-btn">
                Create Invoice
              </button>
            </form>
          </div>
        </div>
      )}

      {viewingInvoice && (
        <div className="modal-overlay">
          <div className="modal-content-view">
            <div className="modal-header modal-header-view">
              <h2 className="modal-title modal-title-view">Invoice {viewingInvoice.id}</h2>
              <button onClick={() => setViewingInvoice(null)} className="btn-close"><X size={20} /></button>
            </div>

            <div className="view-header-info">
              <div className="view-info-col">
                <span className="view-info-sub">Customer</span>
                <span className="view-info-main">{viewingInvoice.client}</span>
                <span className="view-info-email">{viewingInvoice.email || "No email provided"}</span>
              </div>
              <div className="view-info-col view-info-col-right">
                <div className="view-info-block">
                  <span className="view-info-sub">Invoice Date</span>
                  <span className="view-info-main">{viewingInvoice.date}</span>
                </div>
                <div className="view-info-block mt">
                  <span className="view-info-sub">Due Date</span>
                  <span className="view-info-main">{viewingInvoice.dueDate}</span>
                </div>
              </div>
            </div>

            <div className="view-items-container">
              <span className="view-section-title">Items</span>
              <div className="view-table-wrapper">
                <div className="view-table-header">
                  <span className="cell-desc">Description</span>
                  <span className="cell-num">Qty</span>
                  <span className="cell-num">Rate</span>
                  <span className="cell-num">Amount</span>
                </div>
                <div className="view-table-row">
                  <span className="cell-desc">Web Development Services</span>
                  <span className="cell-num">{viewingInvoice.items}</span>
                  <span className="cell-num">{formatCurrency(viewingInvoice.amount / (viewingInvoice.items || 1))}</span>
                  <span className="cell-num">{formatCurrency(viewingInvoice.amount)}</span>
                </div>
              </div>
            </div>

            <div className="view-summary-wrapper">
              <div className="view-summary-row">
                <span className="view-summary-label">Subtotal:</span>
                <span className="view-summary-value">{formatCurrency(viewingInvoice.amount)}</span>
              </div>
              <div className="view-summary-row">
                <span className="view-summary-label">Tax:</span>
                <span className="view-summary-value">$0.00</span>
              </div>
              <div className="view-summary-row">
                <span className="view-summary-label">Discount:</span>
                <span className="view-summary-value">-$0.00</span>
              </div>
              <div className="view-summary-total-row">
                <span className="view-summary-total-label">Total:</span>
                <span className="view-summary-total-value">{formatCurrency(viewingInvoice.amount)}</span>
              </div>
            </div>

            <div className="view-notes-wrapper">
              <span className="view-info-sub">Notes</span>
              <span className="view-info-main">Thank you for your business</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
