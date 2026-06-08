# 🚀 Naqrah Authentication System - Setup Guide

## Summary

This document provides a complete guide to implement and deploy the secure authentication and authorization system for Naqrah ERP.

---

## 📦 What's Included

### Core Models
- ✅ **NaqrahUser** - Custom Django user model with company/tenant, first login flag, account locking
- ✅ **Company** - Multi-tenant support with tenant isolation
- ✅ **Role** - 5 system roles: Manager, HR, Inventory, Sales, Finance
- ✅ **Permission** - Module + Action based RBAC
- ✅ **UserRole** - ManyToMany relationship with assignment tracking
- ✅ **AuditLog** - Comprehensive audit trail with IP tracking

### API Endpoints
- ✅ `POST /api/v1/auth/auth/login/` - Email/password login with rate limiting
- ✅ `POST /api/v1/auth/auth/change_password/` - First login password change (forced)
- ✅ `POST /api/v1/auth/auth/refresh/` - Refresh JWT access token
- ✅ `POST /api/v1/auth/auth/logout/` - Logout with token blacklist
- ✅ `POST /api/v1/auth/auth/reset_password/` - Admin password reset
- ✅ `POST /api/v1/auth/users/` - Create user (Super Admin only)
- ✅ `GET /api/v1/auth/users/` - List users
- ✅ `GET /api/v1/auth/users/{id}/` - Get user details
- ✅ `POST /api/v1/auth/users/{id}/assign_roles/` - Assign roles
- ✅ `POST /api/v1/auth/users/{id}/remove_role/` - Remove role
- ✅ `POST /api/v1/auth/users/{id}/lock_account/` - Lock account
- ✅ `POST /api/v1/auth/users/{id}/unlock_account/` - Unlock account
- ✅ `GET /api/v1/auth/roles/` - List roles and permissions
- ✅ `GET /api/v1/auth/companies/` - List companies (Super Admin)

### Security Features
- ✅ JWT Authentication with access + refresh tokens
- ✅ First login forced password change
- ✅ Account locking after 5 failed attempts (30 min lockout)
- ✅ Rate limiting (10 login attempts per 5 minutes)
- ✅ Password strength validation
- ✅ Multi-tenancy isolation
- ✅ Comprehensive audit logging
- ✅ RBAC with module/action permissions
- ✅ HTTPS + Secure cookies (production)

### Permission Classes
- ✅ `IsSuperAdmin` - Super admin only
- ✅ `IsFirstLoginBlockedPermission` - Force first-login password change
- ✅ `HasRolePermission` - Module/Action permission checking
- ✅ `RoleBasedPermission` - Role-based view access
- ✅ `CompanyIsolationPermission` - Strict tenant isolation

### Services & Utilities
- ✅ `PasswordGenerator` - Secure temporary password generation
- ✅ `TokenService` - JWT token management
- ✅ `AuditService` - Comprehensive audit logging
- ✅ `UserAccountService` - User lifecycle management
- ✅ `FirstLoginService` - First login flow handling

### Management Commands
- ✅ `initialize_naqrah` - Create roles, permissions, default company, super admin

---

## 🔧 Installation & Setup

### Step 1: Install Dependencies

```bash
cd /path/to/naqra
pip install -r requirements/base.txt
```

### Step 2: Configure Environment

Create `.env` file in project root:

```
# Django Settings
SECRET_KEY=your-very-secret-key-here-change-in-production
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com

# Database (PostgreSQL)
DB_NAME=naqrah
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_HOST=localhost
DB_PORT=5432

# Redis (for token blacklist and caching)
REDIS_URL=redis://localhost:6379/0

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000,https://yourdomain.com

# Email (for sending credentials)
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

### Step 3: Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 4: Create Superuser & Initialize System

```bash
python manage.py initialize_naqrah \
  --create-superuser \
  --email admin@naqrah.com \
  --password YourSecurePass123! \
  --company-name "Naqrah Headquarters"
```

This command will:
- ✓ Create 5 system roles (Manager, HR, Inventory, Sales, Finance)
- ✓ Create 50+ role-specific permissions
- ✓ Create a default company
- ✓ Create a super admin user

### Step 5: Create Superuser via Django Admin (Alternative)

If you prefer interactive setup:

```bash
python manage.py createsuperuser
# Email: admin@naqrah.com
# Password: YourSecurePass123!
```

Then manually initialize roles:

```bash
python manage.py initialize_naqrah --company-name "Naqrah Headquarters"
```

### Step 6: Start Development Server

```bash
python manage.py runserver
```

Access admin at: `http://localhost:8000/admin/`

---

## 📊 Database Structure

