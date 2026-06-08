import React, { useState } from 'react';
import EmployeeRow from './EmployeeRow';
import './employee.css';

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <circle cx="9" cy="9" r="6" stroke="#99A1AF" strokeWidth="1.67"/>
    <path d="M13.5 13.5L17 17" stroke="#99A1AF" strokeWidth="1.67" strokeLinecap="round"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="#FFFFFF" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);

/**
 * EmployeeDirectory
 *
 * Props:
 *   employees: array of employee objects
 *   onAddEmployee?: () => void
 */
export default function EmployeeDirectory({ employees = [], onAddEmployee }) {
  const [search, setSearch] = useState('');

  const filtered = employees.filter((emp) => {
    const q = search.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q)       ||
      emp.email.toLowerCase().includes(q)      ||
      emp.department.toLowerCase().includes(q) ||
      emp.position.toLowerCase().includes(q)
    );
  });

  return (
    <div className="emp-directory-card">
      {/* Header */}
      <div className="emp-directory-header">
        <h3 className="emp-directory-title">Employee Directory</h3>
        <button className="emp-add-btn" onClick={onAddEmployee} type="button">
          <PlusIcon /> Add Employee
        </button>
      </div>

      {/* Search */}
      <div className="emp-search-wrap">
        <span className="emp-search-icon"><SearchIcon /></span>
        <input
          className="emp-search-input"
          type="text"
          placeholder="Search employees by name, email, department, or position..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Employee list */}
      <div className="emp-list">
        {filtered.length > 0 ? (
          filtered.map((emp, idx) => (
            <EmployeeRow
              key={emp.id}
              employee={emp}
              animationDelay={idx * 0.06}
            />
          ))
        ) : (
          <div className="emp-empty">
            No employees found matching "<strong>{search}</strong>"
          </div>
        )}
      </div>
    </div>
  );
}
