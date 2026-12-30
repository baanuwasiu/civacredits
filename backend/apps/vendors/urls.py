from django.urls import path

from .views import (
    OperatorVendorApproveView,
    OperatorVendorListView,
    OperatorVendorRejectView,
    VendorMeView,
    VendorRegisterView,
)

urlpatterns = [
    path("vendors/register/", VendorRegisterView.as_view(), name="vendor-register"),
    path("vendor/me/", VendorMeView.as_view(), name="vendor-me"),
    path("operator/vendors/", OperatorVendorListView.as_view(), name="operator-vendor-list"),
    path("operator/vendors/<int:pk>/approve/", OperatorVendorApproveView.as_view(), name="operator-vendor-approve"),
    path("operator/vendors/<int:pk>/reject/", OperatorVendorRejectView.as_view(), name="operator-vendor-reject"),
]
