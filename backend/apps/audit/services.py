from .models import AuditLog


def log_action(*, actor, action: str, entity_type: str, entity_id="", metadata=None) -> AuditLog:
    return AuditLog.objects.create(
        actor=actor if getattr(actor, "is_authenticated", False) else None,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id or ""),
        metadata=metadata or {},
    )
