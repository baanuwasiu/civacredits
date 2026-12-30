from django.urls import path

from .views import (
    CoopMemberApproveView,
    CoopMemberListView,
    CoopMemberRejectView,
    MemberRegisterView,
)

urlpatterns = [
    path("members/register/", MemberRegisterView.as_view(), name="member-register"),
    path("coop/members/", CoopMemberListView.as_view(), name="coop-member-list"),
    path("coop/members/<int:pk>/approve/", CoopMemberApproveView.as_view(), name="coop-member-approve"),
    path("coop/members/<int:pk>/reject/", CoopMemberRejectView.as_view(), name="coop-member-reject"),
]
