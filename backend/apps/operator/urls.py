from django.urls import path

from .views import OperatorOverviewView

urlpatterns = [
    path("operator/overview/", OperatorOverviewView.as_view(), name="operator-overview"),
]
