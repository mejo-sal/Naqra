from rest_framework.permissions import BasePermission, SAFE_METHODS
from django.utils.translation import gettext_lazy as _


class IsSuperAdmin(BasePermission):
    """Only superuser/admin can access"""
    message = _('Only Super Admin can access this resource')

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_superuser)


class IsCompanyAdmin(BasePermission):
    """User must be admin of the same company"""
    message = _('You must be admin of the same company')

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        return obj.company == request.user.company or request.user.is_superuser


class IsFirstLoginUser(BasePermission):
    """
    Allow access only to first-login users.
    Used to force password change on first login.
    """
    message = _('This endpoint is only available for first-time users')

    def has_permission(self, request, view):
        # Check if action requires first login
        if hasattr(view, 'action') and view.action == 'change_password':
            # First login users can access change_password
            # Non-first login users can also access it normally
            return True
        return bool(request.user and request.user.is_first_login)


class IsFirstLoginBlockedPermission(BasePermission):
    """
    Block access for first-login users to all endpoints except change_password.
    Ensures first-login users are forced to change password before accessing system.
    """
    message = _('You must change your password before accessing this resource')

    def has_permission(self, request, view):
        if request.user and request.user.is_authenticated:
            # Allow access if not first login
            if not request.user.is_first_login:
                return True
            # Allow access to specific endpoints
            if hasattr(view, 'action') and view.action in ['change_password', 'logout']:
                return True
            # Block first-login users from other endpoints
            return False
        return True


class HasRolePermission(BasePermission):
    """
    Check if user has required role permission for an action.
    Requires 'required_module' and 'required_action' in view.
    """
    message = _('You do not have permission for this action')

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # Superuser always has permission
        if request.user.is_superuser:
            return True

        # Get required module and action from view
        required_module = getattr(view, 'required_module', None)
        required_action = getattr(view, 'required_action', None)

        if not required_module or not required_action:
            return True

        # Check if user has permission
        return request.user.has_permission_for_action(required_module, required_action)


class RoleBasedPermission(BasePermission):
    """
    Role-based access control with module and action support.
    Define role_permissions in view:
    role_permissions = {
        'manager': ['view', 'create', 'update', 'delete'],
        'hr': ['view', 'create', 'update'],
        'inventory': ['view', 'update'],
    }
    """
    message = _('You do not have permission to perform this action')

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # Superuser always has access
        if request.user.is_superuser:
            return True

        # Get role permissions from view
        role_permissions = getattr(view, 'role_permissions', {})
        if not role_permissions:
            return True

        # Get user roles
        user_roles = request.user.roles.values_list('name', flat=True)

        # Check if any of user's roles have permissions
        for role in user_roles:
            if role in role_permissions:
                return True

        return False

    def has_object_permission(self, request, view, obj):
        # Object-level permission - check if object belongs to user's company
        if hasattr(obj, 'company'):
            return obj.company == request.user.company or request.user.is_superuser
        return True


class ManagerFullAccessPermission(BasePermission):
    """Manager role has full access to all modules"""
    message = _('Only Manager role has access to this resource')

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.is_superuser:
            return True

        return request.user.has_role('manager')


class ReadOnlyOrRolePermission(BasePermission):
    """
    Allow read access to authenticated users.
    Write access only for users with specific roles.
    Use with:
    read_allowed = ['manager', 'hr', 'inventory', 'sales', 'finance']
    write_allowed = ['manager', 'hr']
    """
    message = _('You do not have permission to perform this action')

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # Superuser always has access
        if request.user.is_superuser:
            return True

        # Allow read methods
        if request.method in SAFE_METHODS:
            read_allowed = getattr(view, 'read_allowed', None)
            if read_allowed is None:
                return True
            user_roles = set(request.user.roles.values_list('name', flat=True))
            return bool(user_roles.intersection(read_allowed))

        # Check write access
        write_allowed = getattr(view, 'write_allowed', [])
        if not write_allowed:
            return False

        user_roles = set(request.user.roles.values_list('name', flat=True))
        return bool(user_roles.intersection(write_allowed))


class CompanyIsolationPermission(BasePermission):
    """
    Ensure strict multi-tenancy isolation.
    Users can only see/edit data from their company.
    """
    message = _('You do not have permission to access this resource')

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return bool(request.user.company or request.user.is_superuser)

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True

        # Check if object has company attribute
        if hasattr(obj, 'company'):
            return obj.company == request.user.company

        # Check if object has user attribute with company
        if hasattr(obj, 'users'):
            return obj == request.user.company

        return False
