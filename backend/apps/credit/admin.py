from django.contrib import admin

from .models import CreditAccount, CreditCycle, CreditLedgerEntry


@admin.register(CreditCycle)
class CreditCycleAdmin(admin.ModelAdmin):
    list_display = ["cooperative", "period_start", "period_end", "status"]
    list_filter = ["status", "cooperative"]
    search_fields = ["cooperative__name", "cooperative__code"]


@admin.register(CreditAccount)
class CreditAccountAdmin(admin.ModelAdmin):
    list_display = ["member", "cycle", "limit_amount", "spent_amount", "reserved_amount"]
    search_fields = ["member__user__email", "member__user__full_name"]
    list_filter = ["cycle__status"]


@admin.register(CreditLedgerEntry)
class CreditLedgerEntryAdmin(admin.ModelAdmin):
    list_display = ["created_at", "entry_type", "account", "delta_limit", "reference", "created_by"]
    list_filter = ["entry_type"]
    search_fields = ["account__member__user__email", "reference"]
    readonly_fields = [
        "account",
        "entry_type",
        "delta_limit",
        "delta_spent",
        "delta_reserved",
        "reference",
        "note",
        "metadata",
        "created_by",
        "created_at",
    ]
