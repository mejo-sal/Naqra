# Naqrah Authentication & Authorization System

## 📋 Overview

Naqrah is an enterprise ERP platform with a **secure, no-public-registration** authentication and authorization system. Only Super Admins can create user accounts, ensuring controlled enterprise access.

---

## 🔐 Security Features

✅ **JWT Authentication** - Access + Refresh tokens
✅ **First Login Flow** - Forced password change on first login
✅ **Account Locking** - Auto-lock after 5 failed attempts
✅ **Multi-Tenancy** - Strict company/tenant isolation
✅ **RBAC** - Role-Based Access Control with module/action permissions
✅ **Audit Logging** - Comprehensive audit trail for all sensitive operations
✅ **Rate Limiting** - Brute-force protection
✅ **Password Validation** - Strong password requirements

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements/base.txt
```

### 2. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. Initialize System

```bash
# Create roles, permissions, company, and super admin
python manage.py initialize_naqrah \
  --create-superuser \
  --email admin@naqrah.com \
  --password SecurePass123 \
  --company-name "Naqrah Company"
```

### 4. Start Server

```bash
python manage.py runserver
```

---

## 📚 API Endpoints

### Authentication Endpoints

#### 1️⃣ Login

**Endpoint:** `POST /api/v1/auth/auth/login/`

```json
{
  "email": "user@company.com",
  "password": "myPassword123"
}
```

**Response (First Login):**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@company.com",
    "first_name": "Ahmed",
    "last_name": "Hassan",
    "roles": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440001",
        "name": "hr",
        "display_name": "HR (Human Resources)"
      }
    ],
    "permissions": [
      {
        "module": "employees",
        "action": "view"
      },
      {
        "module": "employees",
        "action": "create"
      }
    ],
    "is_first_login": true
  },
  "is_first_login": true
}
```

**Error Responses:**
- `401` - Invalid email or password
- `403` - Account locked or inactive

---

#### 2️⃣ Change Password (First Login or User-Initiated)

**Endpoint:** `POST /api/v1/auth/auth/change_password/`

**First Login (no old_password needed):**
```json
{
  "new_password": "NewSecurePass123!",
  "confirm_password": "NewSecurePass123!"
}
```

**User-Initiated Change (requires old_password):**
```json
{
  "old_password": "myPassword123",
  "new_password": "NewSecurePass123!",
  "confirm_password": "NewSecurePass123!"
}
```

**Password Requirements:**
- ✓ At least 8 characters
- ✓ At least one uppercase letter
- ✓ At least one lowercase letter
- ✓ At least one number

**Response:**
```json
{
  "detail": "Password changed successfully"
}
```

---

#### 3️⃣ Refresh Token

**Endpoint:** `POST /api/v1/auth/auth/refresh/`

```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

---

#### 4️⃣ Logout

**Endpoint:** `POST /api/v1/auth/auth/logout/`

```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Response:**
```json
{
  "detail": "Successfully logged out"
}
```

---

### User Management (Super Admin Only)

#### 5️⃣ Create User

**Endpoint:** `POST /api/v1/auth/users/`

```json
{
  "email": "john.doe@company.com",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+966501234567",
  "company": "550e8400-e29b-41d4-a716-446655440000",
  "roles": [
    "550e8400-e29b-41d4-a716-446655440001"
  ],
  "send_credentials": true,
  "is_active": true
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "email": "john.doe@company.com",
  "first_name": "John",
  "last_name": "Doe",
  "company": "550e8400-e29b-41d4-a716-446655440000",
  "roles": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "hr",
      "display_name": "HR (Human Resources)"
    }
  ],
  "is_first_login": true,
  "created_at": "2024-04-14T10:30:00Z"
}
```

---

#### 6️⃣ List Users

**Endpoint:** `GET /api/v1/auth/users/`

**Query Parameters:**
- `page=1` - Pagination
- `search=john` - Search by name or email
- `company=uuid` - Filter by company

**Response:**
```json
{
  "count": 25,
  "next": "http://api.example.com/users/?page=2",
  "previous": null,
  "results": [...]
}
```

---

#### 7️⃣ Get User Details

