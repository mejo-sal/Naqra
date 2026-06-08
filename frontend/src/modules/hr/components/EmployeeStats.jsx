import React from 'react';
import './employee.css';

/* ── Stat icons ── */
const PresentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2 13.5c0-2.485 2.015-4.5 4.5-4.5s4.5 2.015 4.5 4.5" stroke="#155DFC" strokeWidth="1.33" strokeLinecap="round"/>
    <circle cx="6.5" cy="5" r="2.5" stroke="#155DFC" strokeWidth="1.33"/>
    <path d="M11 9.5c1.38 0 2.5 1.12 2.5 2.5" stroke="#155DFC" strokeWidth="1.33" strokeLinecap="round"/>
    <circle cx="11" cy="5" r="1.5" stroke="#155DFC" strokeWidth="1.33"/>
  </svg>
);

const AbsentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6.5" stroke="#DD3838" strokeWidth="1.33"/>
    <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#DD3838" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);

const LeaveIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <rect x="1.5" y="4" width="13" height="10" rx="1.5" stroke="#61708C" strokeWidth="1.33"/>
    <path d="M5 4V3a3 3 0 016 0v1" stroke="#61708C" strokeWidth="1.33"/>
    <line x1="1.5" y1="8" x2="14.5" y2="8" stroke="#61708C" strokeWidth="1.33"/>
  </svg>
);

const LateIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6.5" stroke="#9810FA" strokeWidth="1.33"/>
    <path d="M8 4.5v4l2.5 1.5" stroke="#9810FA" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ICONS = {
  present: PresentIcon,
  absent:  AbsentIcon,
  leave:   LeaveIcon,
  late:    LateIcon,
};

/**
 * EmployeeStats
 *
 * Props:
 *   stats: Array<{
 *     label: string,
 *     value: string | number,
 *     icon: 'present' | 'absent' | 'leave' | 'late',
 *   }>
 */
export default function EmployeeStats({ stats = [] }) {
  return (
    <div className="emp-stats-grid">
      {stats.map((stat, idx) => {
        const IconComp = ICONS[stat.icon] || PresentIcon;
        return (
          <div
            key={stat.label}
            className="emp-stat-card"
            style={{ animationDelay: `${idx * 0.07}s` }}
          >
            <div className="emp-stat-header">
              <span className="emp-stat-label">{stat.label}</span>
              <span className="emp-stat-icon-wrap">
                <IconComp />
              </span>
            </div>
            <div className="emp-stat-value">{stat.value}</div>
          </div>
        );
      })}
    </div>
  );
}
