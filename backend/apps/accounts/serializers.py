from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


def user_payload(user: User) -> dict:
    """Compact identity payload used by the web app after login / refresh."""
    from apps.cooperatives.models import CooperativeAdmin
    from apps.members.models import Member
    from apps.vendors.models import Vendor

    payload = {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "phone": user.phone,
        "role": user.role,
        "is_staff": user.is_staff,
    }

    if user.role == User.Role.COOP_ADMIN:
        admin = (
            CooperativeAdmin.objects.select_related("cooperative")
            .filter(user=user)
            .first()
        )
        if admin:
            coop = admin.cooperative
            payload["cooperative"] = {
                "id": coop.id,
                "name": coop.name,
                "code": coop.code,
                "status": coop.status,
                "city": coop.city,
                "state": coop.state,
            }
    elif user.role == User.Role.MEMBER:
        member = Member.objects.select_related("cooperative").filter(user=user).first()
        if member:
            payload["member"] = {
                "id": member.id,
                "status": member.status,
                "cooperative_id": member.cooperative_id,
                "cooperative_name": member.cooperative.name,
                "cooperative_code": member.cooperative.code,
            }
    elif user.role == User.Role.VENDOR:
        vendor = Vendor.objects.filter(user=user).first()
        if vendor:
            payload["vendor"] = {
                "id": vendor.id,
                "status": vendor.status,
                "business_name": vendor.business_name,
            }

    return payload


class LoginSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["full_name"] = user.full_name
        return token

    def validate(self, attrs):
        if "email" in attrs:
            attrs["email"] = attrs["email"].strip().lower()
        data = super().validate(attrs)
        data["user"] = user_payload(self.user)
        return data


class MeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "full_name", "phone", "role", "is_staff"]
