import React, { useMemo } from 'react';
import { useHR } from '../context/HRContext';
import './reports.css';

/* ── Static leave balance data ── */
const LEAVE_BALANCE = [
  { type: 'Annual Leave',   used: 120, bg: '#EFF6FF', color: '#1D4ED8' },
  { type: 'Sick Leave',     used: 45,  bg: '#FEFCE8', color: '#92400E' },
  { type: 'Personal Leave', used: 28,  bg: '#FAF5FF', color: '#7E22CE' },
];

export default function AttendanceReports() {
  const { attendance, employees } = useHR();

  /* ── Department-wise attendance % derived from real data ── */
  const deptStats = useMemo(() => {
    // Group employees by department
    const deptMap = {};
    employees.forEach((emp) => {
      if (!deptMap[emp.department]) deptMap[emp.department] = [];
      deptMap[emp.department].push(emp.id);
    });

    // For each dept, calculate attendance % (non-absent / total records)
    return Object.entries(deptMap).map(([dept, empIds]) => {
      const deptRecords = attendance.filter((r) => empIds.includes(r.employeeId));
      if (deptRecords.length === 0) return { dept, pct: 0 };
      const present = deptRecords.filter((r) => r.status !== 'absent').length;
      const pct = Math.round((present / deptRecords.length) * 100);
      return { dept, pct };
    }).sort((a, b) => b.pct - a.pct); // highest first
  }, [attendance, employees]);

  /* ── Color for progress bar based on % ── */
  const barColor = (pct) =>
    pct >= 90 ? '#00C950' :
    pct >= 75 ? '#F59E0B' :
    '#EF4444';

  return (
    <div className="rpt-card">
      <h3 className="rpt-card-title">Attendance Reports &amp; Analytics</h3>

      <div className="rpt-body">
        {/* Left: Department-wise Attendance */}
        <div className="rpt-section">
          <h4 className="rpt-section-title">Department-wise Attendance</h4>

          <div className="rpt-dept-list">
            {deptStats.length === 0 ? (
              <p className="rpt-empty">No attendance data yet.</p>
            ) : (
              deptStats.map(({ dept, pct }, idx) => (
                <div
                  key={dept}
                  className="rpt-dept-item"
                  style={{ animationDelay: `${idx * 0.07}s` }}
                >
                  <div className="rpt-dept-header">
                    <span className="rpt-dept-name">{dept}</span>
                    <span className="rpt-dept-pct">{pct}%</span>
                  </div>
                  <div className="rpt-bar-track">
                    <div
                      className="rpt-bar-fill"
                      style={{
                        width: `${pct}%`,
                        background: barColor(pct),
                        animationDelay: `${idx * 0.07 + 0.1}s`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Leave Balance Summary */}
        <div className="rpt-section">
          <h4 className="rpt-section-title">Leave Balance Summary</h4>

          <div className="rpt-leave-list">
            {LEAVE_BALANCE.map(({ type, used, bg, color }, idx) => (
              <div
                key={type}
                className="rpt-leave-item"
                style={{ background: bg, animationDelay: `${idx * 0.1}s` }}
              >
                <span className="rpt-leave-type" style={{ color: '#0A0A0A' }}>{type}</span>
                <span className="rpt-leave-used" style={{ color }}>
                  {used} days used
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
