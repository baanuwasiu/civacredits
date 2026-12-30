from decimal import Decimal

from django.db.models import Count, Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOperator
from apps.audit.models import AuditLog
from apps.cooperatives.models import Cooperative
from apps.cooperatives.serializers import CooperativeDetailSerializer
from apps.credit.models import CreditAccount, CreditCycle
from apps.members.models import Member
from apps.vendors.models import Vendor
from apps.vendors.serializers import VendorSerializer


class OperatorOverviewView(APIView):
    permission_classes = [IsOperator]

    def get(self, request):
        cooperative_counts = {
            row["status"]: row["count"]
            for row in Cooperative.objects.values("status").annotate(count=Count("id"))
        }
        vendor_counts = {
            row["status"]: row["count"]
            for row in Vendor.objects.values("status").annotate(count=Count("id"))
        }
        member_counts = {
            row["status"]: row["count"]
            for row in Member.objects.values("status").annotate(count=Count("id"))
        }
        open_cycles = CreditCycle.objects.filter(status=CreditCycle.Status.OPEN)
        totals = CreditAccount.objects.filter(cycle__in=open_cycles).aggregate(
            total_limit=Sum("limit_amount"),
            total_spent=Sum("spent_amount"),
            total_reserved=Sum("reserved_amount"),
        )
        total_limit = totals["total_limit"] or Decimal("0.00")
        total_spent = totals["total_spent"] or Decimal("0.00")
        total_reserved = totals["total_reserved"] or Decimal("0.00")
        available = max(total_limit - total_spent - total_reserved, Decimal("0.00"))

        pending_coops = Cooperative.objects.filter(
            status=Cooperative.Status.PENDING
        ).prefetch_related("admins__user")
        pending_vendors = Vendor.objects.filter(
            status=Vendor.Status.PENDING
        ).select_related("user")
        recent_activity = AuditLog.objects.select_related("actor")[:12]

        return Response(
            {
                "counts": {
                    "cooperatives": {
                        "total": Cooperative.objects.count(),
                        "pending": cooperative_counts.get("pending", 0),
                        "active": cooperative_counts.get("active", 0),
                        "rejected": cooperative_counts.get("rejected", 0),
                        "suspended": cooperative_counts.get("suspended", 0),
                    },
                    "vendors": {
                        "total": Vendor.objects.count(),
                        "pending": vendor_counts.get("pending", 0),
                        "active": vendor_counts.get("active", 0),
                        "rejected": vendor_counts.get("rejected", 0),
                    },
                    "members": {
                        "total": Member.objects.count(),
                        "pending": member_counts.get("pending", 0),
                        "active": member_counts.get("active", 0),
                    },
                },
                "credit": {
                    "open_cycles": open_cycles.count(),
                    "total_limit": str(total_limit),
                    "total_spent": str(total_spent),
                    "total_reserved": str(total_reserved),
                    "total_available": str(available),
                },
                "pending_cooperatives": CooperativeDetailSerializer(pending_coops, many=True).data,
                "pending_vendors": VendorSerializer(pending_vendors, many=True).data,
                "recent_activity": [
                    {
                        "id": entry.id,
                        "action": entry.action,
                        "entity_type": entry.entity_type,
                        "entity_id": entry.entity_id,
                        "actor": entry.actor.full_name if entry.actor else "System",
                        "created_at": entry.created_at,
                        "metadata": entry.metadata,
                    }
                    for entry in recent_activity
                ],
            }
        )
