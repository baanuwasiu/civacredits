from django.contrib import admin

from .models import Cooperative, CooperativeAdmin


@admin.register(Cooperative)
class CooperativeModelAdmin(admin.ModelAdmin):
    list_display = ["name", "code", "status", "city", "state", "recovery_due_day", "agreement_signed_at"]
    search_fields = ["name", "code", "registration_number", "city", "state"]
    list_filter = ["status", "state"]
    readonly_fields = ["code", "verified_at", "verified_by", "created_at", "updated_at"]


@admin.register(CooperativeAdmin)
class CooperativeAdminProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "cooperative", "is_primary"]
    search_fields = ["user__email", "user__full_name", "cooperative__name"]
