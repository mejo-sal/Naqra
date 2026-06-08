import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  getMockEmployees,
  getMockCreateEmployee,
  getMockActivities,
  getMockPendingActions,
  generateAttendanceForEmployees,
} from '../services/hrApi';

const HRContext = createContext(null);

export function HRProvider({ children }) {
  const [employees,   setEmployees]   = useState([]);
  const [attendance,  setAttendance]  = useState([]);
  const [activities,  setActivities]  = useState([]);
  const [pending,     setPending]     = useState([]);
  const [loading,     setLoading]     = useState(true);

  /* ── Initial load ── */
  useEffect(() => {
    Promise.all([
      getMockEmployees(),
      getMockActivities(),
      getMockPendingActions(),
    ]).then(([emps, acts, pend]) => {
      setEmployees(emps);
      setAttendance(generateAttendanceForEmployees(emps, 3));
      setActivities(acts);
      setPending(pend);
      setLoading(false);
    });
  }, []);

  /* ── Add employee → also generates their attendance history ── */
  const addEmployee = async (formData) => {
    const newEmp = await getMockCreateEmployee(formData);
    setEmployees((prev) => [...prev, newEmp]);
    setAttendance((prev) => [
      ...prev,
      ...generateAttendanceForEmployees([newEmp], 3),
    ]);
    return newEmp;
  };

  /* ══════════════════════════════════════════════
     DERIVED VALUES — live, no manual entry
  ══════════════════════════════════════════════ */
  const todayStr = new Date().toISOString().split('T')[0];

  /** Attendance for today only */
  const todayRecords = useMemo(
    () => attendance.filter((r) => r.date === todayStr),
    [attendance, todayStr]
  );

  /** Stats consumed by Dashboard cards */
  const dashboardStats = useMemo(() => [
    {
      label:      'Total Employees',
      value:      String(employees.length),
      change:     'From directory',
      changeType: 'neutral',
      icon:       'users',
      iconBg:     '#DBEAFE',
      iconColor:  '#155DFC',
    },
    {
      label:      'Present Today',
      value:      String(todayRecords.filter((r) => r.status === 'present' || r.status === 'late').length),
      change:     `${((todayRecords.filter((r) => r.status !== 'absent').length / (employees.length || 1)) * 100).toFixed(1)}% attendance`,
      changeType: 'up',
      icon:       'check',
      iconBg:     '#DCFCE7',
      iconColor:  '#00A63E',
    },
    {
      label:      'Open Positions',
      value:      '12',
      change:     '247 applicants',
      changeType: 'neutral',
      icon:       'briefcase',
      iconBg:     '#F3E8FF',
      iconColor:  '#9810FA',
    },
    {
      label:      'Avg Satisfaction',
      value:      '4.8',
      change:     '+3% this quarter',
      changeType: 'up',
      icon:       'star',
      iconBg:     '#FFEDD4',
      iconColor:  '#F54900',
    },
  ], [employees, todayRecords]);

  /** Employee section stats (top 4 cards) */
  const employeeStats = useMemo(() => [
    { label: 'Total Present',  value: String(todayRecords.filter((r) => ['present','late','half-day'].includes(r.status)).length), icon: 'present' },
    { label: 'Absent Today',   value: String(todayRecords.filter((r) => r.status === 'absent').length),                           icon: 'absent'  },
    { label: 'On Leave',       value: String(employees.filter((e) => e.status === 'onleave').length),                             icon: 'leave'   },
    { label: 'Late Arrivals',  value: String(todayRecords.filter((r) => r.status === 'late').length),                             icon: 'late'    },
  ], [employees, todayRecords]);

  /** Weekly chart data (derived from attendance) */
  const weeklyChartData = useMemo(() => {
    const now    = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));

    return ['Mon','Tue','Wed','Thu','Fri'].map((day, i) => {
      const d       = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const recs    = attendance.filter((r) => r.date === dateStr);
      return {
        day,
        Present: recs.filter((r) => r.status !== 'absent').length,
        Absent:  recs.filter((r) => r.status === 'absent').length,
      };
    });
  }, [attendance]);

  return (
    <HRContext.Provider value={{
      loading,
      employees,
      attendance,
      activities,
      pending,
      dashboardStats,
      employeeStats,
      weeklyChartData,
      addEmployee,
    }}>
      {children}
    </HRContext.Provider>
  );
}

export const useHR = () => {
  const ctx = useContext(HRContext);
  if (!ctx) throw new Error('useHR must be used inside <HRProvider>');
  return ctx;
};
