import React, { useState } from 'react';
import { 
  Package, 
  DollarSign, 
  TrendingDown, 
  AlertTriangle, 
  ArrowUpRight, 
  Bot,
  LayoutDashboard
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell 
} from 'recharts';
import { WarehouseSidebar } from '../../../shared/components/Sidebar';
import TopBar from '../../../shared/components/TopBar';
import Chatbot from '../../../shared/components/Chatbot';
import NotificationPage from '../../../shared/components/NotificationPage';
import ProductManagement from '../components/ProductManagement';
import WarehouseManagement from '../components/WarehouseManagement';
import StockMovement from '../components/StockMovement';
import PurchaseOrders from '../components/PurchaseOrders';
import '../../../styles/modules/warehouse/WarehouseDashboard.css';
import { InventoryProvider, useInventory } from '../context/InventoryContext';

const DashboardContent = () => {
  const { stats = {} } = useInventory();

  const INVENTORY_STATS = [
    {
      label: "Total Items",
      value: stats.totalItems ? stats.totalItems.toLocaleString() : "0",
      change: "12% from last month",
      changeType: "up",
      icon: <Package size={16} />,
      iconBg: "#EFF6FF",
      iconColor: "#155DFC",
      trendIcon: <ArrowUpRight size={12} />
    },
    {
      label: "Total Value",
      value: stats.totalValue ? `$${stats.totalValue.toLocaleString()}` : "$0",
      change: "8% from last month",
      changeType: "up",
      icon: <DollarSign size={16} />,
      iconBg: "#F0FDF4",
      iconColor: "#00A63E",
      trendIcon: <ArrowUpRight size={12} />
    },
    {
      label: "Low Stock",
      value: stats.lowStock ? stats.lowStock.toString() : "0",
      change: "Requires attention",
      changeType: "warning",
      icon: <TrendingDown size={16} />,
      iconBg: "#FFF7ED",
      iconColor: "#F59E0B",
      trendIcon: <AlertTriangle size={12} />
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock ? stats.outOfStock.toString() : "0",
      change: "Urgent reorder",
      changeType: "danger",
      icon: <AlertTriangle size={16} />,
      iconBg: "#FEF2F2",
      iconColor: "#EF4444",
      trendIcon: <AlertTriangle size={12} />
    },
  ];

const TURNOVER_DATA = [
  { month: 'Jan', rate: 2.8, value: 4500 },
  { month: 'Feb', rate: 3.2, value: 5200 },
  { month: 'Mar', rate: 2.1, value: 4800 },
  { month: 'Apr', rate: 3.8, value: 6100 },
  { month: 'May', rate: 3.1, value: 5500 },
  { month: 'Jun', rate: 4.2, value: 6800 },
];

const CATEGORY_DATA = [
  { name: 'Clothing', value: 40, color: '#10B981' },
  { name: 'Electronics', value: 22, color: '#3B82F6' },
  { name: 'Home & Garden', value: 17, color: '#F59E0B' },
  { name: 'Sports', value: 12, color: '#8B5CF6' },
  { name: 'Books', value: 9, color: '#EF4444' },
];

  return (
  <div className="warehouse-dashboard-container">
    <h2 className="hr-dashboard-heading">Inventory Dashboard</h2>
    <p className="hr-dashboard-subheading">Overview of your inventory performance and metrics</p>

    {/* Stats Cards */}
    <div className="warehouse-stats-grid">
      {INVENTORY_STATS.map((stat) => (
        <div key={stat.label} className="warehouse-stat-card">
          <div className="warehouse-stat-header">
            <span className="warehouse-stat-label">{stat.label}</span>
            <span className="warehouse-stat-icon-wrap" style={{ background: stat.iconBg, color: stat.iconColor }}>
              {stat.icon}
            </span>
          </div>
          <div className="warehouse-stat-value">{stat.value}</div>
          <div className={`warehouse-stat-change ${stat.changeType}`} style={{ 
            color: stat.changeType === 'up' ? '#00A63E' : 
                   stat.changeType === 'warning' ? '#F59E0B' : 
                   stat.changeType === 'danger' ? '#EF4444' : '#6A7282'
          }}>
            {stat.trendIcon}
            <span>{stat.change}</span>
          </div>
        </div>
      ))}
    </div>

    {/* Charts Row */}
    <div className="warehouse-charts-row">
      {/* Stock Turnover Trend */}
      <div className="warehouse-chart-card">
        <h3 className="warehouse-chart-title">Stock Turnover Trend</h3>
        <div className="warehouse-chart-container">
          <ResponsiveContainer>
            <LineChart data={TURNOVER_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <Tooltip />
              <Legend verticalAlign="bottom" height={36} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="rate"
                name="Turnover Rate"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ r: 4, fill: '#3B82F6' }}
                activeDot={{ r: 6 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="value"
                name="Value ($)"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ r: 4, fill: '#10B981' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Inventory by Category */}
      <div className="warehouse-chart-card">
        <h3 className="warehouse-chart-title">Inventory by Category</h3>
        <div className="warehouse-chart-container">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={CATEGORY_DATA}
                cx="50%"
                cy="50%"
                outerRadius={100}
                paddingAngle={0}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {CATEGORY_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      </div>
    </div>
  );
};

export default function WarehouseDashboard({ logout }) {
  const [activeSection, setActiveSection] = useState('dashboard');

  return (
    <InventoryProvider>
      <div className="hr-layout">
        <WarehouseSidebar
          logout={logout}
          activeSection={activeSection}
          onNavigate={setActiveSection}
        />

        <div className="hr-main">
          <TopBar userName="Warehouse Manager" onNavigate={setActiveSection} />

          <div className="hr-dashboard-page">
            {activeSection === 'dashboard' && <DashboardContent />}
            {activeSection === 'products' && <ProductManagement />}
            {activeSection === 'warehouse' && <WarehouseManagement />}
            {activeSection === 'stock-movement' && <StockMovement />}
            {activeSection === 'purchase-orders' && <PurchaseOrders />}
            {activeSection === 'chatbot' && <Chatbot role="Warehouse" userName="Warehouse Manager" />}
            {activeSection === 'notifications' && <NotificationPage />}
          </div>
        </div>
      </div>
    </InventoryProvider>
  );
}
