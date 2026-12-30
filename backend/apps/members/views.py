from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsCoopAdmin
from apps.cooperatives.models import CooperativeAdmin

from .models import Member
from .serializers import MemberAdminSerializer, MemberDecisionSerializer, MemberRegisterSerializer
from .services import approve_member, reject_member


class MemberRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = MemberRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        member = serializer.save()
        return Response(
            {
                "member": MemberAdminSerializer(member).data,
                "message": "Registration received. Your cooperative administrator must approve it.",
            },
            status=status.HTTP_201_CREATED,
        )


class CoopMemberListView(APIView):
    permission_classes = [IsCoopAdmin]

    def get(self, request):
        admin = CooperativeAdmin.objects.select_related("cooperative").filter(user=request.user).first()
        if not admin:
            return Response({"detail": "No cooperative linked."}, status=status.HTTP_404_NOT_FOUND)
        members = Member.objects.select_related("user", "cooperative").filter(
            cooperative=admin.cooperative
        )
        return Response(MemberAdminSerializer(members, many=True).data)


class CoopMemberApproveView(APIView):
    permission_classes = [IsCoopAdmin]

    def post(self, request, pk):
        admin = CooperativeAdmin.objects.select_related("cooperative").filter(user=request.user).first()
        if not admin:
            return Response({"detail": "No cooperative linked."}, status=status.HTTP_404_NOT_FOUND)
        member = get_object_or_404(Member, pk=pk, cooperative=admin.cooperative)
        member = approve_member(member, actor=request.user)
        return Response(MemberAdminSerializer(member).data)


class CoopMemberRejectView(APIView):
    permission_classes = [IsCoopAdmin]

    def post(self, request, pk):
        admin = CooperativeAdmin.objects.select_related("cooperative").filter(user=request.user).first()
        if not admin:
            return Response({"detail": "No cooperative linked."}, status=status.HTTP_404_NOT_FOUND)
        member = get_object_or_404(Member, pk=pk, cooperative=admin.cooperative)
        serializer = MemberDecisionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        member = reject_member(
            member,
            actor=request.user,
            reason=serializer.validated_data.get("reason", ""),
        )
        return Response(MemberAdminSerializer(member).data)
