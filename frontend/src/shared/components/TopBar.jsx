import React, { useState, useRef, useEffect } from 'react';
import { Bell, Settings, X, CheckCheck, ArrowRight } from 'lucide-react';
import '../../styles/shared/topbar.css';

const SAMPLE_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Leave Request Pending',
    body: 'Ahmed Hassan submitted a leave request for May 5–7.',
    time: '2 min ago',
    read: false,
    color: '#EF4444',
  },
  {
    id: 2,
    title: 'New Employee Added',
    body: 'Sara Ali has been added to the Engineering department.',
    time: '18 min ago',
    read: false,
    color: '#6366F1',
  },
  {
    id: 3,
    title: 'Attendance Report Ready',
    body: 'April attendance report is ready to download.',
    time: '1 hr ago',
    read: true,
    color: '#10B981',
  },
];

export default function TopBar({ userName = 'Donia Youssef', onNavigate }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);
  const panelRef = useRef(null);
  const btnRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  /* Close panel when clicking outside */
  useEffect(() => {
    if (!notifOpen) return;
    const handler = (e) => {
      if (
        panelRef.current && !panelRef.current.contains(e.target) &&
        btnRef.current && !btnRef.current.contains(e.target)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const dismiss = (id) =>
    setNotifications((prev) => prev.filter((n) => n.id !== id));

  const handleSeeAll = () => {
    setNotifOpen(false);
    if (onNavigate) onNavigate('notifications');
  };

  return (
    <div className="topbar">
      {/* Left: Welcome text */}
      <div className="topbar-welcome">
        <span className="topbar-greeting">Welcome back,</span>
        <span className="topbar-name">{userName}</span>
      </div>

      {/* Right: Icons */}
      <div className="topbar-icons">

        {/* ── Bell with dropdown ── */}
        <div className="notif-wrapper">
          <button
            ref={btnRef}
            className={`topbar-icon-btn${notifOpen ? ' topbar-icon-btn--active' : ''}`}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((v) => !v)}
          >
            <Bell size={20} strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span className="topbar-badge">{unreadCount}</span>
            )}
          </button>

          {/* Dropdown panel */}
          {notifOpen && (
            <div ref={panelRef} className="notif-panel">

              {/* Header */}
              <div className="notif-header">
                <span className="notif-title">Notifications</span>
                {unreadCount > 0 && (
                  <button className="notif-mark-all" onClick={markAllRead}>
                    <CheckCheck size={13} strokeWidth={2} />
                    Mark all read
                  </button>
                )}
              </div>

              {/* List */}
              <ul className="notif-list">
                {notifications.length === 0 && (
                  <li className="notif-empty">You're all caught up 🎉</li>
                )}
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`notif-item${n.read ? ' notif-item--read' : ''}`}
                  >
                    <span className="notif-dot" style={{ background: n.color }} />
                    <div className="notif-body">
                      <p className="notif-item-title">{n.title}</p>
                      <p className="notif-item-body">{n.body}</p>
                      <p className="notif-item-time">{n.time}</p>
                    </div>
                    <button
                      className="notif-dismiss"
                      aria-label="Dismiss"
                      onClick={() => dismiss(n.id)}
                    >
                      <X size={13} strokeWidth={2} />
                    </button>
                  </li>
                ))}
              </ul>

              {/* ── See all footer ── */}
              <div className="notif-footer">
                <button className="notif-see-all-btn" onClick={handleSeeAll}>
                  See all notifications
                  <ArrowRight size={14} strokeWidth={2} />
                </button>
              </div>

            </div>
          )}
        </div>

        {/* Settings */}
        <button className="topbar-icon-btn" aria-label="Settings">
          <Settings size={20} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