**Endpoint:** `GET /api/v1/auth/users/{user_id}/`

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "email": "john.doe@company.com",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+966501234567",
  "company": "550e8400-e29b-41d4-a716-446655440000",
  "company_name": "Naqrah Company",
  "is_active": true,
  "is_first_login": false,
  "roles": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "hr",
      "display_name": "HR (Human Resources)"
    }
  ],
  "permissions": [
    {
      "module": "employees",
      "action": "view"
    },
    {
      "module": "employees",
      "action": "create"
    }
  ],
  "last_login": "2024-04-14T10:30:00Z",
  "created_at": "2024-04-14T09:00:00Z"
}
```

---

#### 8️⃣ Assign Roles to User

**Endpoint:** `POST /api/v1/auth/users/{user_id}/assign_roles/`

```json
{
  "role_ids": [
    "550e8400-e29b-41d4-a716-446655440001",
    "550e8400-e29b-41d4-a716-446655440003"
  ]
}
```

---

#### 9️⃣ Remove Role from User

**Endpoint:** `POST /api/v1/auth/users/{user_id}/remove_role/`

```json
{
  "role_id": "550e8400-e29b-41d4-a716-446655440001"
}
```

---

#### 🔟 Lock User Account

**Endpoint:** `POST /api/v1/auth/users/{user_id}/lock_account/`

**Response:**
```json
{
  "detail": "User account locked"
}
```

---

#### 1️⃣1️⃣ Unlock User Account

**Endpoint:** `POST /api/v1/auth/users/{user_id}/unlock_account/`

---

#### 1️⃣2️⃣ Reset User Password (Admin Only)

**Endpoint:** `POST /api/v1/auth/auth/reset_password/`

```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440002",
  "send_email": true
}
```

**Response:**
```json
{
  "detail": "Password reset successfully",
  "temporary_password": "Email sent to user",
  "user_id": "550e8400-e29b-41d4-a716-446655440002"
}
```

---

### Roles & Permissions

#### 1️⃣3️⃣ List Roles

**Endpoint:** `GET /api/v1/auth/roles/`

**Response:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "hr",
    "description": "HR - Human Resources Department",
    "is_active": true,
    "permissions": [
      {
        "module": "employees",
        "action": "view"
      },
      {
        "module": "employees",
        "action": "create"
      },
      {
        "module": "attendance",
        "action": "view"
      }
    ]
  }
]
```

---

## 👥 System Roles

### 1. Manager (مدير)
**Full access to:**
- Employees Management
- Attendance
- Payroll
- Products
- Stock
- Suppliers
- Orders
- Customers
- Invoices
- Payments
- Expenses
- Reports

### 2. HR (Human Resources)
**Access to:**
- View/Create/Update Employees
- View/Create/Update Attendance
- View/Create/Update Payroll
- View Reports

### 3. Inventory
**Access to:**
- View/Create/Update Products
- View/Create/Update Stock
- View/Create/Update Suppliers
- View Reports

### 4. Sales
**Access to:**
- View/Create/Update Orders
- View/Create/Update Customers
- View/Create/Update Sales Invoices
- View Products
- View Reports

### 5. Finance
**Access to:**
- View/Create/Update Payments
- View/Create/Update Expenses
- View Sales Invoices
- View/Create/Update Reports

---

## 🔒 Security Features Explained

### 1. First Login Flow

When a super admin creates a user:
1. User receives credentials (email + temporary password)
2. User logs in
3. Response includes `is_first_login: true`
4. User is **blocked** from accessing other endpoints
5. User must call `POST /api/v1/auth/auth/change_password/` first
6. After successful password change, system sets `is_first_login: False`
7. User can now access all permitted endpoints

### 2. Account Locking

```
Failed Login Attempt → Increment Counter
After 5 Attempts → Account Locked
Lock Duration → 30 minutes
Successful Login → Counter Reset
```

### 3. JWT Token Lifespan

| Token | Duration |
|-------|----------|
| Access | 15 minutes |
| Refresh | 7 days |

### 4. Multi-Tenancy

- Each user belongs to ONE company
- Queries automatically filter by user's company
- Super Admin can access all companies
- Users cannot see data from other companies

### 5. Audit Logging

All sensitive operations are logged:
- ✓ Login/Logout
- ✓ Failed Login Attempts
- ✓ Password Changes/Resets
- ✓ User Creation/Deletion
- ✓ Role Assignment/Removal
- ✓ Account Locks/Unlocks

---

## 🛠️ Using with Frontend

### Request Format

