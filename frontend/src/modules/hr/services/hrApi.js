import apiFetch from '../../../services/api';

/* ══════════════════════════════════════════
   REAL API CALLS
══════════════════════════════════════════ */
export const getDashboardStats   = () => apiFetch('/hr/dashboard/stats/');
export const getRecentActivities = () => apiFetch('/hr/dashboard/activities/');
export const getPendingActions   = () => apiFetch('/hr/dashboard/pending-actions/');
export const getEmployees        = () => apiFetch('/hr/employees/');
export const createEmployee      = (data) => {
  const payload = {
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    department: data.department,
    position: data.role,
    employment_type: data.employmentType,
    salary: data.salary || null,
    location: data.location,
    join_date: data.joinDate || null,
    status: 'active',
  };
  return apiFetch('/hr/employees/', { method: 'POST', body: JSON.stringify(payload) });
};

/* ══════════════════════════════════════════
   MOCK STATIC DATA
══════════════════════════════════════════ */
export const MOCK_EMPLOYEES = [
  { id: 1, initials: 'SJ', name: 'Sarah Johnson',   department: 'Engineering', status: 'active',   position: 'Senior Software Engineer', email: 'sarah.johnson@company.com',   phone: '+1 234 567 8901', location: 'New York, USA'      },
  { id: 2, initials: 'MC', name: 'Michael Chen',    department: 'Sales',       status: 'active',   position: 'Sales Manager',            email: 'michael.chen@company.com',    phone: '+1 234 567 8902', location: 'San Francisco, USA' },
  { id: 3, initials: 'ER', name: 'Emily Rodriguez', department: 'Marketing',   status: 'active',   position: 'Marketing Director',       email: 'emily.rodriguez@company.com', phone: '+1 234 567 8903', location: 'Los Angeles, USA'   },
  { id: 4, initials: 'DK', name: 'David Kim',       department: 'Engineering', status: 'active',   position: 'Frontend Developer',       email: 'david.kim@company.com',       phone: '+1 234 567 8904', location: 'Seattle, USA'       },
  { id: 5, initials: 'LA', name: 'Lisa Anderson',   department: 'HR',          status: 'active',   position: 'HR Manager',               email: 'lisa.anderson@company.com',   phone: '+1 234 567 8905', location: 'Chicago, USA'       },
  { id: 6, initials: 'JW', name: 'James Wilson',    department: 'Finance',     status: 'inactive', position: 'Financial Analyst',        email: 'james.wilson@company.com',    phone: '+1 234 567 8906', location: 'Boston, USA'        },
  { id: 7, initials: 'AT', name: 'Aisha Thompson',  department: 'Design',      status: 'active',   position: 'UX Designer',              email: 'aisha.thompson@company.com',  phone: '+1 234 567 8907', location: 'Austin, USA'        },
  { id: 8, initials: 'RP', name: 'Robert Park',     department: 'Operations',  status: 'onleave',  position: 'Operations Manager',       email: 'robert.park@company.com',     phone: '+1 234 567 8908', location: 'Denver, USA'        },
];

export const MOCK_ACTIVITIES = [
  { id: 1, icon: 'joined',      color: '#00C950', text: 'John Smith joined as Senior Developer', time: '2 hours ago' },
  { id: 2, icon: 'leave',       color: '#2B7FFF', text: 'Sarah Johnson submitted leave request', time: '3 hours ago' },
  { id: 3, icon: 'performance', color: '#AD46FF', text: '15 performance reviews completed',       time: '5 hours ago' },
  { id: 4, icon: 'training',    color: '#FF6900', text: 'New training program launched',          time: '1 day ago'   },
  { id: 5, icon: 'alert',       color: '#FB2C36', text: '3 employees require attention',          time: '1 day ago'   },
];

export const MOCK_PENDING = [
  { id: 1, count: 8,  urgent: true,  label: 'Approve leave requests'       },
  { id: 2, count: 24, urgent: false, label: 'Review job applications'       },
  { id: 3, count: 5,  urgent: true,  label: 'Complete performance reviews'  },
  { id: 4, count: 12, urgent: false, label: 'Update employee records'       },
];

