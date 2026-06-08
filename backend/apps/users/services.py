"""
Authentication utilities and helper functions
"""

import logging
from datetime import timedelta
from django.utils import timezone
from django.utils.crypto import get_random_string
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken

from .models import NaqrahUser, AuditLog


logger = logging.getLogger(__name__)


class PasswordGenerator:
    """Generate secure temporary passwords"""

    @staticmethod
    def generate_temporary_password(length=12):
        """
        Generate a temporary password suitable for email.
        Includes uppercase, lowercase, numbers but excludes ambiguous chars.
        """
        chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ" \
                "abcdefghijklmnopqrstuvwxyz" \
                "0123456789"
        return get_random_string(length, allowed_chars=chars)


class TokenService:
    """JWT token management service"""

    @staticmethod
    def get_tokens_for_user(user):
        """Generate access and refresh tokens for a user"""
        refresh = RefreshToken.for_user(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }

    @staticmethod
    def decode_token(token):
        """Decode JWT token safely"""
        try:
            return RefreshToken(token)
        except Exception as e:
            logger.warning(f"Token decode error: {str(e)}")
            return None


class AuditService:
    """Audit logging service"""

    @staticmethod
    def log_login(user, ip_address, user_agent, company=None, status='success'):
        """Log login attempt"""
        return AuditLog.objects.create(
            user=user,
            action='login' if status == 'success' else 'login_failed',
            description='Successful login' if status == 'success' else 'Failed login',
            ip_address=ip_address,
            user_agent=user_agent,
            status=status,
            company=company or user.company
        )

    @staticmethod
    def log_logout(user, ip_address, user_agent, company=None):
        """Log logout"""
        return AuditLog.objects.create(
            user=user,
            action='logout',
            description='User logged out',
            ip_address=ip_address,
            user_agent=user_agent,
            status='success',
            company=company or user.company
        )

    @staticmethod
    def log_password_change(user, ip_address, user_agent, company=None):
        """Log password change"""
        return AuditLog.objects.create(
            user=user,
            action='password_change',
            description='Password changed',
            ip_address=ip_address,
            user_agent=user_agent,
            status='success',
            company=company or user.company
        )

    @staticmethod
    def log_password_reset(admin_user, target_user, ip_address, user_agent, company=None):
        """Log admin password reset"""
        return AuditLog.objects.create(
            user=admin_user,
            action='password_reset',
            description=f'Reset password for user {target_user.email}',
            ip_address=ip_address,
            user_agent=user_agent,
            status='success',
            resource_type='user',
            resource_id=str(target_user.id),
            company=company or admin_user.company
        )

    @staticmethod
    def log_user_creation(admin_user, new_user, ip_address, user_agent, company=None):
        """Log user creation"""
        return AuditLog.objects.create(
            user=admin_user,
            action='user_created',
            description=f'Created user {new_user.email}',
            ip_address=ip_address,
            user_agent=user_agent,
            status='success',
            resource_type='user',
            resource_id=str(new_user.id),
            company=company or admin_user.company
        )

    @staticmethod
    def log_account_lock(admin_user, target_user, ip_address, user_agent, company=None):
        """Log account lock"""
        return AuditLog.objects.create(
            user=admin_user,
            action='user_locked',
            description=f'Locked account for user {target_user.email}',
            ip_address=ip_address,
            user_agent=user_agent,
            status='success',
            resource_type='user',
            resource_id=str(target_user.id),
            company=company or admin_user.company
        )

    @staticmethod
    def log_role_assignment(admin_user, user, role, ip_address, user_agent, company=None):
        """Log role assignment"""
        return AuditLog.objects.create(
            user=admin_user,
            action='role_assigned',
            description=f'Assigned role {role.get_name_display()} to {user.email}',
            ip_address=ip_address,
            user_agent=user_agent,
            status='success',
            resource_type='user_role',
            resource_id=str(user.id),
            company=company or admin_user.company
        )


class UserAccountService:
    """User account management service"""

    @staticmethod
    def create_user_with_roles(email, first_name, last_name, company, roles=None,
                               password=None, is_active=True):
        """
        Create a new user with assigned roles.

        Args:
            email: User email
            first_name: User first name
            last_name: User last name
            company: Company instance
            roles: List of Role instances
            password: Optional password (generates temp if not provided)
            is_active: User active status

        Returns:
            NaqrahUser instance
        """
        if NaqrahUser.objects.filter(email=email).exists():
            raise ValueError(f"User with email {email} already exists")

        if not password:
            password = PasswordGenerator.generate_temporary_password()

        user = NaqrahUser.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            company=company,
            is_active=is_active,
            is_first_login=True
        )

        # Assign roles
        if roles:
            for role in roles:
                from .models import UserRole
                UserRole.objects.create(user=user, role=role)

        logger.info(f"User created: {email}")
        return user

    @staticmethod
    def lock_user_account(user, duration_minutes=30):
        """Lock user account for specified duration"""
        user.is_locked = True
        user.locked_until = timezone.now() + timedelta(minutes=duration_minutes)
        user.failed_login_attempts = 0
        user.save()
        logger.warning(f"Account locked for user: {user.email}")

    @staticmethod
    def unlock_user_account(user):
        """Unlock user account"""
        user.unlock_account()
        logger.info(f"Account unlocked for user: {user.email}")

    @staticmethod
    def deactivate_user(user):
        """Deactivate user account"""
        user.is_active = False
        user.save()
        logger.info(f"User deactivated: {user.email}")

    @staticmethod
    def activate_user(user):
        """Activate user account"""
        user.is_active = True
        user.save()
        logger.info(f"User activated: {user.email}")

    @staticmethod
    def get_user_permissions(user):
        """Get all permissions for a user based on their roles"""
        if user.is_superuser:
            # Superuser has all permissions
            from .models import Permission
            return Permission.objects.all().values('module', 'action').distinct()

        # Get permissions from active roles
        return user.roles\
            .filter(userrole__is_active=True)\
            .values_list('permissions__module', 'permissions__action')\
            .distinct()

    @staticmethod
    def user_has_permission(user, module, action):
        """Check if user has specific permission"""
        if user.is_superuser:
            return True

        return user.roles\
            .filter(
                userrole__is_active=True,
                permissions__module=module,
                permissions__action=action
            ).exists()


class FirstLoginService:
    """First login flow service"""

    @staticmethod
    def handle_first_login(user):
        """
        Process first login:
        1. Force password change
        2. Block access to other endpoints
        3. Mark completion
        """
        if not user.is_first_login:
            return None

        return {
            'requires_password_change': True,
            'allowed_endpoints': ['auth/change_password', 'auth/logout'],
            'message': 'You must change your password before accessing the system'
        }

    @staticmethod
    def complete_first_login(user, new_password):
        """Mark first login as complete"""
        user.set_password(new_password)
        user.is_first_login = False
        user.save()
        logger.info(f"First login completed for user: {user.email}")
        return user
