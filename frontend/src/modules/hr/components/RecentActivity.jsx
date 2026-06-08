import React from 'react';
import './hr-dashboard.css';

/* ── Built-in icon set (covers common HR activity types) ── */
const ICON_PATHS = {
  joined: ({ color = '#00C950' }) => (
    <>
      <circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.67"/>
      <path d="M5 8l2 2 4-4" stroke={color} strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
    </>
  ),
  leave: ({ color = '#2B7FFF' }) => (
    <>
      <rect x="1.5" y="4" width="13" height="10" rx="1.5" stroke={color} strokeWidth="1.67"/>
      <path d="M5 4V3a3 3 0 016 0v1" stroke={color} strokeWidth="1.67"/>
      <line x1="1.5" y1="8" x2="14.5" y2="8" stroke={color} strokeWidth="1.67"/>
    </>
  ),
  performance: ({ color = '#AD46FF' }) => (
    <>
      <path d="M8 2l1.5 3.5 3.5.5-2.5 2.5.5 3.5L8 10.5 5 12l.5-3.5L3 6l3.5-.5L8 2z"
        stroke={color} strokeWidth="1.67" strokeLinejoin="round"/>
    </>
  ),
  training: ({ color = '#FF6900' }) => (
    <>
      <rect x="2.5" y="2" width="8" height="10" rx="1" stroke={color} strokeWidth="1.67"/>
      <path d="M5.5 6h5M5.5 8.5h3" stroke={color} strokeWidth="1.67" strokeLinecap="round"/>
      <path d="M10.5 4h3v8h-3" stroke={color} strokeWidth="1.67" strokeLinecap="round"/>
    </>
  ),
  alert: ({ color = '#FB2C36' }) => (
    <>
      <circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.67"/>
      <line x1="8" y1="5" x2="8" y2="8" stroke={color} strokeWidth="1.67" strokeLinecap="round"/>
      <circle cx="8" cy="10.5" r="0.8" fill={color}/>
    </>
  ),
};

/**
 * RecentActivity
 *
 * Props:
 *   activities: Array<{
 *     id:    string | number,
 *     icon:  'joined' | 'leave' | 'performance' | 'training' | 'alert',
 *     color?: string,          // icon stroke color override
 *     text:  string,
 *     time:  string,
 *   }>
 */
export default function RecentActivity({ activities = [] }) {
  return (
    <div className="hr-activity-card">
      <h3 className="hr-card-title">Recent Activity</h3>

      <div className="hr-activity-list">
        {activities.map((item) => {
          const IconPath = ICON_PATHS[item.icon] || ICON_PATHS.alert;

          return (
            <div key={item.id} className="hr-activity-item">
              <div className="hr-activity-icon">
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
                  <IconPath color={item.color} />
                </svg>
              </div>
              <div className="hr-activity-text">
                <p className="hr-activity-desc">{item.text}</p>
                <p className="hr-activity-time">{item.time}</p>
              </div>
            </div>
          );
        })}

        {activities.length === 0 && (
          <p style={{ color: '#9CA3AF', fontSize: 13 }}>No recent activity.</p>
        )}
      </div>
    </div>
  );
}