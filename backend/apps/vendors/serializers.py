from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from apps.accounts.models import User

from .models import Vendor


class VendorRegisterSerializer(serializers.Serializer):
    business_name = serializers.CharField(max_length=200)
    category = serializers.CharField(max_length=120)
    contact_name = serializers.CharField(max_length=160, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=80)
    lga = serializers.CharField(max_length=100, required=False, allow_blank=True)
    bank_name = serializers.CharField(max_length=120)
    bank_account_name = serializers.CharField(max_length=160)
    bank_account_number = serializers.CharField(max_length=40)
    payment_terms = serializers.ChoiceField(
        choices=Vendor.PaymentTerms.choices,
        required=False,
        default=Vendor.PaymentTerms.MONTH_END,
    )
    early_payout_discount = serializers.DecimalField(
        max_digits=5, decimal_places=2, required=False, default=0
    )
    full_name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    @transaction.atomic
    def create(self, validated_data):
        email = validated_data.pop("email")
        password = validated_data.pop("password")
        full_name = validated_data.pop("full_name")
        phone = validated_data.pop("phone", "")
        user = User.objects.create_user(
            email=email,
            password=password,
            full_name=full_name,
            phone=phone,
            role=User.Role.VENDOR,
        )
        return Vendor.objects.create(
            user=user,
            status=Vendor.Status.PENDING,
            **validated_data,
        )


class VendorSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)

    class Meta:
        model = Vendor
        fields = [
            "id",
            "business_name",
            "category",
            "contact_name",
            "phone",
            "email",
            "full_name",
            "address",
            "city",
            "state",
            "lga",
            "bank_name",
            "bank_account_name",
            "bank_account_number",
            "commission_rate",
            "payment_terms",
            "early_payout_discount",
            "status",
            "verified_at",
            "rejection_reason",
            "created_at",
        ]


class VendorDecisionSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, max_length=1000)
