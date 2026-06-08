import React, { useState, useEffect } from 'react';
import { useHR } from '../../hr/context/HRContext';

/* ── Components ── */
import EmployeeStats from '../../hr/components/EmployeeStats';
import EmployeeTabs from '../../hr/components/EmployeeTabs';
import EmployeeDirectory from '../../hr/components/EmployeeDirectory';
import DailyAttendance from '../../hr/components/DailyAttendance';
import LeaveRequests from '../../hr/components/LeaveRequests';
import AttendanceReports from '../../hr/components/AttendanceReports';
import AddEmployeeModal from '../../hr/components/AddEmployeeModal';

/* ── Styles ── */
import '../../hr/components/employee.css';
import '../../hr/components/attendance.css';
import '../../hr/components/leave-requests.css';
import '../../hr/components/reports.css';

/* ══════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════ */
function Skeleton({ height = 40, borderRadius = 12 }) {
  return (
    <div style={{
      width: '100%', height, borderRadius, flexShrink: 0,
      background: 'linear-gradient(90deg,#f0f0f5 25%,#e6e6f0 50%,#f0f0f5 75%)',
      backgroundSize: '200% 100%',
      animation: 'skeleton-shimmer 1.4s ease infinite',
    }} />
  );
}

const EMP_TABS = [
  { key: 'employees', label: 'Employees' },
  { key: 'daily-attendance', label: 'Daily Attendance' },
  { key: 'leave-requests', label: 'Leave Requests' },
  { key: 'reports', label: 'Reports' },
];

/**
 * Employees Component (Manager Version)
 * Now EXACTLY identical to the HR Module's EmployeesSection.
 */
export default function Employees() {
  const { employees, employeeStats, addEmployee, loading } = useHR();

  const [activeTab, setActiveTab] = useState('employees');
  const [modalOpen, setModalOpen] = useState(false);
  const [empList, setEmpList] = useState([]);

  /* Sync local list with context (includes newly added employees) */
  useEffect(() => {
    setEmpList(employees);
  }, [employees]);

  const handleAddEmployee = async (formData) => {
    await addEmployee(formData);
    setModalOpen(false);
  };

  return (
    <>
      <h2 className="emp-heading">Employee Management</h2>
      <p className="emp-subheading">Comprehensive HR management system</p>

      {loading
        ? <Skeleton height={126} />
        : <EmployeeStats stats={employeeStats} />
      }

      <div className="emp-tabs-container">
        <EmployeeTabs
          tabs={EMP_TABS}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>

      <div className="emp-tab-content">
        {activeTab === 'employees' && (
          loading
            ? <Skeleton height={400} />
            : <EmployeeDirectory
              employees={empList}
              onAddEmployee={() => setModalOpen(true)}
            />
        )}

        {activeTab === 'daily-attendance' && <DailyAttendance />}
        {activeTab === 'leave-requests' && <LeaveRequests />}
        {activeTab === 'reports' && <AttendanceReports />}
      </div>

      <AddEmployeeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddEmployee}
      />
    </>
  );
}
