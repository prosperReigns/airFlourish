from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class MerchantSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=10, required=False)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "country",
            "is_active",
            "password",
            "date_joined",
        ]
        read_only_fields = ["id", "date_joined"]

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "A password is required when creating a merchant."})
        return attrs

    def validate_email(self, value):
        normalized = User.objects.normalize_email(value)
        queryset = User.objects.filter(email__iexact=normalized)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data["user_type"] = "merchant"
        validated_data["is_staff"] = False
        validated_data["is_superuser"] = False
        return User.objects.create_user(password=password, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if password:
            instance.set_password(password)
        instance.user_type = "merchant"
        instance.is_staff = False
        instance.is_superuser = False
        instance.save()
        return instance
