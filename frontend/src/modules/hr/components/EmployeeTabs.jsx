import React from 'react';
import './employee.css';

/**
 * EmployeeTabs
 *
 * Props:
 *   tabs: Array<{ key: string, label: string }>
 *   activeTab: string
 *   onTabChange: (key: string) => void
 */
export default function EmployeeTabs({ tabs = [], activeTab, onTabChange }) {
  return (
    <div className="emp-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={`emp-tab-btn ${activeTab === tab.key ? 'emp-tab-btn--active' : ''}`}
          onClick={() => onTabChange(tab.key)}
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
