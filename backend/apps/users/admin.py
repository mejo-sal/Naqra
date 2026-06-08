from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _
from .models import NaqrahUser, Company, Role, Permission, UserRole, AuditLog


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'email', 'slug')
    readonly_fields = ('id', 'created_at', 'updated_at')
    fieldsets = (
        (_('Company Information'), {
            'fields': ('id', 'name', 'slug', 'email', 'phone', 'address')
        }),
        (_('Status'), {
            'fields': ('is_active',)
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(NaqrahUser)
class NaqrahUserAdmin(BaseUserAdmin):
    ordering = ('email',)
    list_display = ('email', 'full_name', 'company', 'is_active', 'is_first_login', 'is_locked', 'last_login')
    list_filter = ('is_active', 'is_first_login', 'is_locked', 'company', 'created_at')
    search_fields = ('email', 'first_name', 'last_name', 'phone')
    readonly_fields = ('id', 'created_at', 'updated_at', 'last_login', 'locked_until', 'last_ip')

    fieldsets = (
        (_('Personal Information'), {
            'fields': ('id', 'email', 'first_name', 'last_name', 'phone')
        }),
        (_('Company'), {
            'fields': ('company',)
        }),
        (_('Authentication'), {
            'fields': ('password',)
        }),
        (_('Status'), {
            'fields': ('is_active', 'is_first_login', 'is_staff', 'is_superuser')
        }),
        (_('Security'), {
            'fields': ('is_locked', 'failed_login_attempts', 'locked_until', 'last_ip'),
            'classes': ('collapse',)
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at', 'last_login'),
            'classes': ('collapse',)
        }),
    )

    filter_horizontal = ()

    def save_model(self, request, obj, form, change):
        if not change:
            # New user
            obj.is_first_login = True
        super().save_model(request, obj, form, change)


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_active', 'is_system', 'created_at')
    list_filter = ('is_active', 'is_system', 'created_at')
    search_fields = ('name', 'description')
    readonly_fields = ('id', 'created_at', 'updated_at')

    fieldsets = (
        (_('Role Information'), {
            'fields': ('id', 'name', 'description')
        }),
        (_('Settings'), {
            'fields': ('is_active', 'is_system')
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Permission)
class PermissionAdmin(admin.ModelAdmin):
    list_display = ('role', 'module', 'action', 'created_at')
    list_filter = ('role', 'module', 'action', 'created_at')
    search_fields = ('role__name', 'module')
    readonly_fields = ('id', 'created_at')

    fieldsets = (
        (_('Permission'), {
            'fields': ('id', 'role', 'module', 'action')
        }),
        (_('Timestamp'), {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )


@admin.register(UserRole)
class UserRoleAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'assigned_by', 'assigned_at', 'is_active')
    list_filter = ('role', 'is_active', 'assigned_at')
    search_fields = ('user__email', 'role__name')
    readonly_fields = ('id', 'assigned_at')

    fieldsets = (
        (_('Assignment'), {
            'fields': ('id', 'user', 'role', 'assigned_by', 'is_active')
        }),
        (_('Timestamp'), {
            'fields': ('assigned_at',),
            'classes': ('collapse',)
        }),
    )


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'action', 'status', 'timestamp', 'ip_address')
    list_filter = ('action', 'status', 'timestamp', 'company')
    search_fields = ('user__email', 'description', 'ip_address')
    readonly_fields = ('id', 'timestamp')

    fieldsets = (
        (_('Event'), {
            'fields': ('id', 'user', 'action', 'status', 'description')
        }),
        (_('Resource'), {
            'fields': ('resource_type', 'resource_id'),
            'classes': ('collapse',)
        }),
        (_('Request Information'), {
            'fields': ('ip_address', 'user_agent'),
            'classes': ('collapse',)
        }),
        (_('Company'), {
            'fields': ('company',)
        }),
        (_('Timestamp'), {
            'fields': ('timestamp',),
            'classes': ('collapse',)
        }),
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
