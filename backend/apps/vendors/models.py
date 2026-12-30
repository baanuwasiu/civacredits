from decimal import Decimal

from django.conf import settings
from django.db import models


class Vendor(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending verification"
        ACTIVE = "active", "Active"
        REJECTED = "rejected", "Rejected"
        SUSPENDED = "suspended", "Suspended"

    class PaymentTerms(models.TextChoices):
        MONTH_END = "month_end", "Month-end settlement"
        EARLY_PAYOUT = "early_payout", "Early payout at a discount"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="vendor_profile",
    )
    business_name = models.CharField(max_length=200)
    category = models.CharField(max_length=120)
    contact_name = models.CharField(max_length=160, blank=True)
    phone = models.CharField(max_length=32, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=80)
    lga = models.CharField(max_length=100, blank=True)

    bank_name = models.CharField(max_length=120)
    bank_account_name = models.CharField(max_length=160)
    bank_account_number = models.CharField(max_length=40)

    commission_rate = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal("3.00")
    )
    payment_terms = models.CharField(
        max_length=20, choices=PaymentTerms.choices, default=PaymentTerms.MONTH_END
    )
    early_payout_discount = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal("0.00")
    )

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="verified_vendors",
    )
    rejection_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.business_name} ({self.city})"
