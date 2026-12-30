from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsCoopAdmin, IsMember
from apps.cooperatives.models import CooperativeAdmin
from apps.members.models import Member

from .serializers import CreditAccountSerializer, CreditCycleSerializer, MemberLimitSerializer
from .services import (
    MIN_MONTHLY_CREDIT_LINE,
    credit_summary_for_coop,
    get_current_account,
    get_current_cycle,
    set_member_limit,
)


class CoopMemberLimitView(APIView):
    permission_classes = [IsCoopAdmin]

    def post(self, request, pk):
        admin = CooperativeAdmin.objects.select_related("cooperative").filter(user=request.user).first()
        if not admin:
            return Response({"detail": "No cooperative linked."}, status=status.HTTP_404_NOT_FOUND)
        member = get_object_or_404(Member, pk=pk, cooperative=admin.cooperative)
        serializer = MemberLimitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        account = set_member_limit(
            member=member,
            limit_amount=serializer.validated_data["monthly_limit"],
            actor=request.user,
            note=serializer.validated_data.get("note", ""),
        )
        return Response(CreditAccountSerializer(account).data)


class MemberCreditView(APIView):
    permission_classes = [IsMember]

    def get(self, request):
        member = get_object_or_404(Member, user=request.user)
        account = get_current_account(member)
        cycle = get_current_cycle(member.cooperative)
        return Response(
            {
                "member": {
                    "id": member.id,
                    "status": member.status,
                    "cooperative": member.cooperative.name,
                    "cooperative_code": member.cooperative.code,
                },
                "cycle": CreditCycleSerializer(cycle).data if cycle else None,
                "account": CreditAccountSerializer(account).data if account else None,
                "minimum_monthly_line": str(MIN_MONTHLY_CREDIT_LINE),
            }
        )


class CoopCreditSummaryView(APIView):
    permission_classes = [IsCoopAdmin]

    def get(self, request):
        admin = CooperativeAdmin.objects.select_related("cooperative").filter(user=request.user).first()
        if not admin:
            return Response({"detail": "No cooperative linked."}, status=status.HTTP_404_NOT_FOUND)
        summary = credit_summary_for_coop(admin.cooperative)
        return Response(
            {
                "cycle": CreditCycleSerializer(summary["cycle"]).data if summary["cycle"] else None,
                "total_limit": str(summary["total_limit"]),
                "total_spent": str(summary["total_spent"]),
                "total_reserved": str(summary["total_reserved"]),
                "total_available": str(summary["total_available"]),
                "accounts": summary["accounts"],
            }
        )
