from django.urls import path

from .views import CoopCreditSummaryView, CoopMemberLimitView, MemberCreditView

urlpatterns = [
    path("coop/members/<int:pk>/limit/", CoopMemberLimitView.as_view(), name="coop-member-limit"),
    path("coop/credit-summary/", CoopCreditSummaryView.as_view(), name="coop-credit-summary"),
    path("member/credit/", MemberCreditView.as_view(), name="member-credit"),
]