/* ══════════════════════════════════════════
   ATTENDANCE GENERATION (deterministic)
══════════════════════════════════════════ */

function makeTimings(status, seed) {
  if (status === 'absent')   return { checkIn: null, checkOut: null, hours: null };
  if (status === 'half-day') return { checkIn: '09:00 AM', checkOut: '01:00 PM', hours: '4h 0m' };
  if (status === 'late') {
    const mins = 10 + (seed % 45);
    const total = 9 * 60 + mins;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return {
      checkIn:  `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')} AM`,
      checkOut: '06:15 PM',
      hours:    `8h ${60 - mins}m`,
    };
  }
  const ins = ['09:00 AM','08:55 AM','08:45 AM','09:00 AM'];
  return { checkIn: ins[seed % 4], checkOut: '06:00 PM', hours: '9h 0m' };
}

/**
 * Generates attendance records for given employees over the past `monthsBack` months.
 * Deterministic — same employee + date always gets the same status.
 */
export function generateAttendanceForEmployees(employees, monthsBack = 3) {
  const records = [];
  const now = new Date();

  for (let m = 0; m < monthsBack; m++) {
    const base  = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const year  = base.getFullYear();
    const month = base.getMonth();
    const days  = new Date(year, month + 1, 0).getDate();

    for (let d = 1; d <= days; d++) {
      const day = new Date(year, month, d);
      if (day.getDay() === 0 || day.getDay() === 6) continue; // skip weekends
      if (day > now) continue;                                 // skip future

      const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

      employees.forEach((emp) => {
        let numId = 0;
        if (typeof emp.id === 'number') {
          numId = emp.id;
        } else if (typeof emp.id === 'string') {
          // extract a number from the UUID string by hashing characters
          for (let i = 0; i < emp.id.length; i++) {
            numId = (numId + emp.id.charCodeAt(i)) % 1000;
          }
        } else {
          numId = d;
        }
        const seed  = (numId * 31 + d * 7 + month * 13) % 100;
        const status =
          seed < 65 ? 'present' :
          seed < 80 ? 'late'    :
          seed < 87 ? 'half-day' :
          'absent';

        records.push({
          id:           `${emp.id}-${dateStr}`,
          employeeId:   emp.id,
          employeeName: emp.name,
          department:   emp.department,
          date:         dateStr,
          status,
          ...makeTimings(status, seed),
        });
      });
    }
  }
  return records;
}

/* ══════════════════════════════════════════
   MOCK FETCH FUNCTIONS (now replaced by real API)
══════════════════════════════════════════ */
export const getMockEmployees      = async () => {
  const res = await getEmployees();
  const rawEmployees = res.results || res;
  return rawEmployees.map(emp => ({
    ...emp,
    name: emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || 'Unknown',
    initials: (emp.first_name?.[0] || '') + (emp.last_name?.[0] || '') || 'NA',
    position: emp.position || emp.job_title || 'Unassigned',
    department: emp.department || 'Unassigned',
    email: emp.email || '',
    phone: emp.phone || emp.contact_number || 'N/A',
    status: emp.status || 'active',
    location: emp.location || 'Unknown Location',
  }));
};
export const getMockActivities     = async () => {
  const res = await getRecentActivities();
  return res.results || res;
};
export const getMockPendingActions = async () => {
  const res = await getPendingActions();
  
  // Transform the backend response object into the array format expected by the UI
  return [
    { id: 1, count: res.pendingLeaves || 0, urgent: (res.pendingLeaves > 0), label: 'Approve leave requests' },
    { id: 2, count: res.pendingApplications || 0, urgent: false, label: 'Review job applications' },
    { id: 3, count: res.pendingReviews || 0, urgent: true, label: 'Complete performance reviews' }
  ];
};

export const getMockCreateEmployee = createEmployee;
