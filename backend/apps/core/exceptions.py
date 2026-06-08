from rest_framework.response import Response
from rest_framework import status
from django.utils.translation import gettext_lazy as _


def custom_exception_handler(exc, context):
    """
    Custom exception handler for consistent API error responses.
    Returns structured error responses.
    """
    from rest_framework.views import exception_handler

    response = exception_handler(exc, context)

    if response is not None:
        response.data = {
            'success': False,
            'error': response.data,
            'status_code': response.status_code
        }

    return response


class NaqrahAuthException(Exception):
    """Base authentication exception"""
    pass


class InvalidCredentialsException(NaqrahAuthException):
    """Invalid email or password"""
    pass


class AccountLockedException(NaqrahAuthException):
    """Account is locked"""
    pass


class FirstLoginRequiredException(NaqrahAuthException):
    """User must change password on first login"""
    pass


class InsufficientPermissionsException(NaqrahAuthException):
    """User does not have required permissions"""
    pass
