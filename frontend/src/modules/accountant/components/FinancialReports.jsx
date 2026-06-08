import React, { useState } from "react";
import { Download, ChevronDown, ArrowUpRight, DollarSign, TrendingUp } from "lucide-react";
import "../../hr/components/hr-dashboard.css";
import "./FinancialReports.css";

// Mocks
const REPORT_DATA = {
  revenue: [
    { label: "Product Sales", value: 145000 },
    { label: "Service Revenue", value: 98000 },
    { label: "Other Income", value: 5000 }
  ],
  expenses: [
    { label: "Salaries & Wages", value: 85000 },
    { label: "Rent", value: 12000 },
    { label: "Utilities", value: 5000 },
    { label: "Marketing", value: 18000 },
    { label: "Software & Technology", value: 8000 },
    { label: "Other Expenses", value: 15000 }
  ]
};

export default function FinancialReports() {
  const [activeTab, setActiveTab] = useState("Income Statement");

  const TABS = ["Income Statement", "Balance sheet", "Cash Flow Statement"];

  const formatCurrency = (val) => "$" + Number(val).toLocaleString();

  const totalRevenue = REPORT_DATA.revenue.reduce((acc, curr) => acc + curr.value, 0);
  const totalExpenses = REPORT_DATA.expenses.reduce((acc, curr) => acc + curr.value, 0);
  const netIncome = totalRevenue - totalExpenses;
  const profitMargin = ((netIncome / totalRevenue) * 100).toFixed(1);

  return (
    <div className="reports-container">
      
      {/* Header */}
      <div className="reports-header">
        <div>
          <h2 className="reports-title">Financial Reports</h2>
          <p className="reports-subtitle">Comprehensive financial statements and analysis</p>
        </div>
        <button className="filter-dropdown">
          This Month <ChevronDown size={16} color="#717182" />
        </button>
      </div>

      {/* Stats */}
      <div className="reports-stats-wrapper">
        <div className="report-stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Revenue</span>
            <div className="stat-icon-revenue"><ArrowUpRight size={20} /></div>
          </div>
          <div className="stat-amount">{formatCurrency(totalRevenue)}</div>
        </div>
        <div className="report-stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Expenses</span>
            <div className="stat-icon-expense"><DollarSign size={20} /></div>
          </div>
          <div className="stat-amount">{formatCurrency(totalExpenses)}</div>
        </div>
        <div className="report-stat-card">
          <div className="stat-header">
            <span className="stat-title">Net Income</span>
            <div className="stat-icon-income"><ArrowUpRight size={20} /></div>
          </div>
          <div className="stat-amount">{formatCurrency(netIncome)}</div>
        </div>
        <div className="report-stat-card">
          <div className="stat-header">
            <span className="stat-title">Profit Margin</span>
            <div className="stat-icon-margin"><TrendingUp size={20} /></div>
          </div>
          <div className="stat-amount">{profitMargin}%</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="reports-tabs-wrapper">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`report-tab-button ${activeTab === tab ? "active" : ""}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Main Card */}
      <div className="reports-main-card">
        <div className="reports-main-header">
          <span className="reports-main-title">{activeTab}</span>
          <button className="btn-download-pdf" onClick={() => alert("Downloading PDF...")}>
            <Download size={16} /> Download PDF
          </button>
        </div>

        {activeTab === "Income Statement" ? (
          <div className="reports-content">
            {/* Revenue Section */}
            <div className="report-section">
              <h3 className="report-section-title">Revenue</h3>
              {REPORT_DATA.revenue.map((item, idx) => (
                <div key={idx} className="report-row">
                  <span className="report-row-label">{item.label}</span>
                  <span className="report-row-value">{formatCurrency(item.value)}</span>
                </div>
              ))}
              <div className="report-total-row">
                <span className="report-total-label">Total Revenue</span>
                <span className="report-total-value">{formatCurrency(totalRevenue)}</span>
              </div>
            </div>

            {/* Expenses Section */}
            <div className="report-section">
              <h3 className="report-section-title">Expenses</h3>
              {REPORT_DATA.expenses.map((item, idx) => (
                <div key={idx} className="report-row">
                  <span className="report-row-label">{item.label}</span>
                  <span className="report-row-value">{formatCurrency(item.value)}</span>
                </div>
              ))}
              <div className="report-total-row">
                <span className="report-total-label">Total Expenses</span>
                <span className="report-total-value">{formatCurrency(totalExpenses)}</span>
              </div>
            </div>

            <div className="report-divider"></div>

            {/* Net Income Section */}
            <div className="report-net-income-row">
              <span className="report-net-income-label">Net Income</span>
              <span className="report-net-income-value">{formatCurrency(netIncome)}</span>
            </div>
          </div>
        ) : (
          <div className="reports-content" style={{ alignItems: "center", padding: "64px 0" }}>
            <p style={{ color: "#6A7282", fontFamily: "Arial" }}>Data for {activeTab} is currently unavailable.</p>
          </div>
        )}
      </div>

    </div>
  );
}
