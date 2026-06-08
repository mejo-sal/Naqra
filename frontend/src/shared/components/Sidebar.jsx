import React, { useState, useEffect } from 'react';
import chatbotIconImg from '../../assets/images/chatbot icon.png';
import '../../styles/shared/Sidebar.css';
import {
  LayoutDashboard, BarChart3, Users, ShoppingCart,
  Settings, CheckCircle, FileText, ThumbsUp,
  ClipboardList, Calendar, LogOut, Menu, X,
  Receipt, CircleDollarSign, Package, Store,
  ArrowLeftRight, FileSearch
} from 'lucide-react';

/* ── Custom Chatbot Icon ────────────────────────────────────────── */
function ChatbotIcon({ size = 18 }) {
  return (
    <img
      className='chatbot'
      src={chatbotIconImg}
      alt="Chatbot"
      width={size}
      height={size}
      style={{ borderRadius: '50%', display: 'block', flexShrink: 0 }}
    />
  );
}

/* ── Shared Sidebar Shell ───────────────────────────────────────── */
function SidebarShell({ children, logout }) {
  const [open, setOpen] = useState(false);

  // Close on resize back to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 768) setOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      {/* Hamburger — only visible on mobile */}
      <button
        className="sidebar-hamburger"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      {/* Dark overlay (mobile) */}
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* Sidebar drawer */}
      <div className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        {/* Close button inside sidebar (mobile) */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 12px 0' }}>
          <button
            className="sidebar-hamburger"
            style={{ display: 'none' }} // shown via CSS media query below
            id="sidebar-close-btn"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {children}

        {/* Footer */}
        <div className="sidebar-footer">
          <button onClick={logout} className="logout-btn">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </>
  );
}

/* ── Manager Sidebar ────────────────────────────────────────────── */
export function ManagerSidebar({ logout, activeSection, onNavigate }) {
  const menuItems = [
    { key: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { key: 'analytics', icon: BarChart3, label: 'Analytics' },
    { key: 'employees', icon: Users, label: 'Employees' },
    { key: 'sales', icon: ShoppingCart, label: 'Sales' },
    { key: 'user-management', icon: Settings, label: 'User Management' },
    { key: 'approvals', icon: CheckCircle, label: 'Approvals' },
    { key: 'reports', icon: FileText, label: 'Reports' },
    { key: 'chatbot', icon: ChatbotIcon, label: 'Chatbot' },
    { key: 'customer-relationship', icon: ThumbsUp, label: 'Customer Relationship' },
  ];

  return (
    <SidebarShell logout={logout}>
      <div className="sidebar-header">
        <h3>ERP System</h3>
      </div>
      <div className="sidebar-user">
        <div className="avatar">A</div>
        <div>
          <div className="name">Amged Salem</div>
          <div className="role">Manager</div>
        </div>
      </div>
      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <div
            key={item.key}
            className={`menu-item ${(item.key === 'chatbot' || item.key === 'customer-relationship') ? 'menu-item--chatbot' : ''} ${activeSection === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <item.icon size={18} />
            {item.label}
          </div>
        ))}
      </div>
    </SidebarShell>
  );
}

/* ── Accountant Sidebar ─────────────────────────────────────────── */
export function AccountantSidebar({ logout, activeSection, onNavigate }) {
  const menuItems = [
    { key: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { key: 'chart-of-accounts', icon: BarChart3, label: 'Chart Of Accounts' },
    { key: 'invoices', icon: Receipt, label: 'Invoices' },
    { key: 'payments', icon: CircleDollarSign, label: 'Payments' },
    { key: 'financial-reports', icon: FileText, label: 'Financial Reports' },
    { key: 'chatbot', icon: ChatbotIcon, label: 'Chatbot' },
  ];

  return (
    <SidebarShell logout={logout}>
      <div className="sidebar-header">
        <h3>ERP System</h3>
      </div>
      <div className="sidebar-user">
        <div className="avatar">A</div>
        <div>
          <div className="name">Amged Salem</div>
          <div className="role">Accountant</div>
        </div>
      </div>
      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <div
            key={item.key}
            className={`menu-item ${(item.key === 'chatbot' || item.key === 'customer-relationship') ? 'menu-item--chatbot' : ''} ${activeSection === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <item.icon size={18} />
            {item.label}
          </div>
        ))}
      </div>
    </SidebarShell>
  );
}

/* ── HR Sidebar ─────────────────────────────────────────────────── */
export function HRSidebar({ logout, activeSection, onNavigate }) {
  const menuItems = [
    { key: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { key: 'employees', icon: Users, label: 'Employees' },
    { key: 'recruitment', icon: ClipboardList, label: 'Recruitment' },
    { key: 'calendar', icon: Calendar, label: 'Calendar' },
    { key: 'reports', icon: FileText, label: 'Reports' },
    { key: 'chatbot', icon: ChatbotIcon, label: 'Chatbot' },
    { key: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <SidebarShell logout={logout}>
      <div className="sidebar-header">
        <h3>ERP System</h3>
      </div>
      <div className="sidebar-user">
        <div className="avatar">D</div>
        <div>
          <div className="name">Donia Youssef</div>
          <div className="role">HR</div>
        </div>
      </div>
      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <div
            key={item.key}
            className={`menu-item ${(item.key === 'chatbot' || item.key === 'customer-relationship') ? 'menu-item--chatbot' : ''} ${activeSection === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <item.icon size={18} />
            {item.label}
          </div>
        ))}
      </div>
    </SidebarShell>
  );
}

/* ── Warehouse Sidebar ─────────────────────────────────────────── */
export function WarehouseSidebar({ logout, activeSection, onNavigate }) {
  const menuItems = [
    { key: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { key: 'products', icon: Package, label: 'Products' },
    { key: 'warehouse', icon: Store, label: 'Warehouse' },
    { key: 'stock-movement', icon: ArrowLeftRight, label: 'Stock Movement' },
    { key: 'purchase-orders', icon: FileSearch, label: 'Purchase Orders' },
    { key: 'chatbot', icon: ChatbotIcon, label: 'Chatbot' },
  ];

  return (
    <SidebarShell logout={logout}>
      <div className="sidebar-header">
        <h3>ERP System</h3>
      </div>
      <div className="sidebar-user">
        <div className="avatar">W</div>
        <div>
          <div className="name">Warehouse User</div>
          <div className="role">Warehouse</div>
        </div>
      </div>
      <div className="sidebar-menu">
        {menuItems.map((item) => (
          <div
            key={item.key}
            className={`menu-item ${(item.key === 'chatbot' || item.key === 'customer-relationship') ? 'menu-item--chatbot' : ''} ${activeSection === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <item.icon size={18} />
            {item.label}
          </div>
        ))}
      </div>
    </SidebarShell>
  );
}