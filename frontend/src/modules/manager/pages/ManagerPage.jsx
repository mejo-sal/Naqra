import React, { useState } from "react";
import { ManagerSidebar } from "../../../shared/components/Sidebar";
import TopBar from "../../../shared/components/TopBar";
import NotificationPage from "../../../shared/components/NotificationPage";
import Analytics from "../../../shared/components/Analytics";
import Employees from "../components/Employees";
import Chatbot from "../../../shared/components/Chatbot";
import SentimentAnalysis from "../components/SentimentAnalysis";
import {
  DollarSign,
  Users,
  ShoppingCart,
  Package,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { HRProvider } from "../../hr/context/HRContext";

import "../../hr/components/hr-dashboard.css";
import "../components/Dashboard.css";
import "../components/SentimentAnalysis.css";

/* ── Manager stat cards data ── */
const MANAGER_STATS = [
  {
    label: "Total Revenue",
    value: "$328,000",
    change: "+12.5% this month",
    changeType: "up",
    changeColor: "#00A63E",
    icon: <DollarSign size={15} />,
    iconBg: "#EFF6FF",
    iconColor: "#155DFC",
  },
  {
    label: "Total Employees",
    value: "142",
    change: "+3 new hires",
    changeType: "up",
    changeColor: "#00A63E",
    icon: <Users size={15} />,
    iconBg: "#F5F3FF",
    iconColor: "#7C3AED",
  },
  {
    label: "Active Orders",
    value: "89",
    change: "-5 from last week",
    changeType: "down",
    changeColor: "#EF4444",
    icon: <ShoppingCart size={15} />,
    iconBg: "#FFF7ED",
    iconColor: "#F54900",
  },
  {
    label: "Inventory Items",
    value: "562",
    change: "+23 restocked",
    changeType: "up",
    changeColor: "#00A63E",
    icon: <Package size={15} />,
    iconBg: "#F0FDF4",
    iconColor: "#00A63E",
  },
];

function TrendUpIcon({ color = "#00A63E" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 9l4-4 2.5 2.5L10 3" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 3h2v2" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrendDownIcon({ color = "#EF4444" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 3l4 4 2.5-2.5L10 9" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 9h2v-2" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Dashboard content ── */
const DashboardContent = () => (
  <div>
    <h2 className="hr-dashboard-heading">Dashboard</h2>
    <p className="hr-dashboard-subheading">Welcome back! Here's what's happening today.</p>

    {/* Stats cards — same structure/classes as HR */}
    <div className="hr-stats-grid">
      {MANAGER_STATS.map((stat) => {
        const TrendIcon = stat.changeType === "up" ? TrendUpIcon : TrendDownIcon;
        return (
          <div key={stat.label} className="hr-stat-card">
            <div className="hr-stat-header">
              <span className="hr-stat-label">{stat.label}</span>
              <span
                className="hr-stat-icon-wrap"
                style={{ background: stat.iconBg, color: stat.iconColor }}
              >
                {stat.icon}
              </span>
            </div>
            <div className="hr-stat-value">{stat.value}</div>
            <div className="hr-stat-change" style={{ color: stat.changeColor }}>
              <TrendIcon color={stat.changeColor} />
              <span>{stat.change}</span>
            </div>
          </div>
        );
      })}
    </div>

    {/* Charts */}
    <div className="hr-charts-row" style={{ marginTop: 24 }}>
      <div className="hr-card hr-attendance-card">
        <p className="hr-card-title">Revenue vs Expenses</p>
        <p style={{ fontSize: 13, color: "#6A7282", margin: "0 0 16px" }}>Monthly comparison for the last 6 months</p>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <LineChart
              data={[
                { month: "Jan", revenue: 45000, expenses: 32000 },
                { month: "Feb", revenue: 52000, expenses: 35000 },
                { month: "Mar", revenue: 48000, expenses: 33000 },
                { month: "Apr", revenue: 61000, expenses: 38000 },
                { month: "May", revenue: 55000, expenses: 36000 },
                { month: "Jun", revenue: 68000, expenses: 40000 },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} fontSize={13} fontWeight={500} />
              <YAxis axisLine={false} tickLine={false} tickMargin={10} fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} name="Revenue" dot={{ fill: "#3b82f6", strokeWidth: 2 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2.5} name="Expenses" dot={{ fill: "#ef4444", strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="hr-card hr-activity-card">
        <p className="hr-card-title">Inventory Status</p>
        <p style={{ fontSize: 13, color: "#6A7282", margin: "0 0 16px" }}>Current stock distribution</p>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={[
                  { name: "In Stock", value: 450 },
                  { name: "Low Stock", value: 89 },
                  { name: "Out of Stock", value: 12 },
                ]}
                cx="50%"
                cy="45%"
                outerRadius={75}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                <Cell fill="#10b981" />
                <Cell fill="#f59e0b" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  </div>
);

/* ── Main component ── */
export default function ManagerPage({ logout }) {
  const [activeSection, setActiveSection] = useState("dashboard");

  return (
    <HRProvider>
      <div className="hr-layout">
        <ManagerSidebar
          logout={logout}
          activeSection={activeSection}
          onNavigate={setActiveSection}
        />

        <div className="hr-main">
          <TopBar userName="Amged Salem" onNavigate={setActiveSection} />

          <div className="hr-dashboard-page">
            {activeSection === "dashboard"              && <DashboardContent />}
            {activeSection === "notifications"          && <NotificationPage />}
            {activeSection === "analytics"              && <Analytics />}
            {activeSection === "employees"              && <Employees />}
            {activeSection === "chatbot"                && <Chatbot role="Manager" userName="Amged Salem" />}
            {activeSection === "customer-relationship"  && <SentimentAnalysis />}
          </div>
        </div>
      </div>
    </HRProvider>
  );
}
