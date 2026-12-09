from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Booking

User = get_user_model()


class BookingSerializer(serializers.ModelSerializer):
    merchant = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(user_type="merchant", is_active=True),
        required=False,
        allow_null=True,
    )
    merchant_email = serializers.EmailField(source="merchant.email", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "user",
            "merchant",
            "merchant_email",
            "service_type",
            "reference_code",
            "status",
            "total_price",
            "currency",
            "created_at",
        ]
        read_only_fields = ["id", "user", "reference_code", "created_at", "merchant_email"]
