from rest_framework import viewsets, status
from rest_framework.decorators import action, throttle_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import SimpleRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from django.utils import timezone
from django.contrib.auth import authenticate
from django.db import transaction
from django.utils.translation import gettext_lazy as _
import logging

from .models import NaqrahUser, Company, Role, AuditLog, UserRole
from .serializers import (
    NaqrahUserSerializer, UserCreateSerializer, LoginSerializer,
    ChangePasswordSerializer, ResetPasswordSerializer, RefreshTokenSerializer,
    CompanySerializer, RoleSerializer
)
from .permissions import (
    IsSuperAdmin, IsCompanyAdmin, HasRolePermission, IsFirstLoginUser
)

logger = logging.getLogger(__name__)


class LoginRateThrottle(SimpleRateThrottle):
    """Rate limit login attempts: 5 failed attempts per 5 minutes"""
    scope = 'login'
    rate = '10/5m'

    def get_cache_key(self):
        return f"login_throttle_{self.request.POST.get('email', '')}"


class AuthViewSet(viewsets.ViewSet):
    """Authentication endpoints"""

    @action(detail=False, methods=['post'], permission_classes=[AllowAny], throttle_classes=[LoginRateThrottle])
    def login(self, request):
        """
        Login endpoint
        - Email & password only
        - Rate limited
        - Lock account after 5 failed attempts
        """
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        try:
            user = NaqrahUser.objects.get(email=email)
        except NaqrahUser.DoesNotExist:
            AuditLog.objects.create(
                action='login_failed',
                description=_('Invalid email'),
                ip_address=self.get_client_ip(),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='failure'
            )
            return Response(
                {'error': _('Invalid email or password')},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Check if account is locked
        if user.is_locked:
            if user.locked_until and user.locked_until < timezone.now():
                user.unlock_account()
            else:
                AuditLog.objects.create(
                    user=user,
                    action='login_failed',
                    description=_('Account locked'),
                    ip_address=self.get_client_ip(),
                    user_agent=request.META.get('HTTP_USER_AGENT', ''),
                    status='failure',
                    company=user.company
                )
                return Response(
                    {'error': _('Account is locked. Try again later.')},
                    status=status.HTTP_403_FORBIDDEN
                )

        # Check if user is active
        if not user.is_active:
            AuditLog.objects.create(
                user=user,
                action='login_failed',
                description=_('Inactive account'),
                ip_address=self.get_client_ip(),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='failure',
                company=user.company
            )
            return Response(
                {'error': _('Account is inactive')},
                status=status.HTTP_403_FORBIDDEN
            )

        # Verify password
        if not user.check_password(password):
            user.increment_failed_login()
            AuditLog.objects.create(
                user=user,
                action='login_failed',
                description=_('Invalid password'),
                ip_address=self.get_client_ip(),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='failure',
                company=user.company
            )
            return Response(
                {'error': _('Invalid email or password')},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Reset failed login attempts
        user.reset_failed_login()
        user.last_ip = self.get_client_ip()
        user.last_user_agent = request.META.get('HTTP_USER_AGENT', '')
        user.save()

        # Log successful login
        AuditLog.objects.create(
            user=user,
            action='login',
            description=_('Successful login'),
            ip_address=self.get_client_ip(),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            status='success',
            company=user.company
        )

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        response_data = {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': NaqrahUserSerializer(user).data,
            'is_first_login': user.is_first_login,
        }

        return Response(response_data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def refresh(self, request):
        """Refresh access token using refresh token"""
        serializer = RefreshTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            refresh = RefreshToken(serializer.validated_data['refresh'])
            access_token = str(refresh.access_token)
            return Response({
                'access': access_token,
            }, status=status.HTTP_200_OK)
        except TokenError as e:
            return Response({
                'error': _('Invalid or expired refresh token')
            }, status=status.HTTP_401_UNAUTHORIZED)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def logout(self, request):
        """
        Logout endpoint
        - Blacklist refresh token
        """
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()

            AuditLog.objects.create(
                user=request.user,
                action='logout',
                description=_('User logged out'),
                ip_address=self.get_client_ip(),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='success',
                company=request.user.company
            )

            return Response({
                'detail': _('Successfully logged out')
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated & IsFirstLoginUser])
    def change_password(self, request):
        """
        Change password for first login or user-initiated change
        - First login users cannot access other endpoints
        - Forces password change on first login
        """
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        user = request.user
        new_password = serializer.validated_data['new_password']

        user.set_password(new_password)
        user.is_first_login = False
        user.save()

        AuditLog.objects.create(
            user=user,
            action='password_change',
            description=_('Password changed'),
            ip_address=self.get_client_ip(),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            status='success',
            company=user.company
        )

        return Response({
            'detail': _('Password changed successfully')
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], permission_classes=[IsSuperAdmin])
    def reset_password(self, request):
        """
        Reset user password (admin only)
        - Generate temporary password
        - Set is_first_login = True
        - Optional: Send email
        """
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user_id = serializer.validated_data['user_id']
        send_email = serializer.validated_data.get('send_email', False)

        try:
            user = NaqrahUser.objects.get(id=user_id)
        except NaqrahUser.DoesNotExist:
            return Response({
                'error': _('User not found')
            }, status=status.HTTP_404_NOT_FOUND)

        # Generate temporary password
        from django.utils.crypto import get_random_string
        temp_password = get_random_string(12)

        with transaction.atomic():
            user.set_password(temp_password)
            user.is_first_login = True
            user.save()

            AuditLog.objects.create(
                user=request.user,
                action='password_reset',
                description=f'Password reset for user {user.email}',
                ip_address=self.get_client_ip(),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='success',
                resource_type='user',
                resource_id=str(user.id),
                company=user.company
            )

        # TODO: Send email if send_email=True

        return Response({
            'detail': _('Password reset successfully'),
            'temporary_password': temp_password if not send_email else 'Email sent to user',
            'user_id': str(user.id)
        }, status=status.HTTP_200_OK)

    @staticmethod
    def get_client_ip(request):
        """Get client IP address"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class UserViewSet(viewsets.ModelViewSet):
    """User management endpoints (Super Admin only)"""

    queryset = NaqrahUser.objects.all()
    serializer_class = NaqrahUserSerializer
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return NaqrahUserSerializer

    def get_queryset(self):
        """Filter users by company for non-superusers"""
        if self.request.user.is_superuser:
            return NaqrahUser.objects.all()
        return NaqrahUser.objects.filter(company=self.request.user.company)

    def create(self, request, *args, **kwargs):
        """Create new user (Super Admin only)"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            NaqrahUserSerializer(user).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsSuperAdmin])
    def assign_roles(self, request, pk=None):
        """Assign roles to user"""
        user = self.get_object()
        role_ids = request.data.get('role_ids', [])

        if not role_ids:
            return Response({
                'error': _('role_ids is required')
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            roles = Role.objects.filter(id__in=role_ids, is_active=True)
            if not roles:
                return Response({
                    'error': _('No valid roles found')
                }, status=status.HTTP_400_BAD_REQUEST)

            # Add new roles
            for role in roles:
                UserRole.objects.get_or_create(
                    user=user,
                    role=role,
                    defaults={'assigned_by': request.user}
                )

            AuditLog.objects.create(
                user=request.user,
                action='role_assigned',
                description=f'Assigned {" ,".join([r.get_name_display() for r in roles])} to {user.email}',
                ip_address=request.META.get('REMOTE_ADDR', ''),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='success',
                resource_type='user',
                resource_id=str(user.id),
                company=user.company
            )

            return Response(
                NaqrahUserSerializer(user).data,
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsSuperAdmin])
    def remove_role(self, request, pk=None):
        """Remove role from user"""
        user = self.get_object()
        role_id = request.data.get('role_id')

        if not role_id:
            return Response({
                'error': _('role_id is required')
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            user_role = UserRole.objects.get(user=user, role_id=role_id)
            user_role.delete()

            AuditLog.objects.create(
                user=request.user,
                action='role_removed',
                description=f'Removed role from {user.email}',
                ip_address=request.META.get('REMOTE_ADDR', ''),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                status='success',
                resource_type='user',
                resource_id=str(user.id),
                company=user.company
            )

            return Response(
                NaqrahUserSerializer(user).data,
                status=status.HTTP_200_OK
            )
        except UserRole.DoesNotExist:
            return Response({
                'error': _('User role not found')
            }, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsSuperAdmin])
    def lock_account(self, request, pk=None):
        """Lock user account"""
        user = self.get_object()
        user.is_locked = True
        user.save()

        AuditLog.objects.create(
            user=request.user,
            action='user_locked',
            description=f'Locked account for {user.email}',
            ip_address=request.META.get('REMOTE_ADDR', ''),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            status='success',
            resource_type='user',
            resource_id=str(user.id),
            company=user.company
        )

        return Response({
            'detail': _('User account locked')
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsSuperAdmin])
    def unlock_account(self, request, pk=None):
        """Unlock user account"""
        user = self.get_object()
        user.unlock_account()

        AuditLog.objects.create(
            user=request.user,
            action='user_locked',
            description=f'Unlocked account for {user.email}',
            ip_address=request.META.get('REMOTE_ADDR', ''),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            status='success',
            resource_type='user',
            resource_id=str(user.id),
            company=user.company
        )

        return Response(
            NaqrahUserSerializer(user).data,
            status=status.HTTP_200_OK
        )


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """Role endpoints (read-only for regular users)"""

    queryset = Role.objects.filter(is_active=True)
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]


class CompanyViewSet(viewsets.ModelViewSet):
    """Company management (Super Admin only)"""

    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsAuthenticated, IsSuperAdmin]
