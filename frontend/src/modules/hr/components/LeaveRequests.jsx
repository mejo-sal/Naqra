import React, { useState } from 'react';
import { useHR } from '../context/HRContext';
import NewLeaveRequestModal from './NewLeaveRequestModal';
import './leave-requests.css';

/* ── Static data (swap for API when ready) ── */
const INITIAL_REQUESTS = [
  {
    id: 1,
    employee:  'Sarah Johnson',
    department:'Engineering',
    status:    'pending',
    type:      'Annual Leave',
    from:      'Oct 15, 2025',
    to:        'Oct 20, 2025',
    days:      5,
    reason:    'Family vacation',
  },
  {
    id: 2,
    employee:  'David Kim',
    department:'Engineering',
    status:    'approved',
    type:      'Sick Leave',
    from:      'Oct 10, 2025',
    to:        'Oct 11, 2025',
    days:      2,
    reason:    'Medical appointment',
  },
  {
    id: 3,
    employee:  'Michael Chen',
    department:'Sales',
    status:    'pending',
    type:      'Personal Leave',
    from:      'Oct 18, 2025',
    to:        'Oct 18, 2025',
    days:      1,
    reason:    'Personal matters',
  },
  {
    id: 4,
    employee:  'Emily Rodriguez',
    department:'Marketing',
    status:    'rejected',
    type:      'Annual Leave',
    from:      'Oct 25, 2025',
    to:        'Oct 30, 2025',
    days:      5,
    reason:    'Travel',
  },
  {
    id: 5,
    employee:  'Aisha Thompson',
    department:'Design',
    status:    'pending',
    type:      'Maternity Leave',
    from:      'Nov 1, 2025',
    to:        'Jan 31, 2026',
    days:      90,
    reason:    'Maternity',
  },
];

const STATUS_CONFIG = {
  pending:  { bg: '#FEF9C2', color: '#894B00', label: 'pending'  },
  approved: { bg: '#DCFCE7', color: '#016630', label: 'approved' },
  rejected: { bg: '#FFE2E2', color: '#9F0712', label: 'rejected' },
};

/* ── Calendar icon ── */
const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="#FFFFFF" strokeWidth="1.33"/>
    <path d="M5 1.5v2M11 1.5v2" stroke="#FFFFFF" strokeWidth="1.33" strokeLinecap="round"/>
    <path d="M1.5 6.5h13" stroke="#FFFFFF" strokeWidth="1.33"/>
  </svg>
);

/* ── Single leave request card ── */
function LeaveCard({ request, onApprove, onReject, style }) {
  const { employee, type, from, to, days, reason, status } = request;
  const badge  = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const isPending = status === 'pending';

  return (
    <div className="lr-card" style={style}>
      <div className="lr-card-body">
        {/* Left: info */}
        <div className="lr-info">
          {/* Name + badge */}
          <div className="lr-name-row">
            <span className="lr-name">{employee}</span>
            <span
              className="lr-badge"
              style={{ background: badge.bg, color: badge.color }}
            >
              {badge.label}
            </span>
          </div>

          {/* Details */}
          <div className="lr-details">
            <div className="lr-detail-row">
              <span className="lr-detail-key">Type:</span>
              <span className="lr-detail-val">{type}</span>
            </div>
            <div className="lr-detail-row">
              <span className="lr-detail-key">Duration:</span>
              <span className="lr-detail-val">{from} to {to} ({days} {days === 1 ? 'day' : 'days'})</span>
            </div>
            <div className="lr-detail-row">
              <span className="lr-detail-key">Reason:</span>
              <span className="lr-detail-val">{reason}</span>
            </div>
          </div>
        </div>

        {/* Right: action buttons (only for pending) */}
        {isPending && (
          <div className="lr-actions">
            <button
              className="lr-btn lr-btn--approve"
              onClick={() => onApprove(request.id)}
            >
              Approve
            </button>
            <button
              className="lr-btn lr-btn--reject"
              onClick={() => onReject(request.id)}
            >
              Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main component ── */
export default function LeaveRequests() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [filter,   setFilter]   = useState('all');
  const [modalOpen,setModalOpen]= useState(false);

  const handleApprove = (id) =>
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'approved' } : r));

  const handleReject = (id) =>
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'rejected' } : r));

  const handleNewRequest = (data) => {
    setRequests((prev) => [{ ...data, id: Date.now() }, ...prev]);
    // switch to pending tab to show new request
    setFilter('pending');
  };

  const FILTER_TABS = [
    { key: 'all',      label: 'All' },
    { key: 'pending',  label: `Pending (${requests.filter(r => r.status === 'pending').length})` },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  const visible = filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  return (
    <div className="lr-container">
      {/* Header */}
      <div className="lr-header">
        <h3 className="lr-title">Leave Requests</h3>
        <button className="lr-new-btn" onClick={() => setModalOpen(true)}>
          <CalendarIcon />
          New Leave Request
        </button>
      </div>

      {/* Filter tabs */}
      <div className="lr-filter-tabs">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            className={`lr-filter-tab ${filter === tab.key ? 'lr-filter-tab--active' : ''}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Request list */}
      <div className="lr-list">
        {visible.length === 0 ? (
          <div className="lr-empty">No {filter !== 'all' ? filter : ''} requests found.</div>
        ) : (
          visible.map((req, idx) => (
            <LeaveCard
              key={req.id}
              request={req}
              onApprove={handleApprove}
              onReject={handleReject}
              style={{ animationDelay: `${idx * 0.07}s` }}
            />
          ))
        )}
      </div>

      <NewLeaveRequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleNewRequest}
      />
    </div>
  );
}
