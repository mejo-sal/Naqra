# API Endpoints Specification Report

**Date:** April 25, 2026
**Project:** Naqra ERP
**Status:** Implementation Draft

---

## General Configuration
- **Base URL:** `http://localhost:5000/api` (Configurable via `.env` as `VITE_API_URL`)
- **Content Type:** `application/json`
- **Authentication:** Token-based (Bearer) — *Implementation pending*

---

## 1. Authentication Module
*Currently mocked with hardcoded credentials in `LoginPage.jsx`.*

| Endpoint | Method | Description | Request Payload |
| :--- | :--- | :--- | :--- |
| `/auth/login` | `POST` | Authenticate user and return JWT + Role | `{ "email": "", "password": "" }` |
| `/auth/verify-code` | `POST` | Verify 6-digit MFA/Reset code | `{ "email": "", "code": "" }` |
| `/auth/reset-password`| `POST` | Update password after verification | `{ "email": "", "newPassword": "" }` |
| `/auth/logout` | `POST` | Invalidate current session | N/A |

---

## 2. HR Management Module
*Definitions located in `src/modules/hr/services/hrApi.js`.*

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/hr/dashboard/stats` | `GET` | Returns high-level metrics (Total Employees, Today's Attendance %, etc.) |
| `/hr/dashboard/activities` | `GET` | Returns a list of recent activities/system logs |
| `/hr/dashboard/pending-actions` | `GET` | Returns tasks requiring immediate attention |
| `/hr/employees` | `GET` | Retrieves the full directory of employees |
| `/hr/employees` | `POST` | Creates a new employee record |
| `/hr/attendance` | `GET` | Retrieves attendance history (filters: date range, employeeId) |

---

## 3. Recruitment Module
*Currently using static data in `Recruitment.jsx`. Integration required.*

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/recruitment/stats` | `GET` | Returns KPIs (Open positions, Total applicants, Interviews, Offers) |
| `/recruitment/jobs` | `GET` | Retrieves all job postings |
| `/recruitment/jobs` | `POST` | Create a new job advertisement |
| `/recruitment/applicants` | `GET` | Retrieves list of applicants (filters: jobId, status) |
| `/recruitment/analysis/start` | `POST` | Triggers the Smart AI Analysis workflow |

### Applicant Data Structure (Requirement)
```json
{
  "id": "number",
  "name": "string",
  "email": "string",
  "status": "shortlisted | under-review | pending",
  "position": "string",
  "experience": "string",
  "appliedDate": "string",
  "match": "string (percentage)",
  "skills": ["string"]
}
```

---

## 4. Manager Module
*New requirements for business-wide performance and oversight.*

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/manager/dashboard/stats` | `GET` | Returns high-level metrics (Revenue, Employees, Orders, Inventory) |
| `/manager/dashboard/revenue-expenses` | `GET` | Returns monthly revenue vs expenses data |
| `/manager/dashboard/inventory-status`| `GET` | Returns current stock distribution |
| `/manager/analytics/financial` | `GET` | Returns financial KPIs and monthly breakdown |
| `/manager/analytics/performance` | `GET` | Returns performance vs target and dept performance |
| `/manager/analytics/employees` | `GET` | Returns employee productivity and headcount metrics |
| `/manager/analytics/sales` | `GET` | Returns sales funnel and top products |
| `/manager/sentiment/analysis` | `GET` | AI-powered sentiment and customer feedback insights |

---

## 5. Shared Services (Notifications & AI)
| Endpoint | Method | Description | Request Payload |
| :--- | :--- | :--- | :--- |
| `/notifications` | `GET` | Retrieves all user notifications | N/A |
| `/notifications/:id` | `PATCH` | Mark a specific notification as read | `{ "read": true }` |
| `/chatbot/query` | `POST` | Process AI assistant queries | `{ "query": "", "role": "" }` |

---

## Technical Debt / Next Steps
1. **Real API Migration:** In `src/modules/hr/services/hrApi.js`, the `apiFetch` function is ready to be swapped into the `export const` stubs.
2. **Token Injection:** Update the `headers` in `apiFetch` to include the Authorization token from local storage.
3. **Recruitment Integration:** Move the static `JOB_POSTINGS` and `RECRUITMENT_STATS` from `Recruitment.jsx` to a new `recruitmentApi.js` service.
4. **Manager Integration:** Create `managerApi.js` and move static data from `ManagerPage.jsx`, `Analytics.jsx`, and `SentimentAnalysis.jsx`.
