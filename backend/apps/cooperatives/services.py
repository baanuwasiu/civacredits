from django.db import transaction
from django.utils import timezone

from apps.audit.services import log_action

from .models import Cooperative


@transaction.atomic
def approve_cooperative(
    cooperative: Cooperative,
    *,
    actor,
    agreement_reference="",
    signed_at=None,
    note="",
) -> Cooperative:
    if cooperative.status == Cooperative.Status.ACTIVE:
        return cooperative
    if cooperative.status == Cooperative.Status.REJECTED and not agreement_reference:
        # Re-reviews are allowed, but an explicit reference makes the decision auditable.
        pass
    cooperative.status = Cooperative.Status.ACTIVE
    cooperative.verified_at = timezone.now()
    cooperative.verified_by = actor
    cooperative.rejection_reason = ""
    if agreement_reference:
        cooperative.agreement_reference = agreement_reference
    if signed_at:
        cooperative.agreement_signed_at = signed_at
    cooperative.save(
        update_fields=[
            "status",
            "verified_at",
            "verified_by",
            "rejection_reason",
            "agreement_reference",
            "agreement_signed_at",
            "updated_at",
        ]
    )
    log_action(
        actor=actor,
        action="cooperative.approved",
        entity_type="cooperative",
        entity_id=cooperative.id,
        metadata={
            "code": cooperative.code,
            "agreement_reference": cooperative.agreement_reference,
            "note": note,
        },
    )
    return cooperative


@transaction.atomic
def reject_cooperative(cooperative: Cooperative, *, actor, reason: str) -> Cooperative:
    cooperative.status = Cooperative.Status.REJECTED
    cooperative.rejection_reason = reason
    cooperative.verified_at = None
    cooperative.verified_by = actor
    cooperative.save(
        update_fields=[
            "status",
            "rejection_reason",
            "verified_at",
            "verified_by",
            "updated_at",
        ]
    )
    log_action(
        actor=actor,
        action="cooperative.rejected",
        entity_type="cooperative",
        entity_id=cooperative.id,
        metadata={"code": cooperative.code, "reason": reason},
    )
    return cooperative
