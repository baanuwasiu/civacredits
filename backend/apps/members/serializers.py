from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from apps.accounts.models import User
from apps.credit.services import get_current_account
from apps.cooperatives.models import Cooperative

from .models import Member


class MemberRegisterSerializer(serializers.Serializer):
    cooperative_code = serializers.CharField(max_length=20)
    full_name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)
    staff_id = serializers.CharField(max_length=40, required=False, allow_blank=True)
    department = serializers.CharField(max_length=120, required=False, allow_blank=True)
    employer = serializers.CharField(max_length=160, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    state = serializers.CharField(max_length=80, required=False, allow_blank=True)
    area = serializers.CharField(max_length=120, required=False, allow_blank=True)

    def validate_cooperative_code(self, value):
        cooperative = Cooperative.objects.filter(code__iexact=value.strip()).first()
        if not cooperative:
            raise serializers.ValidationError("No cooperative matches this code.")
        if cooperative.status != Cooperative.Status.ACTIVE:
            raise serializers.ValidationError("This cooperative is not active yet.")
        self._cooperative = cooperative
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        cooperative = getattr(self, "_cooperative", None)
        staff_id = (attrs.get("staff_id") or "").strip()
        if cooperative and staff_id and Member.objects.filter(cooperative=cooperative, staff_id__iexact=staff_id).exists():
            raise serializers.ValidationError({"staff_id": "This staff ID has already been registered at the cooperative."})
        return attrs

    def validate_password(self, value):
        validate_password(value)
        return value

    @transaction.atomic
    def create(self, validated_data):
        cooperative = self._cooperative
        validated_data.pop("cooperative_code")
        email = validated_data.pop("email")
        password = validated_data.pop("password")
        full_name = validated_data.pop("full_name")
        phone = validated_data.pop("phone", "")
        user = User.objects.create_user(
            email=email,
            password=password,
            full_name=full_name,
            phone=phone,
            role=User.Role.MEMBER,
        )
        return Member.objects.create(
            user=user,
            cooperative=cooperative,
            status=Member.Status.PENDING,
            **validated_data,
        )


class MemberAdminSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    phone = serializers.CharField(source="user.phone", read_only=True)
    credit = serializers.SerializerMethodField()

    class Meta:
        model = Member
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "staff_id",
            "department",
            "employer",
            "city",
            "state",
            "area",
            "status",
            "approved_at",
            "rejection_reason",
            "joined_at",
            "credit",
        ]

    def get_credit(self, obj):
        account = get_current_account(obj)
        if not account:
            return None
        return {
            "limit_amount": str(account.limit_amount),
            "spent_amount": str(account.spent_amount),
            "reserved_amount": str(account.reserved_amount),
            "available_amount": str(account.available_amount),
            "cycle_id": account.cycle_id,
        }


class MemberDecisionSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, max_length=1000)
