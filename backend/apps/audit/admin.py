from django.contrib import admin

from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ["created_at", "actor", "action", "entity_type", "entity_id"]
    search_fields = ["action", "entity_type", "entity_id", "actor__email"]
    list_filter = ["action", "entity_type"]
    readonly_fields = ["actor", "action", "entity_type", "entity_id", "metadata", "created_at"]
