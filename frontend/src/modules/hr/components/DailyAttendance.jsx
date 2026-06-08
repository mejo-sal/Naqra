import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useHR } from '../context/HRContext';
import './attendance.css';

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

const STATUS_STYLES = {
  present:   { background: '#030213', color: '#FFFFFF', border: 'none' },
  late:      { background: '#ECEEF2', color: '#030213', border: 'none' },
  absent:    { background: '#D4183D', color: '#FFFFFF', border: 'none' },
  'half-day':{ background: 'transparent', color: '#0A0A0A', border: '0.8px solid rgba(0,0,0,0.1)' },
};

const FILTER_OPTIONS = [
  { value: 'all',      label: 'All'       },
  { value: 'present',  label: 'Present'   },
  { value: 'late',     label: 'Late'      },
  { value: 'absent',   label: 'Absent'    },
  { value: 'half-day', label: 'Half-day'  },
];

const ROWS_PER_PAGE = 10;

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function exportCSV(records, monthStr) {
  const header = 'Employee,Department,Date,Check In,Check Out,Hours,Status\n';
  const rows = records.map((r) =>
    [r.employeeName, r.department, r.date, r.checkIn||'-', r.checkOut||'-', r.hours||'-', r.status].join(',')
  ).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `attendance-${monthStr}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ── Icons ── */
const FilterIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2 4h12M4 8h8M6 12h4" stroke="#0A0A0A" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);
const ExportIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 2v8M5 7l3 3 3-3" stroke="#0A0A0A" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2 12h12" stroke="#0A0A0A" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);
const ChevronIcon = ({ dir = 'down' }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: 0.5, transform: dir === 'up' ? 'rotate(180deg)' : undefined }}>
    <path d="M4 6l4 4 4-4" stroke="#717182" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function DailyAttendance() {
  const { attendance } = useHR();

  const now = new Date();
  const [selYear,   setSelYear]   = useState(now.getFullYear());
  const [selMonth,  setSelMonth]  = useState(now.getMonth());
  const [filter,    setFilter]    = useState('all');
  const [filterOpen,setFilterOpen]= useState(false);
  const [monthOpen, setMonthOpen] = useState(false);
  const [page,      setPage]      = useState(1);

  const filterRef = useRef(null);
  const monthRef  = useRef(null);

  /* Close dropdowns when clicking outside */
  useEffect(() => {
    const handler = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false);
      if (monthRef.current  && !monthRef.current.contains(e.target))  setMonthOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const monthStr = `${selYear}-${String(selMonth + 1).padStart(2,'0')}`;

  const filtered = useMemo(() => {
    let r = attendance.filter((rec) => rec.date.startsWith(monthStr));
    if (filter !== 'all') r = r.filter((rec) => rec.status === filter);
    return r;
  }, [attendance, monthStr, filter]);

  /* Reset page when filter/month changes */
  useEffect(() => setPage(1), [monthStr, filter]);

  const totalPages  = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const pageRecords = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  const goMonth = (dir) => {
    const next = new Date(selYear, selMonth + dir, 1);
    if (next > now) return; // don't go to future
    setSelYear(next.getFullYear());
    setSelMonth(next.getMonth());
  };

  const selectMonth = (m) => {
    setSelMonth(m);
    setMonthOpen(false);
  };

  return (
    <div className="att-card">
      {/* ── Header ── */}
      <div className="att-header">
        <h3 className="att-title">Attendance Records</h3>

        <div className="att-controls">
          {/* Month dropdown */}
          <div className="att-month-wrap" ref={monthRef}>
            <button className="att-month-btn" onClick={() => setMonthOpen((v) => !v)}>
              <span>{MONTHS[selMonth]} {selYear}</span>
              <ChevronIcon dir={monthOpen ? 'up' : 'down'} />
            </button>
            {monthOpen && (
              <div className="att-month-dropdown">
                {MONTHS.map((name, idx) => {
                  const isDisabled = new Date(selYear, idx, 1) > now;
                  return (
                    <button
                      key={name}
                      className={`att-month-item ${idx === selMonth ? 'att-month-item--active' : ''}`}
                      onClick={() => !isDisabled && selectMonth(idx)}
                      disabled={isDisabled}
                    >
                      {name}
                    </button>
                  );
                })}
                <div className="att-month-year-row">
                  <button className="att-year-btn" onClick={() => setSelYear((y) => y - 1)}>◀ {selYear - 1}</button>
                  <strong>{selYear}</strong>
                  <button
                    className="att-year-btn"
                    onClick={() => setSelYear((y) => y + 1)}
                    disabled={selYear >= now.getFullYear()}
                  >
                    {selYear + 1} ▶
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Filter */}
          <div className="att-dropdown-wrap" ref={filterRef}>
            <button className="att-ctrl-btn" onClick={() => setFilterOpen((v) => !v)}>
              <FilterIcon />
              Filter
              {filter !== 'all' && <span className="att-active-dot" />}
            </button>
            {filterOpen && (
              <div className="att-dropdown">
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    className={`att-dropdown-item ${filter === opt.value ? 'att-dropdown-item--active' : ''}`}
                    onClick={() => { setFilter(opt.value); setFilterOpen(false); }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export */}
          <button className="att-ctrl-btn" onClick={() => exportCSV(filtered, monthStr)}>
            <ExportIcon /> Export
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="att-table-scroll">
        <table className="att-table">
          <thead>
            <tr>
              <th className="att-th">Employee</th>
              <th className="att-th">Date</th>
              <th className="att-th">Check In</th>
              <th className="att-th">Check Out</th>
              <th className="att-th">Hours</th>
              <th className="att-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {pageRecords.length === 0 ? (
              <tr>
                <td colSpan={6} className="att-empty">No records for this selection.</td>
              </tr>
            ) : (
              pageRecords.map((rec) => (
                <tr key={rec.id} className="att-row">
                  <td className="att-td">
                    <span className="att-emp-name">{rec.employeeName}</span>
                    <span className="att-emp-dept">{rec.department}</span>
                  </td>
                  <td className="att-td att-date">{formatDate(rec.date)}</td>
                  <td className="att-td att-checkin">{rec.checkIn  || '—'}</td>
                  <td className="att-td att-checkout">{rec.checkOut || '—'}</td>
                  <td className="att-td">{rec.hours || '—'}</td>
                  <td className="att-td">
                    <span className="att-badge" style={STATUS_STYLES[rec.status] || STATUS_STYLES.present}>
                      {rec.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="att-pagination">
          <span className="att-page-info">
            {(page - 1) * ROWS_PER_PAGE + 1}–{Math.min(page * ROWS_PER_PAGE, filtered.length)} of {filtered.length}
          </span>
          <div className="att-page-btns">
            <button className="att-page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button
                  key={p}
                  className={`att-page-btn ${p === page ? 'att-page-btn--active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              );
            })}
            <button className="att-page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
          </div>
        </div>
      )}
    </div>
  );
}
