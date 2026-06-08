import React, { useState } from 'react';
import { Trash2, Bell, AlertCircle, Clock, CheckCircle, Info } from 'lucide-react';
import '../../styles/shared/NotificationPage.css';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    type: 'info',
    icon: <Info size={20} color="#3b82f6" />,
    iconBg: '#eff6ff',
    title: 'System Update',
    desc: 'System will be updated tonight at 10 PM',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 2,
    type: 'success',
    icon: <CheckCircle size={20} color="#10b981" />,
    iconBg: '#f0fdf4',
    title: 'Backup Completed',
    desc: 'Daily backup completed successfully',
    time: '5 hours ago',
    read: true,
  },
  {
    id: 3,
    type: 'alert',
    icon: <AlertCircle size={20} color="#f59e0b" />,
    iconBg: '#fff7ed',
    title: 'Approval Required',
    desc: 'A new leave request is waiting for your approval',
    time: 'Yesterday',
    read: false,
  },
  {
    id: 4,
    type: 'info',
    icon: <Info size={20} color="#3b82f6" />,
    iconBg: '#eff6ff',
    title: 'Security Alert',
    desc: 'New login detected from a new device',
    time: '2 days ago',
    read: false,
  },
];

export default function NotificationPage() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState('all');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalCount  = notifications.length;
  const todayCount  = 4; // Mock value for "Today" stat

  const filtered = notifications.filter((n) => {
    if (activeTab === 'all')    return true;
    if (activeTab === 'unread') return !n.read;
    return true;
  });

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const clearAll = () => setNotifications([]);

  const dismiss = (e, id) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const markOneRead = (id) =>
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

  return (
    <div className="notif-full">
      {/* ── Header ── */}
      <div className="notif-header">
        <div className="notif-header-left">
          <h1 className="notif-title">Notifications</h1>
          <p className="notif-subtitle">Stay updated with your activities and alerts</p>
        </div>
        <div className="notif-header-right">
          <button className="notif-action-btn" onClick={markAllRead}>Mark all as read</button>
          <button className="notif-action-btn" onClick={clearAll}>Clear all</button>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="notif-stats-grid">
        <div className="notif-stat-card">
          <span className="notif-stat-label">Total Notifications</span>
          <div className="notif-stat-value-row">
            <Bell size={24} color="#64748b" />
            <span className="notif-stat-number">{totalCount}</span>
          </div>
        </div>
        <div className="notif-stat-card">
          <span className="notif-stat-label">Unread</span>
          <div className="notif-stat-value-row">
            <AlertCircle size={24} color="#f97316" />
            <span className="notif-stat-number">{unreadCount}</span>
          </div>
        </div>
        <div className="notif-stat-card">
          <span className="notif-stat-label">Today</span>
          <div className="notif-stat-value-row">
            <Clock size={24} color="#3b82f6" />
            <span className="notif-stat-number">{todayCount}</span>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="notif-tabs">
        <button 
          className={`notif-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({totalCount})
        </button>
        <button 
          className={`notif-tab ${activeTab === 'unread' ? 'active' : ''}`}
          onClick={() => setActiveTab('unread')}
        >
          Unread <span className="unread-badge">{unreadCount}</span>
        </button>
      </div>

      {/* ── List Section ── */}
      <div className="notif-list-container">
        <div className="notif-list-header">
          <h3>{activeTab === 'unread' ? 'Unread Notifications' : 'All Notifications'}</h3>
          <p>{activeTab === 'unread' ? 'View your unread alerts' : 'View all your notifications'}</p>
        </div>

        <div className="notif-items">
          {notifications.length === 0 ? (
            <div className="notif-empty">No notifications found</div>
          ) : (
            filtered.map((n) => (
              <div 
                key={n.id} 
                className={`notif-item ${!n.read ? 'unread' : ''}`}
                onClick={() => markOneRead(n.id)}
              >
                <div className="notif-item-icon" style={{ background: n.iconBg }}>
                  {n.icon}
                </div>
                <div className="notif-item-body">
                  <div className="notif-item-title-row">
                    <span className="notif-item-title">{n.title}</span>
                    {!n.read && <span className="notif-unread-dot" />}
                  </div>
                  <p className="notif-item-desc">{n.desc}</p>
                  <span className="notif-item-time">{n.time}</span>
                </div>
                <button className="notif-item-delete" onClick={(e) => dismiss(e, n.id)}>
                  <Trash2 size={18} color="#64748b" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
