from rest_framework.permissions import BasePermission
from rest_framework import permissions

class IsAdminOrOwner(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.user_type == 'admin':
            return True
        return obj.user == request.user

class UserTypePermission(BasePermission):
    def __init__(self, user_types=None):
        self.user_types = user_types or ['admin']

    def has_permission(self, request, view):
        return hasattr(request.user, 'user_type') and request.user.user_type in self.user_types
