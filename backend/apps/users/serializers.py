from rest_framework import serializers
from django.contrib.auth import authenticate
from django.utils.translation import gettext_lazy as _
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
import re

from .models import NaqrahUser, Company, Role, UserRole, AuditLog


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ('id', 'name', 'slug', 'email', 'phone', 'is_active')
        read_only_fields = ('id',)


class RoleSerializer(serializers.ModelSerializer):
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = Role
        fields = ('id', 'name', 'description', 'is_active', 'permissions')

    def get_permissions(self, obj):
        perms = obj.permissions.values_list('module', 'action')
        return [{'module': p[0], 'action': p[1]} for p in perms]


class UserRoleSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source='role.get_name_display', read_only=True)
    assigned_by_email = serializers.CharField(
        source='assigned_by.email',
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = UserRole
        fields = ('id', 'role', 'role_name', 'assigned_by_email', 'assigned_at', 'is_active')
        read_only_fields = ('id', 'assigned_at')


class NaqrahUserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    company_name = serializers.CharField(source='company.name', read_only=True)
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = NaqrahUser
        fields = (
            'id', 'email', 'first_name', 'last_name', 'phone', 'company',
            'company_name', 'is_active', 'is_first_login', 'roles', 'permissions',
            'last_login', 'created_at'
        )
        read_only_fields = (
            'id', 'is_first_login', 'last_login', 'created_at', 'company_name'
        )

    def get_roles(self, obj):
        user_roles = obj.roles.filter(is_active=True)
        return [{'id': ur.role.id, 'name': ur.role.name, 'display_name': ur.role.get_name_display()}
                for ur in user_roles]

    def get_permissions(self, obj):
        """Get all permissions for user's active roles"""
        perms = obj.roles\
            .filter(is_active=True)\
            .values_list('role__permissions__module', 'role__permissions__action')\
            .distinct()
        return [{'module': p[0], 'action': p[1]} for p in perms if p[0]]


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for Super Admin to create users"""
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        help_text=_('Leave empty to generate temporary password')
    )
    roles = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Role.objects.filter(is_active=True),
        help_text=_('Assign one or multiple roles')
    )
    send_credentials = serializers.BooleanField(
        default=False,
        help_text=_('Send login credentials via email')
    )

    class Meta:
        model = NaqrahUser
        fields = (
            'email', 'first_name', 'last_name', 'phone', 'company',
            'password', 'roles', 'send_credentials', 'is_active'
        )

    def validate_email(self, value):
        if NaqrahUser.objects.filter(email=value).exists():
            raise serializers.ValidationError(_('Email already exists'))
        return value

    def validate_password(self, value):
        if value and len(value) < 8:
            raise serializers.ValidationError(
                _('Password must be at least 8 characters')
            )
        return value

    def validate(self, data):
        if not data.get('company') and not self.context['request'].user.is_superuser:
            raise serializers.ValidationError(
                {'company': _('Company is required for non-superuser creation')}
            )
        return data

    def create(self, validated_data):
        roles = validated_data.pop('roles', [])
        send_credentials = validated_data.pop('send_credentials', False)

        # Generate temporary password if not provided
        if not validated_data.get('password'):
            from django.utils.crypto import get_random_string
            validated_data['password'] = get_random_string(12)

        user = NaqrahUser(
            is_first_login=True,
            is_active=validated_data.get('is_active', True),
            **validated_data
        )
        user.set_password(validated_data['password'])
        user.save()

        # Assign roles
        for role in roles:
            UserRole.objects.create(
                user=user,
                role=role,
                assigned_by=self.context['request'].user
            )

        # Log audit
        AuditLog.objects.create(
            user=self.context['request'].user,
            action='user_created',
            description=f'Created user {user.email}',
            ip_address=self.context['request'].META.get('REMOTE_ADDR', ''),
            user_agent=self.context['request'].META.get('HTTP_USER_AGENT', ''),
            resource_type='user',
            resource_id=str(user.id),
            company=user.company
        )

        # TODO: Send email with credentials if send_credentials=True
        return user


class LoginSerializer(serializers.Serializer):
    """Login serializer - email & password"""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            raise serializers.ValidationError(
                _('Email and password are required')
            )

        return data


class ChangePasswordSerializer(serializers.Serializer):
    """Change password during first login or user request"""
    old_password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8
    )
    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )
    confirm_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    def validate_new_password(self, value):
        """Validate password strength"""
        if len(value) < 8:
            raise serializers.ValidationError(
                _('Password must be at least 8 characters')
            )
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError(
                _('Password must contain at least one uppercase letter')
            )
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError(
                _('Password must contain at least one lowercase letter')
            )
        if not re.search(r'[0-9]', value):
            raise serializers.ValidationError(
                _('Password must contain at least one number')
            )
        return value

    def validate(self, data):
        user = self.context['request'].user

        # If not first login, require old password
        if not user.is_first_login and not data.get('old_password'):
            raise serializers.ValidationError(
                {'old_password': _('Current password is required')}
            )

        # If old_password provided, verify it
        if data.get('old_password'):
            if not user.check_password(data['old_password']):
                raise serializers.ValidationError(
                    {'old_password': _('Current password is incorrect')}
                )

        # Check new_password != confirm_password
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError(
                {'confirm_password': _('Passwords do not match')}
            )

        # Check new password is different from old
        if data.get('old_password') and data['old_password'] == data['new_password']:
            raise serializers.ValidationError(
                {'new_password': _('New password must be different from current password')}
            )

        return data


class ResetPasswordSerializer(serializers.Serializer):
    """Admin reset password for users"""
    user_id = serializers.UUIDField()
    send_email = serializers.BooleanField(default=False)

    def validate_user_id(self, value):
        try:
            NaqrahUser.objects.get(id=value)
        except NaqrahUser.DoesNotExist:
            raise serializers.ValidationError(_('User not found'))
        return value


class RefreshTokenSerializer(serializers.Serializer):
    """Refresh access token"""
    refresh = serializers.CharField()

    def validate_refresh(self, value):
        try:
            RefreshToken(value)
        except TokenError:
            raise serializers.ValidationError(_('Invalid or expired refresh token'))
        return value
