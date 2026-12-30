from django.contrib import admin

from .models import Vendor


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ["business_name", "category", "city", "status", "payment_terms", "commission_rate"]
    search_fields = ["business_name", "user__email", "city", "state"]
    list_filter = ["status", "payment_terms", "state"]
    readonly_fields = ["verified_at", "verified_by", "created_at", "updated_at"]
