from django.contrib import admin

from .models import Member


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ["user", "cooperative", "status", "city", "state", "staff_id"]
    search_fields = ["user__email", "user__full_name", "staff_id", "cooperative__name"]
    list_filter = ["status", "cooperative"]
    readonly_fields = ["approved_at", "approved_by", "created_at", "updated_at"]
