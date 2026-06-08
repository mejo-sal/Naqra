import React, { useState } from "react";
import { AccountantSidebar } from "../../../shared/components/Sidebar";
import TopBar from "../../../shared/components/TopBar";
import NotificationPage from "../../../shared/components/NotificationPage";
import ChartOfAccounts from "../components/ChartOfAccounts";
import Invoices from "../components/Invoices";
import Payments from "../components/Payments";
import FinancialReports from "../components/FinancialReports";
import Analytics from "../../../shared/components/Analytics";
import Employees from "../../manager/components/Employees";
import Chatbot from "../../../shared/components/Chatbot";
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  CreditCard,
  PieChart as PieChartIcon,
  Activity,
  CheckCircle,
  Clock
} from "lucide-react";
import {

  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar
} from "recharts";
import { FinanceProvider, useFinance } from "../context/FinanceContext";

import "../../hr/components/hr-dashboard.css";
import "../../manager/components/Dashboard.css";
import "../../manager/components/SentimentAnalysis.css";

function TrendUpIcon({ color = "#00A63E" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 9l4-4 2.5 2.5L10 3" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 3h2v2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrendDownIcon({ color = "#E7000B" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 3l4 4 2.5-2.5L10 9" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 9h2v-2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Dashboard content ── */
const DashboardContent = () => {
  const { stats } = useFinance();
  
  const ACCOUNTANT_STATS = [
    {
      label: "Total Revenue",
      value: stats.totalRevenue ? `$${stats.totalRevenue.toLocaleString()}` : "$0",
      change: "18% from last period",
      changeType: "up",
      changeColor: "#00A63E",
      icon: <DollarSign size={15} />,
      iconBg: "#DCFCE7",
      iconColor: "#00C950",
    },
    {
      label: "Total Expenses",
      value: stats.totalExpenses ? `$${stats.totalExpenses.toLocaleString()}` : "$0",
      change: "12% from last period",
      changeType: "down",
      changeColor: "#E7000B",
      icon: <TrendingDown size={15} />,
      iconBg: "#FFE2E2",
      iconColor: "#FB2C36",
    },
    {
      label: "Net Profit",
      value: stats.netProfit ? `$${stats.netProfit.toLocaleString()}` : "$0",
      change: "24% from last period",
      changeType: "up",
      changeColor: "#00A63E",
      icon: <Activity size={15} />,
      iconBg: "#EFF6FF",
      iconColor: "#2B7FFF",
    },
    {
      label: "Accounts Receivable",
      value: stats.accountsReceivable ? `$${stats.accountsReceivable.toLocaleString()}` : "$0",
      change: `${stats.pendingInvoices || 0} pending invoices`,
      changeType: "neutral",
      changeColor: "#4A5565",
      icon: <CreditCard size={15} />,
      iconBg: "#FEFCE8",
      iconColor: "#F0B100",
    },
  ];

  return (
    <div>
      <h2 className="hr-dashboard-heading">Accounting Dashboard</h2>
      <p className="hr-dashboard-subheading">Financial overview and key metrics</p>

    <div className="hr-stats-grid">
      {ACCOUNTANT_STATS.map((stat) => {
        const TrendIcon = stat.changeType === "up" ? TrendUpIcon : stat.changeType === "down" ? TrendDownIcon : null;
        return (
          <div key={stat.label} className="hr-stat-card">
            <div className="hr-stat-header">
              <span className="hr-stat-label">{stat.label}</span>
              <span
                className="hr-stat-icon-wrap"
                style={{ background: stat.iconBg, color: stat.iconColor, border: `1px solid ${stat.iconColor}33` }}
              >
                {stat.icon}
              </span>
            </div>
            <div className="hr-stat-value">{stat.value}</div>
            <div className="hr-stat-change" style={{ color: stat.changeColor }}>
              {TrendIcon && <TrendIcon color={stat.changeColor} />}
              <span>{stat.change}</span>
            </div>
          </div>
        );
      })}
    </div>

    {/* Charts */}
    <div className="hr-charts-row" style={{ marginTop: 24, flexWrap: "wrap" }}>
      <div className="hr-card hr-attendance-card" style={{ flex: "1 1 calc(50% - 12px)", minWidth: 350 }}>
        <p className="hr-card-title">Revenue vs Expenses</p>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <LineChart
              data={[
                { month: "Jan", revenue: 45000, expenses: 32000, profit: 13000 },
                { month: "Feb", revenue: 52000, expenses: 35000, profit: 17000 },
                { month: "Mar", revenue: 48000, expenses: 33000, profit: 15000 },
                { month: "Apr", revenue: 61000, expenses: 38000, profit: 23000 },
                { month: "May", revenue: 55000, expenses: 36000, profit: 19000 },
                { month: "Jun", revenue: 68000, expenses: 40000, profit: 28000 },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} />
              <YAxis axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
              <RechartsTooltip />
              <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2.5} name="Revenue" dot={{ fill: "#10B981", strokeWidth: 2 }} />
              <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2.5} name="Expenses" dot={{ fill: "#EF4444", strokeWidth: 2 }} />
              <Line type="monotone" dataKey="profit" stroke="#3B82F6" strokeWidth={2.5} name="Profit" dot={{ fill: "#3B82F6", strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="hr-card hr-activity-card" style={{ flex: "1 1 calc(50% - 12px)", minWidth: 350 }}>
        <p className="hr-card-title">Expense Breakdown</p>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={[
                  { name: "0", value: 42, fill: "#3B82F6" },
                  { name: "1", value: 26, fill: "#10B981" },
                  { name: "2", value: 14, fill: "#F59E0B" },
                  { name: "3", value: 11, fill: "#8B5CF6" },
                  { name: "4", value: 7, fill: "#EF4444" },
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                innerRadius={50}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              />
              <RechartsTooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="hr-card" style={{ flex: "1 1 100%", minWidth: 350, marginTop: 24 }}>
        <p className="hr-card-title">Cash Flow Analysis</p>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart
              data={[
                { month: "Jan", inflow: 45000, outflow: 32000 },
                { month: "Feb", inflow: 52000, outflow: 35000 },
                { month: "Mar", inflow: 48000, outflow: 33000 },
                { month: "Apr", inflow: 61000, outflow: 38000 },
                { month: "May", inflow: 55000, outflow: 36000 },
                { month: "Jun", inflow: 68000, outflow: 40000 },
              ]}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <RechartsTooltip />
              <Legend verticalAlign="top" height={36} />
              <Bar dataKey="inflow" name="Cash Inflow" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outflow" name="Cash Outflow" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>

    {/* Bottom Section: Recent Transactions & AI Financial Insights */}
    <div className="hr-charts-row" style={{ marginTop: 24, flexWrap: "wrap", alignItems: "stretch" }}>
      {/* Recent Transactions */}
      <div className="hr-card" style={{ flex: "1 1 calc(50% - 12px)", minWidth: 350, display: "flex", flexDirection: "column", gap: 16 }}>
        <p className="hr-card-title">Recent Transactions</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Transaction 1 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid #E5E7EB", borderRadius: 10 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 36, height: 36, background: "#DCFCE7", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#00A63E" }}>
                <CheckCircle size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, color: "#101828", fontSize: 15 }}>Client Payment - INV-2024-001</p>
                <p style={{ margin: 0, color: "#6A7282", fontSize: 13 }}>Dec 5, 2025</p>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#00A63E", fontSize: 16 }}>+$5,400</p>
              <span style={{ background: "#DCFCE7", color: "#008236", fontSize: 12, padding: "2px 8px", borderRadius: 8 }}>completed</span>
            </div>
          </div>
          {/* Transaction 2 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid #E5E7EB", borderRadius: 10 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 36, height: 36, background: "#FFE2E2", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#E7000B" }}>
                <TrendingDown size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, color: "#101828", fontSize: 15 }}>Office Rent - December</p>
                <p style={{ margin: 0, color: "#6A7282", fontSize: 13 }}>Dec 4, 2025</p>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#E7000B", fontSize: 16 }}>-$3,200</p>
              <span style={{ background: "#DCFCE7", color: "#008236", fontSize: 12, padding: "2px 8px", borderRadius: 8 }}>completed</span>
            </div>
          </div>
          {/* Transaction 3 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid #E5E7EB", borderRadius: 10 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 36, height: 36, background: "#DCFCE7", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#00A63E" }}>
                <CheckCircle size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, color: "#101828", fontSize: 15 }}>Product Sales - Order #1234</p>
                <p style={{ margin: 0, color: "#6A7282", fontSize: 13 }}>Dec 4, 2025</p>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#00A63E", fontSize: 16 }}>+$2,800</p>
              <span style={{ background: "#DCFCE7", color: "#008236", fontSize: 12, padding: "2px 8px", borderRadius: 8 }}>completed</span>
            </div>
          </div>
          {/* Transaction 4 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid #E5E7EB", borderRadius: 10 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 36, height: 36, background: "#FFE2E2", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#E7000B" }}>
                <TrendingDown size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, color: "#101828", fontSize: 15 }}>Software Subscriptions</p>
                <p style={{ margin: 0, color: "#6A7282", fontSize: 13 }}>Dec 3, 2025</p>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#E7000B", fontSize: 16 }}>-$890</p>
              <span style={{ background: "#DCFCE7", color: "#008236", fontSize: 12, padding: "2px 8px", borderRadius: 8 }}>completed</span>
            </div>
          </div>
          {/* Transaction 5 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid #E5E7EB", borderRadius: 10 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 36, height: 36, background: "#DCFCE7", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#00A63E" }}>
                <CheckCircle size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, color: "#101828", fontSize: 15 }}>Consulting Services</p>
                <p style={{ margin: 0, color: "#6A7282", fontSize: 13 }}>Dec 2, 2025</p>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#00A63E", fontSize: 16 }}>+$7,500</p>
              <span style={{ background: "#FEF9C2", color: "#A65F00", fontSize: 12, padding: "2px 8px", borderRadius: 8 }}>pending</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Financial Insights */}
      <div className="hr-card" style={{ flex: "1 1 calc(50% - 12px)", minWidth: 350, display: "flex", flexDirection: "column", gap: 16 }}>
        <p className="hr-card-title">AI Financial Insights</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Insight 1 */}
          <div style={{ background: "#F0FDF4", borderRadius: 10, padding: 16, display: "flex", gap: 12 }}>
            <div style={{ width: 20, height: 20, color: "#00C950", marginTop: 2 }}>
              <TrendingUp size={20} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: "#101828", fontSize: 15, marginBottom: 4 }}>Strong Revenue Growth</p>
              <p style={{ margin: 0, color: "#4A5565", fontSize: 14 }}>Revenue has increased by 18% compared to the previous period.</p>
            </div>
          </div>
          {/* Insight 2 */}
          <div style={{ background: "#FEFCE8", borderRadius: 10, padding: 16, display: "flex", gap: 12 }}>
            <div style={{ width: 20, height: 20, color: "#F0B100", marginTop: 2 }}>
              <Clock size={20} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: "#101828", fontSize: 15, marginBottom: 4 }}>Accounts Receivable Attention</p>
              <p style={{ margin: 0, color: "#4A5565", fontSize: 14 }}>You have $42,500 in outstanding invoices. 8 invoices are overdue.</p>
            </div>
          </div>
          {/* Insight 3 */}
          <div style={{ background: "#EFF6FF", borderRadius: 10, padding: 16, display: "flex", gap: 12 }}>
            <div style={{ width: 20, height: 20, color: "#2B7FFF", marginTop: 2 }}>
              <Activity size={20} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: "#101828", fontSize: 15, marginBottom: 4 }}>Cash Flow Optimization</p>
              <p style={{ margin: 0, color: "#4A5565", fontSize: 14 }}>Your cash flow is positive with an average monthly surplus of $15,000.</p>
            </div>
          </div>
          {/* Insight 4 */}
          <div style={{ background: "#FAF5FF", borderRadius: 10, padding: 16, display: "flex", gap: 12 }}>
            <div style={{ width: 20, height: 20, color: "#AD46FF", marginTop: 2 }}>
              <PieChartIcon size={20} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: "#101828", fontSize: 15, marginBottom: 4 }}>Expense Analysis</p>
              <p style={{ margin: 0, color: "#4A5565", fontSize: 14 }}>Salary expenses account for 41% of total costs. This is within industry benchmarks.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

/* ── Main component ── */
export default function AccountantPage({ logout }) {
  const [activeSection, setActiveSection] = useState("dashboard");

  return (
    <FinanceProvider>
      <div className="hr-layout">
        <AccountantSidebar
          logout={logout}
          activeSection={activeSection}
          onNavigate={setActiveSection}
        />

        <div className="hr-main">
          <TopBar userName="Amged Salem" onNavigate={setActiveSection} />

          <div className="hr-dashboard-page">
            {activeSection === "dashboard"              && <DashboardContent />}
            {activeSection === "notifications"          && <NotificationPage />}
            {activeSection === "chart-of-accounts"      && <ChartOfAccounts />}
            {activeSection === "invoices"               && <Invoices />}
            {activeSection === "payments"               && <Payments />}
            {activeSection === "reports"                && <FinancialReports />}
            {activeSection === "analytics"              && <Analytics />}
            {activeSection === "employees"              && <Employees />}
            {activeSection === "chatbot"                && <Chatbot role="Accountant" userName="Amged Salem" />}
            {/* Note: add specific Accountant pages if needed */}
          </div>
        </div>
      </div>
    </FinanceProvider>
  );
}