```
┌─────────────────┐
│   NaqrahUser    │
├─────────────────┤
│ id (UUID)       │
│ email (UNIQUE)  │ ← Email/password login
│ password        │ ← Bcrypt hashed
│ company_id ──────→ Company
│ is_first_login  │ ← Forces password change
│ is_locked       │ ← Account lock status
│ failed_attempts │ ← Rate limiting counter
└────────┬────────┘
         │
         │ (Many-to-Many via UserRole)
         │
         ↓
  ┌──────────────┐
  │ UserRole     │
  ├──────────────┤
  │ user_id ─────┤
  │ role_id ─────→ Role
  │ assigned_by  │
  │ assigned_at  │
  └──────────────┘
         │
         ↓
  ┌──────────────────────┐
  │ Role                 │
  ├──────────────────────┤
  │ id (UUID)            │
  │ name (UNIQUE)        │
  │ is_system=True       │ ← Cannot be deleted
  │ ↓ One-to-Many        │
  │ ┌──────────────────┐ │
  │ │ Permission       │ │
  │ ├──────────────────┤ │
  │ │ role_id ────────→│ │
  │ │ module           │ │
  │ │ action           │ │
  │ │ (UNIQUE: role+   │ │
  │ │  module+action)  │ │
  │ └──────────────────┘ │
  └──────────────────────┘

┌──────────────────┐
│ AuditLog         │
├──────────────────┤
│ id (UUID)        │
│ user_id          │
│ action           │
│ ip_address       │
│ user_agent       │
│ status           │
│ timestamp        │
│ company_id       │
└──────────────────┘
```

---

## 🔐 First Login Flow Diagram

```
┌─────────────────────────────────────────┐
│ Super Admin Creates User                │
│ - Sets email + temporary password       │
│ - Assigns roles                         │
│ - is_first_login = True                 │
└──────────────┬──────────────────────────┘
               │
               ↓
    ┌──────────────────────┐
    │ User Receives Email  │
    │ with Credentials     │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────────────────┐
    │ POST /auth/login/                │
    │ {email, temporary_password}      │
    │ Response: is_first_login = true  │
    │ Tokens: access + refresh         │
    └──────────┬───────────────────────┘
               │
               ↓
    ┌──────────────────────────────────────────┐
    │ ⚠️ ACCESS BLOCKED                        │
    │ Only allowed endpoints:                  │
    │ - POST /auth/change_password/            │
    │ - POST /auth/logout/                     │
    │ All other endpoints: 403 Forbidden       │
    └──────────┬───────────────────────────────┘
               │
               ↓
    ┌──────────────────────────────────┐
    │ POST /auth/change_password/      │
    │ {new_password, confirm_password} │
    │ Response: Password changed       │
    └──────────┬───────────────────────┘
               │
               ↓
    ┌──────────────────────────────────┐
    │ is_first_login = False           │
    │ ✅ FULL ACCESS GRANTED           │
    │ User can now access all          │
    │ permitted endpoints              │
    └──────────────────────────────────┘
```

---

## 📝 Using the System

### Example 1: Create New HR Employee User

```bash
curl -X POST http://localhost:8000/api/v1/auth/users/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {ADMIN_TOKEN}" \
  -d '{
    "email": "ahmed.hassan@company.com",
    "first_name": "Ahmed",
    "last_name": "Hassan",
    "phone": "+966501234567",
    "company": "550e8400-e29b-41d4-a716-446655440000",
    "roles": ["550e8400-e29b-41d4-a716-446655440001"],
    "send_credentials": true,
    "is_active": true
  }'
```

### Example 2: Login Flow for New User

```bash
# Step 1: Login with temporary password
curl -X POST http://localhost:8000/api/v1/auth/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmed.hassan@company.com",
    "password": "TempPass123456"
  }'

# Response: { access, refresh, is_first_login: true }

# Step 2: Change password (MUST DO THIS FIRST)
curl -X POST http://localhost:8000/api/v1/auth/auth/change_password/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {ACCESS_TOKEN}" \
  -d '{
    "new_password": "MySecurePass123!",
    "confirm_password": "MySecurePass123!"
  }'

# Step 3: Now user can access other endpoints
curl http://localhost:8000/api/v1/auth/users/ \
  -H "Authorization: Bearer {ACCESS_TOKEN}"
```

### Example 3: Check User Permissions

```bash
# Get user with all permissions
curl http://localhost:8000/api/v1/auth/users/550e8400-e29b-41d4-a716-446655440002/ \
  -H "Authorization: Bearer {ADMIN_TOKEN}"

# Response includes:
# {
#   ...user info...
#   "roles": [{id, name, display_name}],
#   "permissions": [
#     {module: "employees", action: "view"},
#     {module: "employees", action: "create"},
#     ...
#   ]
# }
```

---

## 🔒 Applying to Other Modules

To enforce authentication and authorization in other modules:

