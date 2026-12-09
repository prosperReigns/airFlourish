from rest_framework import serializers
from .models import Transaction


class TransactionSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Transaction
        fields = [
            "id",
            "user_email",
            "reference",
            "amount",
            "currency",
            "status",
            "transaction_type",
            "related_booking_id",
            "payment_provider",
            "created_at",
        ]
        read_only_fields = fields
