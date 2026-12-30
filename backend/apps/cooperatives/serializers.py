from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.accounts.models import User

from .models import Cooperative, CooperativeAdmin


class CooperativeSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Cooperative
        fields = [
            "id",
            "name",
            "registration_number",
            "code",
            "email",
            "phone",
            "state",
            "lga",
            "city",
            "address",
            "status",
            "recovery_due_day",
            "recovery_terms",
            "agreement_reference",
            "agreement_signed_at",
            "verified_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]


class CooperativeAdminMiniSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()

    class Meta:
        model = CooperativeAdmin
        fields = ["id", "user", "is_primary", "created_at"]

    def get_user(self, obj):
        return {
            "id": obj.user.id,
            "full_name": obj.user.full_name,
            "email": obj.user.email,
            "phone": obj.user.phone,
        }


class CooperativeDetailSerializer(CooperativeSummarySerializer):
    admins = CooperativeAdminMiniSerializer(many=True, read_only=True)

    class Meta(CooperativeSummarySerializer.Meta):
        fields = CooperativeSummarySerializer.Meta.fields + ["admins"]


class CooperativeAdminRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value


class CooperativeRegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    registration_number = serializers.CharField(max_length=80)
    email = serializers.EmailField(required=False, allow_blank=True)
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True)
    state = serializers.CharField(max_length=80)
    lga = serializers.CharField(max_length=100, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100)
    address = serializers.CharField(required=False, allow_blank=True)
    recovery_terms = serializers.CharField()
    recovery_due_day = serializers.IntegerField(min_value=1, max_value=28, default=25)
    admin = CooperativeAdminRegistrationSerializer()

    def validate_registration_number(self, value):
        if Cooperative.objects.filter(registration_number__iexact=value).exists():
            raise serializers.ValidationError("This registration number is already on CIVA.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        admin_data = validated_data.pop("admin")
        cooperative = Cooperative.objects.create(
            **validated_data,
            status=Cooperative.Status.PENDING,
        )
        user = User.objects.create_user(
            email=admin_data["email"],
            password=admin_data["password"],
            full_name=admin_data["full_name"],
            phone=admin_data.get("phone", ""),
            role=User.Role.COOP_ADMIN,
        )
        CooperativeAdmin.objects.create(
            user=user,
            cooperative=cooperative,
            is_primary=True,
        )
        return cooperative


class OperatorCooperativeApproveSerializer(serializers.Serializer):
    agreement_reference = serializers.CharField(max_length=120)
    signed_at = serializers.DateField()
    note = serializers.CharField(required=False, allow_blank=True, max_length=1000)


class OperatorCooperativeRejectSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=1000)
