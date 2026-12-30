from django.db import transaction
from django.utils import timezone

from apps.audit.services import log_action

from .models import Vendor


@transaction.atomic
def approve_vendor(vendor: Vendor, *, actor) -> Vendor:
    vendor.status = Vendor.Status.ACTIVE
    vendor.verified_at = timezone.now()
    vendor.verified_by = actor
    vendor.rejection_reason = ""
    vendor.save(
        update_fields=["status", "verified_at", "verified_by", "rejection_reason", "updated_at"]
    )
    log_action(
        actor=actor,
        action="vendor.approved",
        entity_type="vendor",
        entity_id=vendor.id,
        metadata={"business_name": vendor.business_name, "city": vendor.city},
    )
    return vendor


@transaction.atomic
def reject_vendor(vendor: Vendor, *, actor, reason: str) -> Vendor:
    vendor.status = Vendor.Status.REJECTED
    vendor.rejection_reason = reason
    vendor.verified_at = None
    vendor.verified_by = actor
    vendor.save(
        update_fields=["status", "rejection_reason", "verified_at", "verified_by", "updated_at"]
    )
    log_action(
        actor=actor,
        action="vendor.rejected",
        entity_type="vendor",
        entity_id=vendor.id,
        metadata={"business_name": vendor.business_name, "reason": reason},
    )
    return vendor
