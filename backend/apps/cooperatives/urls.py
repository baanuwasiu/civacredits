from django.urls import path

from .views import (
    CoopMeView,
    CooperativeRegisterView,
    OperatorCooperativeApproveView,
    OperatorCooperativeListView,
    OperatorCooperativeRejectView,
)

urlpatterns = [
    path("cooperatives/register/", CooperativeRegisterView.as_view(), name="cooperative-register"),
    path("coop/me/", CoopMeView.as_view(), name="coop-me"),
    path("operator/cooperatives/", OperatorCooperativeListView.as_view(), name="operator-cooperative-list"),
    path("operator/cooperatives/<int:pk>/approve/", OperatorCooperativeApproveView.as_view(), name="operator-cooperative-approve"),
    path("operator/cooperatives/<int:pk>/reject/", OperatorCooperativeRejectView.as_view(), name="operator-cooperative-reject"),
]
