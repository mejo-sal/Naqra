import React, { useState, useEffect } from 'react';
import { HRProvider, useHR } from '../context/HRContext';
import { HRSidebar } from '../../../shared/components/Sidebar';
import TopBar from '../../../shared/components/TopBar';
import StatsCards from '../components/StatsCards';
import WeeklyAttendance from '../components/WeeklyAttendance';
import RecentActivity from '../components/RecentActivity';
import PendingActions from '../components/PendingActions';
import EmployeeStats from '../components/EmployeeStats';
import EmployeeTabs from '../components/EmployeeTabs';
import EmployeeDirectory from '../components/EmployeeDirectory';
import DailyAttendance from '../components/DailyAttendance';
import LeaveRequests from '../components/LeaveRequests';
import AttendanceReports from '../components/AttendanceReports';
import AddEmployeeModal from '../components/AddEmployeeModal';
import Recruitment from '../../manager/components/Recruitment';
import Chatbot                 from '../../../shared/components/Chatbot';
import NotificationPage        from '../../../shared/components/NotificationPage';
import '../components/hr-dashboard.css';
import '../components/employee.css';
import '../components/attendance.css';
import '../components/leave-requests.css';
import '../components/reports.css';

/* ══════════════════════════════════════════════
   SHARED SKELETON + ERROR
══════════════════════════════════════════════ */
function Skeleton({ height = 120, borderRadius = 14 }) {
  return (
    <div style={{
      width: '100%', height, borderRadius, flexShrink: 0,
      background: 'linear-gradient(90deg,#f0f0f5 25%,#e6e6f0 50%,#f0f0f5 75%)',
      backgroundSize: '200% 100%',
      animation: 'skeleton-shimmer 1.4s ease infinite',
    }} />
  );
}

function ErrorBanner({ message, onRetry }) {
  return (
    <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 10, padding: '12px 16px', color: '#DC2626', fontFamily: 'Arial', fontSize: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span>{message}</span>
      {onRetry && <button onClick={onRetry} style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12 }}>Retry</button>}
    </div>
  );
}

/* ══════════════════════════════════════════════
   TAB CONFIGS
══════════════════════════════════════════════ */
const EMP_TABS = [
  { key: 'employees', label: 'Employees' },
  { key: 'daily-attendance', label: 'Daily Attendance' },
  { key: 'leave-requests', label: 'Leave Requests' },
  { key: 'reports', label: 'Reports' },
];

/* ══════════════════════════════════════════════
   DASHBOARD SECTION — live data from context
══════════════════════════════════════════════ */
function DashboardSection() {
  const { dashboardStats, weeklyChartData, activities, pending, loading, employees } = useHR();

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Skeleton height={126} /><Skeleton height={280} /><Skeleton height={180} />
    </div>
  );

  const yMax = Math.max(employees.length, 10);

  return (
    <>
      <h2 className="hr-dashboard-heading">Dashboard</h2>
      <p className="hr-dashboard-subheading">Welcome back! Here's what's happening today.</p>
      <StatsCards stats={dashboardStats} />
      <div className="hr-charts-row">
        <div className="hr-attendance-card hr-card">
          <WeeklyAttendance
            data={weeklyChartData}
            presentColor="#10B981"
            absentColor="#EF4444"
            yMax={yMax}
            yTicks={[0, Math.round(yMax * 0.25), Math.round(yMax * 0.5), Math.round(yMax * 0.75), yMax]}
          />
        </div>
        <div className="hr-activity-card hr-card">
          <RecentActivity activities={activities} />
        </div>
      </div>
      <PendingActions actions={pending} />
    </>
  );
}

/* ══════════════════════════════════════════════
   EMPLOYEES SECTION — reads + writes context
══════════════════════════════════════════════ */
function EmployeesSection() {
  const { employees, employeeStats, addEmployee, loading } = useHR();

  const [activeTab, setActiveTab] = useState('employees');
  const [modalOpen, setModalOpen] = useState(false);
  const [empList, setEmpList] = useState([]);

  /* Sync local list with context (includes newly added employees) */
  useEffect(() => { setEmpList(employees); }, [employees]);

  const handleAddEmployee = async (formData) => {
    await addEmployee(formData); // context updates employees → triggers useEffect above
  };

  const comingSoon = (label) => (
    <div className="emp-directory-card" style={{ textAlign: 'center', padding: 48, color: '#9CA3AF', fontFamily: 'Arial', fontSize: 14 }}>
      {label} — coming soon
    </div>
  );

  return (
    <>
      <h2 className="emp-heading">Employee Management</h2>
      <p className="emp-subheading">Comprehensive HR management system</p>

      {loading
        ? <Skeleton height={126} />
        : <EmployeeStats stats={employeeStats} />
      }

      <EmployeeTabs tabs={EMP_TABS} activeTab={activeTab} onTabChange={setActiveTab} />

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

      <AddEmployeeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddEmployee}
      />
    </>
  );
}

/* ══════════════════════════════════════════════
   MAIN PAGE — wraps everything in HRProvider
══════════════════════════════════════════════ */
function HRContent({ logout }) {
  const [activeSection, setActiveSection] = useState('dashboard');

  const comingSoon = (label) => (
    <div style={{ color: '#9CA3AF', padding: 20, fontFamily: 'Arial', fontSize: 14 }}>{label} — coming soon</div>
  );

  return (
    <div className="hr-layout">
      <HRSidebar logout={logout} activeSection={activeSection} onNavigate={setActiveSection} />

      <div className="hr-main">
        <TopBar userName="Donia Youssef" onNavigate={setActiveSection} />

        <div className="hr-dashboard-page">
          {activeSection === 'dashboard' && <DashboardSection />}
          {activeSection === 'employees' && <EmployeesSection />}
          {activeSection === 'chatbot'        && <Chatbot role="HR" userName="Donia Youssef" />}
          {activeSection === 'notifications'   && <NotificationPage />}
          {activeSection === 'recruitment'     && <Recruitment />}
          {activeSection === 'calendar' && comingSoon('Calendar')}
          {activeSection === 'reports' && comingSoon('Reports')}
          {activeSection === 'settings' && comingSoon('Settings')}
        </div>
      </div>

      <style>{`
        @keyframes skeleton-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

export default function HRDashboard({ logout }) {
  return (
    <HRProvider>
      <HRContent logout={logout} />
    </HRProvider>
  );
}