```javascript
// 1. Login
const loginResponse = await fetch('/api/v1/auth/auth/login/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@company.com',
    password: 'password'
  })
});

const { access, refresh, is_first_login } = await loginResponse.json();

// Store tokens
localStorage.setItem('access_token', access);
localStorage.setItem('refresh_token', refresh);

// 2. If first login, change password
if (is_first_login) {
  const changeResponse = await fetch('/api/v1/auth/auth/change_password/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${access}`
    },
    body: JSON.stringify({
      new_password: 'NewPassword123',
      confirm_password: 'NewPassword123'
    })
  });
}

// 3. Make authenticated requests
const response = await fetch('/api/v1/users/', {
  headers: {
    'Authorization': `Bearer ${access}`
  }
});

// 4. Refresh token when expired
const refreshResponse = await fetch('/api/v1/auth/auth/refresh/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    refresh: refresh
  })
});

const { access: newAccess } = await refreshResponse.json();
localStorage.setItem('access_token', newAccess);
```

---

## 📊 Database Schema

### Key Tables

**users** - NaqrahUser (Custom User Model)
- id (UUID)
- email (unique)
- password_hash
- company_id (FK)
- is_first_login
- is_locked
- failed_login_attempts
- locked_until
- created_at, updated_at

**companies** - Multi-tenant support
- id (UUID)
- name
- slug (unique)
- email
- phone
- address
- is_active

**roles** - Fixed system roles
- id (UUID)
- name (manager, hr, inventory, sales, finance)
- description
- is_system (cannot be deleted)
- is_active

**user_roles** - User-Role relationship (Many-to-Many)
- user_id (FK)
- role_id (FK)
- assigned_by (FK)
- assigned_at

**permissions** - Module + Action access
- role_id (FK)
- module (employees, attendance, etc.)
- action (view, create, update, delete)
- **Unique Constraint:** (role, module, action)

**audit_logs** - Audit trail
- user_id (FK, nullable)
- action (login, logout, user_created, etc.)
- ip_address
- user_agent
- status (success, failure)
- timestamp

---

## 🔧 Environment Variables

Create a `.env` file:

```bash
# Django
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com

# Database
DB_NAME=naqrah
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432

# Redis
REDIS_URL=redis://localhost:6379/0

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com

# JWT
JWT_ALGORITHM=HS256
```

---

## 📝 Custom Permission Classes

Use in your views:

```python
from apps.core.permissions import (
    IsSuperAdmin,
    IsFirstLoginBlockedPermission,
    HasRolePermission,
    RoleBasedPermission,
    CompanyIsolationPermission
)

class MyViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsFirstLoginBlockedPermission, HasRolePermission]
    required_module = 'employees'
    required_action = 'view'
```

---

## 🚨 Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized (Invalid credentials) |
| 403 | Forbidden (Account locked, Insufficient permissions) |
| 404 | Not Found |
| 429 | Too Many Requests (Rate limit) |
| 500 | Server Error |

---

## 🧪 Testing

```bash
# Run tests
python manage.py test apps.users

# Test authentication
pytest tests/test_auth.py -v

# Test permissions
pytest tests/test_permissions.py -v
```

---

## 💡 Best Practices

✅ **Always use HTTPS** in production
✅ **Store tokens securely** (HttpOnly cookies or secure localStorage)
✅ **Refresh tokens before expiry** (15 min for access tokens)
✅ **Log out users** when they close the app
✅ **Monitor audit logs** for suspicious activities
✅ **Rotate secrets** periodically
✅ **Use strong passwords** (enforce in frontend too)
✅ **Implement rate limiting** on frontend
✅ **Never expose tokens** in URLs or logs

---

## 📞 Support & Troubleshooting

**Q: User can't login?**
- Check if user is active: `is_active=True`
- Check if account is locked: `is_locked=False`
- Check company assignment

**Q: Token keeps expiring?**
- Access tokens expire in 15 minutes - use refresh endpoint
- Implement automatic refresh on 401 response

**Q: First login forced password change?**
- This is by design for security
- User will receive `is_first_login: true`
- Must call change_password endpoint first

**Q: How to reset admin password?**
- Use Django admin or shell:
  ```python
  from apps.users.models import NaqrahUser
  user = NaqrahUser.objects.get(email='admin@example.com')
  user.set_password('new_password')
  user.save()
  ```

---

Generated with ❤️ for Naqrah ERP Platform
