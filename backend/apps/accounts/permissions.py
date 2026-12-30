from rest_framework.permissions import BasePermission


class IsOperator(BasePermission):
    message = "CIVA operator access is required."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_operator)


class IsCoopAdmin(BasePermission):
    message = "Cooperative administrator access is required."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_coop_admin)


class IsMember(BasePermission):
    message = "Member access is required."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_member)


class IsVendor(BasePermission):
    message = "Vendor access is required."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_vendor)
