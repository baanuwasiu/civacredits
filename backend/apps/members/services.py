from django.db import transaction
from django.utils import timezone

from apps.audit.services import log_action

from .models import Member


@transaction.atomic
def approve_member(member: Member, *, actor) -> Member:
    member.status = Member.Status.ACTIVE
    member.approved_at = timezone.now()
    member.approved_by = actor
    member.rejection_reason = ""
    member.save(
        update_fields=["status", "approved_at", "approved_by", "rejection_reason", "updated_at"]
    )
    log_action(
        actor=actor,
        action="member.approved",
        entity_type="member",
        entity_id=member.id,
        metadata={"cooperative": member.cooperative.code, "email": member.user.email},
    )
    return member


@transaction.atomic
def reject_member(member: Member, *, actor, reason: str) -> Member:
    member.status = Member.Status.REJECTED
    member.approved_at = None
    member.approved_by = actor
    member.rejection_reason = reason
    member.save(
        update_fields=["status", "approved_at", "approved_by", "rejection_reason", "updated_at"]
    )
    log_action(
        actor=actor,
        action="member.rejected",
        entity_type="member",
        entity_id=member.id,
        metadata={"cooperative": member.cooperative.code, "reason": reason},
    )
    return member
