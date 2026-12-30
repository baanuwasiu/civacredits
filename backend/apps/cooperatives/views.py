from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsCoopAdmin, IsOperator

from .models import Cooperative, CooperativeAdmin
from .serializers import (
    CooperativeDetailSerializer,
    CooperativeRegisterSerializer,
    OperatorCooperativeApproveSerializer,
    OperatorCooperativeRejectSerializer,
)
from .services import approve_cooperative, reject_cooperative


class CooperativeRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CooperativeRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cooperative = serializer.save()
        return Response(
            {
                "cooperative": CooperativeDetailSerializer(cooperative).data,
                "message": "Cooperative submitted for CIVA verification.",
            },
            status=status.HTTP_201_CREATED,
        )


class CoopMeView(APIView):
    permission_classes = [IsCoopAdmin]

    def get(self, request):
        admin = (
            CooperativeAdmin.objects.select_related("cooperative")
            .filter(user=request.user)
            .first()
        )
        if not admin:
            return Response(
                {"detail": "No cooperative is linked to this account."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(CooperativeDetailSerializer(admin.cooperative).data)


class OperatorCooperativeListView(APIView):
    permission_classes = [IsOperator]

    def get(self, request):
        queryset = Cooperative.objects.prefetch_related("admins__user").all()
        status_filter = request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return Response(CooperativeDetailSerializer(queryset, many=True).data)


class OperatorCooperativeApproveView(APIView):
    permission_classes = [IsOperator]

    def post(self, request, pk):
        cooperative = get_object_or_404(Cooperative, pk=pk)
        serializer = OperatorCooperativeApproveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        cooperative = approve_cooperative(
            cooperative,
            actor=request.user,
            agreement_reference=data["agreement_reference"],
            signed_at=data["signed_at"],
            note=data.get("note", ""),
        )
        return Response(CooperativeDetailSerializer(cooperative).data)


class OperatorCooperativeRejectView(APIView):
    permission_classes = [IsOperator]

    def post(self, request, pk):
        cooperative = get_object_or_404(Cooperative, pk=pk)
        serializer = OperatorCooperativeRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cooperative = reject_cooperative(
            cooperative,
            actor=request.user,
            reason=serializer.validated_data["reason"],
        )
        return Response(CooperativeDetailSerializer(cooperative).data)
