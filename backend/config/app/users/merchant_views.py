from django.contrib.auth import get_user_model
from rest_framework import status, viewsets
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response

from .merchant_serializers import MerchantSerializer

User = get_user_model()


class IsPlatformAdministrator(BasePermission):
    """Only platform administrators and Django superusers manage merchant accounts."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_superuser or user.user_type == "admin")
        )


class MerchantViewSet(viewsets.ModelViewSet):
    """CRUD for merchant accounts; deletion is implemented as deactivation."""

    serializer_class = MerchantSerializer
    permission_classes = [IsAuthenticated, IsPlatformAdministrator]
    queryset = User.objects.filter(user_type="merchant").order_by("-date_joined")

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save(update_fields=["is_active"])
