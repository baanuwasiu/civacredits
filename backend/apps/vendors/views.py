from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOperator, IsVendor

from .models import Vendor
from .serializers import VendorDecisionSerializer, VendorRegisterSerializer, VendorSerializer
from .services import approve_vendor, reject_vendor


class VendorRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VendorRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vendor = serializer.save()
        return Response(
            {"vendor": VendorSerializer(vendor).data, "message": "Vendor submitted for CIVA verification."},
            status=status.HTTP_201_CREATED,
        )


class VendorMeView(APIView):
    permission_classes = [IsVendor]

    def get(self, request):
        vendor = get_object_or_404(Vendor, user=request.user)
        return Response(VendorSerializer(vendor).data)


class OperatorVendorListView(APIView):
    permission_classes = [IsOperator]

    def get(self, request):
        queryset = Vendor.objects.select_related("user").all()
        status_filter = request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return Response(VendorSerializer(queryset, many=True).data)


class OperatorVendorApproveView(APIView):
    permission_classes = [IsOperator]

    def post(self, request, pk):
        vendor = get_object_or_404(Vendor, pk=pk)
        vendor = approve_vendor(vendor, actor=request.user)
        return Response(VendorSerializer(vendor).data)


class OperatorVendorRejectView(APIView):
    permission_classes = [IsOperator]

    def post(self, request, pk):
        vendor = get_object_or_404(Vendor, pk=pk)
        serializer = VendorDecisionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vendor = reject_vendor(
            vendor, actor=request.user, reason=serializer.validated_data.get("reason", "")
        )
        return Response(VendorSerializer(vendor).data)
