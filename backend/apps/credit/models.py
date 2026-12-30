from decimal import Decimal

from django.conf import settings
from django.db import models

from apps.members.models import Member
from apps.cooperatives.models import Cooperative


class CreditCycle(models.Model):
    class Status(models.TextChoices):
        OPEN = "open", "Open"
        CLOSED = "closed", "Closed"

    cooperative = models.ForeignKey(
        Cooperative, on_delete=models.CASCADE, related_name="credit_cycles"
    )
    period_start = models.DateField()
    period_end = models.DateField()
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.OPEN)
    closed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-period_start"]
        constraints = [
            models.UniqueConstraint(
                fields=["cooperative", "period_start"],
                name="unique_credit_cycle_per_cooperative_month",
            )
        ]

    def __str__(self) -> str:
        return f"{self.cooperative.code} · {self.period_start:%Y-%m}"


class CreditAccount(models.Model):
    cycle = models.ForeignKey(
        CreditCycle, on_delete=models.CASCADE, related_name="accounts"
    )
    member = models.ForeignKey(
        Member, on_delete=models.CASCADE, related_name="credit_accounts"
    )
    limit_amount = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    spent_amount = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    reserved_amount = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["member__user__full_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["cycle", "member"],
                name="unique_credit_account_per_cycle_member",
            )
        ]

    @property
    def available_amount(self) -> Decimal:
        available = self.limit_amount - self.spent_amount - self.reserved_amount
        return available if available > 0 else Decimal("0.00")

    def __str__(self) -> str:
        return f"{self.member.user.email} · limit {self.limit_amount}"


class CreditLedgerEntry(models.Model):
    class EntryType(models.TextChoices):
        LIMIT_SET = "limit_set", "Limit set"
        LIMIT_ADJUSTED = "limit_adjusted", "Limit adjusted"
        ADJUSTMENT = "adjustment", "Adjustment"
        RESERVATION = "reservation", "Reservation"
        RELEASE = "release", "Release"
        SPEND = "spend", "Spend"
        SETTLEMENT = "settlement", "Settlement"
        CORRECTION = "correction", "Correction"

    account = models.ForeignKey(
        CreditAccount, on_delete=models.CASCADE, related_name="ledger_entries"
    )
    entry_type = models.CharField(max_length=24, choices=EntryType.choices, db_index=True)
    delta_limit = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    delta_spent = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    delta_reserved = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0.00"))
    reference = models.CharField(max_length=80, blank=True)
    note = models.CharField(max_length=500, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    idempotency_key = models.CharField(max_length=80, unique=True, null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="credit_ledger_entries",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.entry_type} · {self.account.member.user.email} · {self.created_at:%Y-%m-%d}"
