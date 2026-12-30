from rest_framework import serializers

from .models import CreditAccount, CreditCycle


class CreditCycleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CreditCycle
        fields = ["id", "period_start", "period_end", "status", "closed_at"]


class CreditAccountSerializer(serializers.ModelSerializer):
    available_amount = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    member_name = serializers.CharField(source="member.user.full_name", read_only=True)
    member_email = serializers.EmailField(source="member.user.email", read_only=True)

    class Meta:
        model = CreditAccount
        fields = [
            "id",
            "cycle",
            "member",
            "member_name",
            "member_email",
            "limit_amount",
            "spent_amount",
            "reserved_amount",
            "available_amount",
            "updated_at",
        ]


class MemberLimitSerializer(serializers.Serializer):
    monthly_limit = serializers.DecimalField(max_digits=14, decimal_places=2)
    note = serializers.CharField(required=False, allow_blank=True, max_length=500)
