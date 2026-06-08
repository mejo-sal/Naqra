import React from 'react';
import './employee.css';

/* ── Department badge config ── */
const DEPT_STYLES = {
  Engineering: { bg: '#DBEAFE', color: '#1447E6' },
  Sales:       { bg: '#DCFCE7', color: '#008236' },
  Marketing:   { bg: '#F3E8FF', color: '#8200DB' },
  HR:          { bg: '#FFEDD4', color: '#CA3500' },
  Finance:     { bg: '#FEF9C3', color: '#854D0E' },
  Operations:  { bg: '#FCE7F3', color: '#9D174D' },
  Design:      { bg: '#E0F2FE', color: '#0369A1' },
};

const STATUS_STYLES = {
  active:   { bg: '#030213', color: '#FFFFFF' },
  inactive: { bg: '#E5E7EB', color: '#6B7280' },
  onleave:  { bg: '#FEF3C7', color: '#92400E' },
};

/* ── SVG Icons ── */
const EmailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="1.33" y="3.33" width="13.33" height="9.33" rx="1.33" stroke="#6A7282" strokeWidth="1.33"/>
    <path d="M1.33 5.33l6.67 4 6.67-4" stroke="#6A7282" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="3" y="1" width="10" height="14" rx="1.5" stroke="#6A7282" strokeWidth="1.33"/>
    <circle cx="8" cy="12.5" r="0.75" fill="#6A7282"/>
  </svg>
);

const LocationIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 1.5C5.51 1.5 3.5 3.51 3.5 6c0 3.75 4.5 8.5 4.5 8.5s4.5-4.75 4.5-8.5C12.5 3.51 10.49 1.5 8 1.5z" stroke="#6A7282" strokeWidth="1.33"/>
    <circle cx="8" cy="6" r="1.5" stroke="#6A7282" strokeWidth="1.33"/>
  </svg>
);

const DotsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="3" r="1" fill="#0A0A0A"/>
    <circle cx="8" cy="8" r="1" fill="#0A0A0A"/>
    <circle cx="8" cy="13" r="1" fill="#0A0A0A"/>
  </svg>
);

/* ── EmployeeRow ── */
/**
 * Props:
 *   employee: {
 *     id, initials, name, department, status,
 *     position, email, phone, location,
 *     onAction?: (id) => void
 *   }
 *   animationDelay: number (seconds)
 */
export default function EmployeeRow({ employee, animationDelay = 0 }) {
  const deptStyle   = DEPT_STYLES[employee.department]   || { bg: '#F3F4F6', color: '#374151' };
  const statusStyle = STATUS_STYLES[employee.status]     || STATUS_STYLES.active;

  return (
    <div
      className="emp-row"
      style={{ animationDelay: `${animationDelay}s` }}
    >
      {/* Left: avatar + info */}
      <div className="emp-row-left">
        {/* Gradient avatar */}
        <div className="emp-avatar">
          {employee.initials}
        </div>

        {/* Details */}
        <div className="emp-info">
          {/* Name + badges */}
          <div className="emp-name-row">
            <span className="emp-name">{employee.name}</span>
            <span className="emp-badge" style={{ background: deptStyle.bg, color: deptStyle.color }}>
              {employee.department}
            </span>
            <span className="emp-badge" style={{ background: statusStyle.bg, color: statusStyle.color }}>
              {employee.status}
            </span>
          </div>

          {/* Position */}
          <div className="emp-position">{employee.position}</div>

          {/* Contact row */}
          <div className="emp-contact-row">
            <span className="emp-contact-item">
              <EmailIcon /> {employee.email}
            </span>
            <span className="emp-contact-item">
              <PhoneIcon /> {employee.phone}
            </span>
            <span className="emp-contact-item">
              <LocationIcon /> {employee.location}
            </span>
          </div>
        </div>
      </div>

      {/* Right: 3-dot action button */}
      <button
        className="emp-action-btn"
        onClick={() => employee.onAction?.(employee.id)}
        aria-label={`Actions for ${employee.name}`}
        type="button"
      >
        <DotsIcon />
      </button>
    </div>
  );
}
