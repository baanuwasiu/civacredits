import secrets

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


def generate_cooperative_code() -> str:
    for _ in range(20):
        code = f"CIVA-{secrets.token_hex(3).upper()}"
        if not Cooperative.objects.filter(code=code).exists():
            return code
    raise RuntimeError("Could not allocate a cooperative code.")


class Cooperative(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending verification"
        ACTIVE = "active", "Active"
        REJECTED = "rejected", "Rejected"
        SUSPENDED = "suspended", "Suspended"

    name = models.CharField(max_length=200)
    registration_number = models.CharField(max_length=80, unique=True)
    code = models.CharField(max_length=20, unique=True, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=32, blank=True)
    state = models.CharField(max_length=80)
    lga = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100)
    address = models.TextField(blank=True)

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True
    )

    recovery_terms = models.TextField(
        help_text="How the cooperative will recover member spend and settle CIVA at month-end."
    )
    recovery_due_day = models.PositiveSmallIntegerField(
        default=25,
        validators=[MinValueValidator(1)],
        help_text="Day of the month on which recovery is due.",
    )
    agreement_reference = models.CharField(max_length=120, blank=True)
    agreement_signed_at = models.DateField(null=True, blank=True)

    verified_at = models.DateTimeField(null=True, blank=True)
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="verified_cooperatives",
    )
    rejection_reason = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = generate_cooperative_code()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"


class CooperativeAdmin(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cooperative_admin_profile",
    )
    cooperative = models.ForeignKey(
        Cooperative, on_delete=models.CASCADE, related_name="admins"
    )
    is_primary = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["cooperative__name", "user__full_name"]

    def __str__(self) -> str:
        return f"{self.user.email} → {self.cooperative.code}"
