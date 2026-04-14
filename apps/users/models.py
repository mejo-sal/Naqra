from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
import uuid


class Company(models.Model):
    """Multi-tenant company/organization model"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, unique=True)
    slug = models.SlugField(unique=True)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'companies'
        verbose_name_plural = 'Companies'
        ordering = ['-created_at']

    def __str__(self):
        return self.name


class CustomUserManager(BaseUserManager):
    """Custom user manager for NaqrahUser"""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError(_('Email address is required'))
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_first_login', False)

        if not extra_fields.get('is_staff'):
            raise ValueError(_('Superuser must have is_staff=True'))
        if not extra_fields.get('is_superuser'):
            raise ValueError(_('Superuser must have is_superuser=True'))

        return self.create_user(email, password, **extra_fields)


class NaqrahUser(AbstractUser):
    """Custom user model for Naqrah ERP platform"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = None  # Remove username field
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='users',
        null=True,
        blank=True
    )
    is_first_login = models.BooleanField(
        default=True,
        help_text=_('User must change password on first login')
    )
    is_locked = models.BooleanField(
        default=False,
        help_text=_('Account locked due to failed login attempts')
    )
    failed_login_attempts = models.IntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)
    last_ip = models.GenericIPAddressField(null=True, blank=True)
    last_user_agent = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    class Meta:
        db_table = 'users'
        verbose_name = _('User')
        verbose_name_plural = _('Users')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['company', 'is_active']),
            models.Index(fields=['is_locked']),
        ]

    def __str__(self):
        return f"{self.get_full_name()} ({self.email})"

    @property
    def full_name(self):
        return self.get_full_name()

    def has_role(self, role_name):
        """Check if user has a specific role"""
        return self.roles.filter(name=role_name).exists()

    def has_permission_for_action(self, module, action):
        """Check if user has permission for a specific module action"""
        return self.roles.filter(
            permissions__module=module,
            permissions__action=action
        ).exists()

    def unlock_account(self):
        """Unlock user account and reset failed login attempts"""
        self.is_locked = False
        self.failed_login_attempts = 0
        self.locked_until = None
        self.save()

    def increment_failed_login(self):
        """Increment failed login attempts and potentially lock account"""
        self.failed_login_attempts += 1
        if self.failed_login_attempts >= 5:
            from django.utils import timezone
            self.is_locked = True
            self.locked_until = timezone.now() + timezone.timedelta(minutes=30)
        self.save()

    def reset_failed_login(self):
        """Reset failed login attempts after successful login"""
        self.failed_login_attempts = 0
        self.is_locked = False
        self.locked_until = None
        self.save()


class Role(models.Model):
    """System roles (Manager, HR, Inventory, Sales, Finance)"""

    ROLE_CHOICES = [
        ('manager', _('Manager (مدير)')),
        ('hr', _('HR (Human Resources)')),
        ('inventory', _('Inventory')),
        ('sales', _('Sales')),
        ('finance', _('Finance')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50, unique=True, choices=ROLE_CHOICES)
    description = models.TextField(blank=True)
    is_system = models.BooleanField(
        default=True,
        help_text=_('System roles cannot be deleted')
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'roles'
        verbose_name = _('Role')
        verbose_name_plural = _('Roles')
        ordering = ['name']

    def __str__(self):
        return self.get_name_display()

    def clean(self):
        if self.is_system and self.name not in dict(self.ROLE_CHOICES).keys():
            raise ValidationError(_('Invalid system role'))


class Permission(models.Model):
    """RBAC Permission model - defines what each role can do"""

    MODULE_CHOICES = [
        ('employees', _('Employees Management')),
        ('attendance', _('Attendance')),
        ('payroll', _('Payroll')),
        ('products', _('Products')),
        ('stock', _('Stock')),
        ('suppliers', _('Suppliers')),
        ('orders', _('Orders')),
        ('customers', _('Customers')),
        ('invoices', _('Invoices')),
        ('payments', _('Payments')),
        ('expenses', _('Expenses')),
        ('reports', _('Reports')),
        ('users', _('Users Management')),
        ('roles', _('Roles Management')),
    ]

    ACTION_CHOICES = [
        ('view', _('View')),
        ('create', _('Create')),
        ('update', _('Update')),
        ('delete', _('Delete')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.ForeignKey(
        Role,
        on_delete=models.CASCADE,
        related_name='permissions'
    )
    module = models.CharField(max_length=50, choices=MODULE_CHOICES)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'permissions'
        unique_together = ('role', 'module', 'action')
        verbose_name = _('Permission')
        verbose_name_plural = _('Permissions')
        indexes = [
            models.Index(fields=['role', 'module', 'action']),
        ]

    def __str__(self):
        return f"{self.get_role_display()} - {self.get_module_display()} ({self.get_action_display()})"


class UserRole(models.Model):
    """Through model for User-Role relationship (many-to-many)"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        NaqrahUser,
        on_delete=models.CASCADE,
        related_name='roles'
    )
    role = models.ForeignKey(
        Role,
        on_delete=models.CASCADE,
        related_name='users'
    )
    assigned_by = models.ForeignKey(
        NaqrahUser,
        on_delete=models.SET_NULL,
        null=True,
        related_name='assigned_roles'
    )
    assigned_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'user_roles'
        unique_together = ('user', 'role')
        verbose_name = _('User Role')
        verbose_name_plural = _('User Roles')
        indexes = [
            models.Index(fields=['user', 'is_active']),
            models.Index(fields=['role', 'is_active']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.role.get_name_display()}"

    def save(self, *args, **kwargs):
        # Auto-link user role through the User model
        super().save(*args, **kwargs)


class AuditLog(models.Model):
    """Audit trail for sensitive operations"""

    ACTION_CHOICES = [
        ('login', _('Login')),
        ('login_failed', _('Failed Login')),
        ('logout', _('Logout')),
        ('password_change', _('Password Change')),
        ('password_reset', _('Password Reset')),
        ('user_created', _('User Created')),
        ('user_updated', _('User Updated')),
        ('user_deleted', _('User Deleted')),
        ('user_locked', _('User Locked')),
        ('role_assigned', _('Role Assigned')),
        ('role_removed', _('Role Removed')),
        ('permission_changed', _('Permission Changed')),
        ('account_accessed', _('Account Accessed')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        NaqrahUser,
        on_delete=models.SET_NULL,
        null=True,
        related_name='audit_logs'
    )
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    description = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    resource_type = models.CharField(max_length=50, blank=True)
    resource_id = models.CharField(max_length=255, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[('success', 'Success'), ('failure', 'Failure')],
        default='success'
    )
    timestamp = models.DateTimeField(auto_now_add=True)
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='audit_logs',
        null=True,
        blank=True
    )

    class Meta:
        db_table = 'audit_logs'
        verbose_name = _('Audit Log')
        verbose_name_plural = _('Audit Logs')
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['action', 'timestamp']),
            models.Index(fields=['company', 'timestamp']),
        ]

    def __str__(self):
        return f"{self.user.email if self.user else 'Unknown'} - {self.get_action_display()}"