```python
# apps/hr/views.py
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from apps.core.permissions import IsFirstLoginBlockedPermission, HasRolePermission

class EmployeeViewSet(viewsets.ModelViewSet):
    permission_classes = [
        IsAuthenticated,
        IsFirstLoginBlockedPermission,
        HasRolePermission
    ]
    required_module = 'employees'  # Check permissions for this module
    required_action = 'view'        # Check permissions for this action

    def get_queryset(self):
        # Auto-filter by user's company
        return Employee.objects.filter(company=self.request.user.company)
```

---

## 🧪 Testing

### Test Login

```bash
# Valid credentials
curl -X POST http://localhost:8000/api/v1/auth/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@naqrah.com",
    "password": "YourSecurePass123!"
  }'

# Invalid email
curl -X POST http://localhost:8000/api/v1/auth/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "notexist@example.com",
    "password": "anypassword"
  }'
# Response: 401 - Invalid email or password

# Failed attempts (watch failed_login_attempts)
# After 5 failed: Account locked, is_locked=True
# Locked for 30 minutes automatically
```

### Test Rate Limiting

```bash
# Rate limit: 10 attempts per 5 minutes
for i in {1..15}; do
  curl -X POST http://localhost:8000/api/v1/auth/auth/login/ \
    -H "Content-Type: application/json" \
    -d '{"email": "test@test.com", "password": "wrong"}'
done
# After 10 attempts: 429 Too Many Requests
```

### Test First Login Flow

```bash
# 1. Login (is_first_login: true)
# 2. Try accessing other endpoint
curl http://localhost:8000/api/v1/auth/users/ \
  -H "Authorization: Bearer {TOKEN}"
# Response: 403 - You must change password

# 3. Change password
# 4. Now can access
curl http://localhost:8000/api/v1/auth/users/ \
  -H "Authorization: Bearer {TOKEN}"
# Response: 200 - User list
```

---

## 🐛 Troubleshooting

### Issue: "Invalid email or password"
- Check user exists: `NaqrahUser.objects.filter(email='email@example.com')`
- Check user is active: `user.is_active`
- Check password: `user.check_password('password')`

### Issue: "Account is locked"
- Check lock status: `user.is_locked`
- Check lock time: `user.locked_until > now()`
- Unlock: Admin dashboard or `user.unlock_account()`

### Issue: "You must change password before accessing"
- This is first login - call change_password endpoint first
- Check: `user.is_first_login`

### Issue: "You do not have permission"
- Check user's roles: `user.roles.all()`
- Check role's permissions: `role.permissions.all()`
- Verify endpoint's `required_module` and `required_action`

### Issue: Token expired
- Refresh token: `POST /api/v1/auth/auth/refresh/` with refresh token
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days

---

## 📈 Monitoring & Audit

### Check Login Attempts

```python
from apps.users.models import AuditLog

# Last 10 failed logins
AuditLog.objects.filter(
    action='login_failed'
).order_by('-timestamp')[:10]

# Failed logins for specific user
AuditLog.objects.filter(
    user__email='user@company.com',
    action='login_failed'
)

# All logins today
from django.utils import timezone
today = timezone.now().date()
AuditLog.objects.filter(
    action__in=['login', 'login_failed'],
    timestamp__date=today
)
```

### Export Audit Logs

```python
import csv
from django.utils import timezone

audit_logs = AuditLog.objects.all()

with open('audit_report.csv', 'w') as f:
    writer = csv.writer(f)
    writer.writerow(['User', 'Action', 'Status', 'IP', 'Timestamp'])
    for log in audit_logs:
        writer.writerow([
            log.user.email if log.user else 'System',
            log.action,
            log.status,
            log.ip_address,
            log.timestamp
        ])
```

---

## 🚀 Deployment Checklist

- [ ] Update `SECRET_KEY` in production `.env`
- [ ] Set `DEBUG=False`
- [ ] Configure PostgreSQL with strong credentials
- [ ] Set up Redis for token blacklist
- [ ] Configure email service for user credentials
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Set `SECURE_SSL_REDIRECT=True`
- [ ] Set `SESSION_COOKIE_SECURE=True`
- [ ] Set `CSRF_COOKIE_SECURE=True`
- [ ] Configure `ALLOWED_HOSTS` with your domain
- [ ] Configure `CORS_ALLOWED_ORIGINS` with frontend domain
- [ ] Run migrations on production database
- [ ] Initialize system with production admin
- [ ] Set up log rotation
- [ ] Configure backup strategy for database
- [ ] Monitor API rate limits and usage
- [ ] Set up alerting for failed login attempts
- [ ] Review audit logs regularly

---

## 📚 Additional Resources

- **Full API Documentation:** See `AUTH_SYSTEM_DOCUMENTATION.md`
- **Django REST Framework:** https://www.django-rest-framework.org/
- **djangorestframework-simplejwt:** https://django-rest-framework-simplejwt.readthedocs.io/
- **Django Security:** https://docs.djangoproject.com/en/5.0/topics/security/

---

**System Version:** 1.0.0
**Last Updated:** 2024-04-14
**License:** MIT

For support contact: naqrah@company.com
