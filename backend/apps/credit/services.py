from datetime import date, timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Sum
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.audit.services import log_action
from apps.members.models import Member

from .models import CreditAccount, CreditCycle, CreditLedgerEntry

MIN_MONTHLY_CREDIT_LINE = Decimal("100000.00")


def _month_start(day: date) -> date:
    return day.replace(day=1)


def _month_end(day: date) -> date:
    start = _month_start(day)
    if start.month == 12:
        next_month = date(start.year + 1, 1, 1)
    else:
        next_month = date(start.year, start.month + 1, 1)
    return next_month - timedelta(days=1)


def get_current_cycle(cooperative, *, today: date | None = None):
    day = today or timezone.localdate()
    return CreditCycle.objects.filter(
        cooperative=cooperative,
        period_start=_month_start(day),
    ).first()


def get_or_create_current_cycle(cooperative, *, today: date | None = None):
    day = today or timezone.localdate()
    period_start = _month_start(day)
    cycle, created = CreditCycle.objects.get_or_create(
        cooperative=cooperative,
        period_start=period_start,
        defaults={
            "period_end": _month_end(day),
            "status": CreditCycle.Status.OPEN,
        },
    )
    if created:
        log_action(
            actor=None,
            action="credit_cycle.opened",
            entity_type="credit_cycle",
            entity_id=cycle.id,
            metadata={"cooperative": cooperative.code, "period": period_start.isoformat()},
        )
    return cycle


def get_current_account(member: Member):
    return (
        CreditAccount.objects.select_related("cycle", "member__user", "member__cooperative")
        .filter(cycle__cooperative=member.cooperative, cycle__period_start=_month_start(timezone.localdate()), member=member)
        .first()
    )


@transaction.atomic
def set_member_limit(*, member: Member, limit_amount, actor, note: str = ""):
    limit = Decimal(str(limit_amount)).quantize(Decimal("0.01"))
    if limit < MIN_MONTHLY_CREDIT_LINE:
        raise ValidationError(
            {"monthly_limit": f"Minimum monthly credit line is ₦{MIN_MONTHLY_CREDIT_LINE:,.0f}."}
        )
    if member.status != Member.Status.ACTIVE:
        raise ValidationError({"member": "Only an approved active member can receive a credit line."})

    cooperative = member.cooperative
    if cooperative.status != cooperative.Status.ACTIVE:
        raise ValidationError({"cooperative": "The cooperative is not active."})
    if not cooperative.agreement_reference or not cooperative.agreement_signed_at:
        raise ValidationError(
            {"cooperative": "Record the signed recovery agreement before setting any credit line."}
        )

    cycle = get_or_create_current_cycle(cooperative)
    if cycle.status != CreditCycle.Status.OPEN:
        raise ValidationError({"cycle": "This monthly credit cycle is already closed."})

    account, _ = CreditAccount.objects.get_or_create(cycle=cycle, member=member)
    account = CreditAccount.objects.select_for_update().get(pk=account.pk)

    if limit < account.spent_amount + account.reserved_amount:
        raise ValidationError(
            {
                "monthly_limit": "The new limit cannot be lower than the amount already spent or reserved."
            }
        )

    delta = limit - account.limit_amount
    if delta == 0:
        return account

    previous_limit = account.limit_amount
    account.limit_amount = limit
    account.save(update_fields=["limit_amount", "updated_at"])

    CreditLedgerEntry.objects.create(
        account=account,
        entry_type=(
            CreditLedgerEntry.EntryType.LIMIT_ADJUSTED
            if previous_limit
            else CreditLedgerEntry.EntryType.LIMIT_SET
        ),
        delta_limit=delta,
        reference=f"limit-{account.id}-{timezone.now().timestamp():.0f}",
        note=note,
        metadata={"previous_limit": str(previous_limit), "new_limit": str(limit)},
        created_by=actor,
    )
    log_action(
        actor=actor,
        action="credit_limit.set",
        entity_type="credit_account",
        entity_id=account.id,
        metadata={
            "member": member.id,
            "cooperative": cooperative.code,
            "previous_limit": str(previous_limit),
            "new_limit": str(limit),
            "note": note,
        },
    )
    return account


def credit_summary_for_coop(cooperative):
    cycle = get_current_cycle(cooperative)
    if not cycle:
        return {
            "cycle": None,
            "total_limit": Decimal("0.00"),
            "total_spent": Decimal("0.00"),
            "total_reserved": Decimal("0.00"),
            "total_available": Decimal("0.00"),
            "accounts": 0,
        }
    totals = CreditAccount.objects.filter(cycle=cycle).aggregate(
        total_limit=Sum("limit_amount"),
        total_spent=Sum("spent_amount"),
        total_reserved=Sum("reserved_amount"),
    )
    total_limit = totals["total_limit"] or Decimal("0.00")
    total_spent = totals["total_spent"] or Decimal("0.00")
    total_reserved = totals["total_reserved"] or Decimal("0.00")
    total_available = total_limit - total_spent - total_reserved
    return {
        "cycle": cycle,
        "total_limit": total_limit,
        "total_spent": total_spent,
        "total_reserved": total_reserved,
        "total_available": max(total_available, Decimal("0.00")),
        "accounts": CreditAccount.objects.filter(cycle=cycle).count(),
    }
