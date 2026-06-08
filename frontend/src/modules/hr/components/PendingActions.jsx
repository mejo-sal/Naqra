import React from 'react';
import './hr-dashboard.css';

const AlertIcon = ({ color = '#FB2C36' }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.33"/>
    <line x1="8" y1="5" x2="8" y2="8" stroke={color} strokeWidth="1.33" strokeLinecap="round"/>
    <circle cx="8" cy="10.5" r="0.7" fill={color}/>
  </svg>
);

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M3.5 8h9M8.5 4.5L12 8l-3.5 3.5" stroke="#0A0A0A" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

/**
 * PendingActions
 *
 * Props:
 *   actions: Array<{
 *     id:      string | number,
 *     count:   number,
 *     urgent:  boolean,           // true = red border + red badge
 *     label:   string,
 *     onView?: () => void,        // click handler for the View button
 *   }>
 */
export default function PendingActions({ actions = [] }) {
  const urgentTotal = actions
    .filter((a) => a.urgent)
    .reduce((sum, a) => sum + a.count, 0);

  return (
    <div className="hr-card hr-pending-card">
      {/* Header */}
      <div className="hr-pending-header">
        <h3 className="hr-card-title" style={{ margin: 0 }}>Pending Actions</h3>
        {urgentTotal > 0 && (
          <span className="hr-pending-badge-total">{urgentTotal} items</span>
        )}
      </div>

      {/* Action cards */}
      <div className="hr-pending-grid">
        {actions.map((action) => (
          <div
            key={action.id}
            className={`hr-pending-item ${
              action.urgent ? 'hr-pending-item--urgent' : 'hr-pending-item--neutral'
            }`}
          >
            {/* Top row: badge + icon (only if urgent) */}
            <div className="hr-pending-item-top">
              <span
                className={`hr-pending-count ${
                  action.urgent ? 'hr-pending-count--urgent' : 'hr-pending-count--neutral'
                }`}
              >
                {action.count}
              </span>
              {action.urgent && <AlertIcon />}
            </div>

            {/* Label */}
            <p className="hr-pending-label">{action.label}</p>

            {/* View button */}
            <button
              className="hr-pending-view-btn"
              onClick={action.onView}
              type="button"
            >
              View <ArrowIcon />
            </button>
          </div>
        ))}

        {actions.length === 0 && (
          <p style={{ color: '#9CA3AF', fontSize: 13, gridColumn: '1/-1' }}>
            No pending actions.
          </p>
        )}
      </div>
    </div>
  );
}
