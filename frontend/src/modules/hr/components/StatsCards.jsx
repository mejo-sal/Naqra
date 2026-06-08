import React from 'react';
import './hr-dashboard.css';

/* ── Reusable icon components ── */
function UsersIcon({ color = '#155DFC' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 13.5c0-2.485 2.015-4.5 4.5-4.5s4.5 2.015 4.5 4.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <circle cx="6.5" cy="5" r="2.5" stroke={color} strokeWidth="1.3"/>
      <path d="M11 9.5c1.38 0 2.5 1.12 2.5 2.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <circle cx="11" cy="5" r="1.5" stroke={color} strokeWidth="1.3"/>
    </svg>
  );
}

function CheckIcon({ color = '#00A63E' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.3"/>
      <path d="M5 8l2 2 4-4" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function BriefcaseIcon({ color = '#9810FA' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1.5" y="5" width="13" height="9" rx="1.5" stroke={color} strokeWidth="1.3"/>
      <path d="M5.5 5V4a2.5 2.5 0 015 0v1" stroke={color} strokeWidth="1.3"/>
      <path d="M1.5 9h13" stroke={color} strokeWidth="1.3"/>
    </svg>
  );
}

function StarIcon({ color = '#F54900' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 2l1.5 3.5 3.5.5-2.5 2.5.5 3.5L8 10.5 5 12l.5-3.5L3 6l3.5-.5L8 2z" stroke={color} strokeWidth="1.3" strokeLinejoin="round"/>
    </svg>
  );
}

function TrendUpIcon({ color = '#00A63E' }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 9l4-4 2.5 2.5L10 3" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 3h2v2" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function TrendDownIcon({ color = '#EF4444' }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 3l4 4 2.5-2.5L10 9" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 9h2v-2" stroke={color} strokeWidth="1.04" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function NeutralIcon({ color = '#155DFC' }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="1" y="4" width="10" height="7" rx="1" stroke={color} strokeWidth="1.04"/>
      <path d="M4 4V3a2 2 0 014 0v1" stroke={color} strokeWidth="1.04"/>
    </svg>
  );
}

/* ── Icon map: string key → component ── */
const ICON_MAP = {
  users:     UsersIcon,
  check:     CheckIcon,
  briefcase: BriefcaseIcon,
  star:      StarIcon,
};

const CHANGE_ICON_MAP = {
  up:      TrendUpIcon,
  down:    TrendDownIcon,
  neutral: NeutralIcon,
};

/**
 * StatsCards
 *
 * Props:
 *   stats: Array<{
 *     label: string,
 *     value: string | number,
 *     change: string,
 *     changeType: 'up' | 'down' | 'neutral',
 *     changeColor?: string,
 *     icon: 'users' | 'check' | 'briefcase' | 'star',
 *     iconBg: string,
 *     iconColor?: string,
 *   }>
 */
export default function StatsCards({ stats = [] }) {
  return (
    <div className="hr-stats-grid">
      {stats.map((stat) => {
        const IconComp       = ICON_MAP[stat.icon]       || UsersIcon;
        const ChangeIconComp = CHANGE_ICON_MAP[stat.changeType] || NeutralIcon;

        const changeColor =
          stat.changeColor ??
          (stat.changeType === 'up'      ? '#00A63E'
           : stat.changeType === 'down'  ? '#EF4444'
           : '#155DFC');

        return (
          <div key={stat.label} className="hr-stat-card">
            <div className="hr-stat-header">
              <span className="hr-stat-label">{stat.label}</span>
              <span className="hr-stat-icon-wrap" style={{ background: stat.iconBg }}>
                <IconComp color={stat.iconColor} />
              </span>
            </div>

            <div className="hr-stat-value">{stat.value}</div>

            <div className="hr-stat-change" style={{ color: changeColor }}>
              <ChangeIconComp color={changeColor} />
              <span>{stat.change}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
