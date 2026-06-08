from rest_framework.permissions import BasePermission

class IsHROrManager(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.has_role('manager') or request.user.has_role('hr')

class IsFinanceOrManager(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.has_role('manager') or request.user.has_role('finance')

class IsInventoryOrManager(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.has_role('manager') or request.user.has_role('inventory')
