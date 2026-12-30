from datetime import date

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.cooperatives.models import Cooperative, CooperativeAdmin
from apps.credit.services import set_member_limit
from apps.members.models import Member
from apps.vendors.models import Vendor

DEMO_PASSWORD = "CivaDemo!2026"


class Command(BaseCommand):
    help = "Create demo cooperatives, members, vendors and an operator for Phase 1."

    def _user(self, *, email, full_name, role, phone="", is_staff=False):
        user, created = User.objects.get_or_create(
            email=email.lower(),
            defaults={
                "full_name": full_name,
                "phone": phone,
                "role": role,
                "is_staff": is_staff,
            },
        )
        user.full_name = full_name
        user.phone = phone
        user.role = role
        user.is_staff = is_staff
        user.set_password(DEMO_PASSWORD)
        user.save()
        return user

    def handle(self, *args, **options):
        operator = self._user(
            email="operator@civacredits.test",
            full_name="CIVA Demo Operator",
            role=User.Role.OPERATOR,
            phone="08000000001",
            is_staff=True,
        )

        active_coop, _ = Cooperative.objects.get_or_create(
            registration_number="FCT/CSSC/2026/001",
            defaults={
                "name": "FCT Civil Service Staff Cooperative",
                "state": "FCT",
                "lga": "Abuja Municipal",
                "city": "Abuja",
                "email": "info@fctcssc.test",
                "phone": "08000000010",
                "address": "Area 11, Garki, Abuja",
                "recovery_terms": (
                    "Members' approved monthly credit is recovered through the cooperative's "
                    "payroll channel by the 25th. CIVA expects settlement when due and does not "
                    "chase individual members."
                ),
                "recovery_due_day": 25,
            },
        )
        active_coop.name = "FCT Civil Service Staff Cooperative"
        active_coop.status = Cooperative.Status.ACTIVE
        active_coop.agreement_reference = "CIVA/AGR/2026/001"
        active_coop.agreement_signed_at = date(2026, 1, 15)
        active_coop.verified_at = active_coop.verified_at or timezone.now()
        active_coop.verified_by = operator
        active_coop.save()

        admin_user = self._user(
            email="admin@civacredits.test",
            full_name="Amina Bello",
            role=User.Role.COOP_ADMIN,
            phone="08000000011",
        )
        CooperativeAdmin.objects.get_or_create(
            user=admin_user,
            defaults={"cooperative": active_coop, "is_primary": True},
        )

        members = [
            {
                "email": "member1@civacredits.test",
                "full_name": "Musa Ibrahim",
                "staff_id": "FCT/CS/1042",
                "department": "Finance",
                "employer": "FCT Civil Service",
                "phone": "08000000021",
                "city": "Abuja",
                "state": "FCT",
                "area": "Garki",
                "status": Member.Status.ACTIVE,
                "limit": 150000,
            },
            {
                "email": "member2@civacredits.test",
                "full_name": "Grace Adeyemi",
                "staff_id": "FCT/CS/0871",
                "department": "Health",
                "employer": "FCT Civil Service",
                "phone": "08000000022",
                "city": "Abuja",
                "state": "FCT",
                "area": "Wuse",
                "status": Member.Status.ACTIVE,
                "limit": 200000,
            },
            {
                "email": "member3@civacredits.test",
                "full_name": "Tunde Balogun",
                "staff_id": "FCT/CS/1220",
                "department": "Works",
                "employer": "FCT Civil Service",
                "phone": "08000000023",
                "city": "Abuja",
                "state": "FCT",
                "area": "Maitama",
                "status": Member.Status.ACTIVE,
                "limit": 100000,
            },
            {
                "email": "member4@civacredits.test",
                "full_name": "Ngozi Okafor",
                "staff_id": "FCT/CS/1301",
                "department": "Education",
                "employer": "FCT Civil Service",
                "phone": "08000000024",
                "city": "Abuja",
                "state": "FCT",
                "area": "Asokoro",
                "status": Member.Status.PENDING,
                "limit": None,
            },
        ]

        for item in members:
            user = self._user(
                email=item["email"],
                full_name=item["full_name"],
                role=User.Role.MEMBER,
                phone=item["phone"],
            )
            member, _ = Member.objects.get_or_create(
                user=user,
                defaults={"cooperative": active_coop},
            )
            member.cooperative = active_coop
            member.staff_id = item["staff_id"]
            member.department = item["department"]
            member.employer = item["employer"]
            member.city = item["city"]
            member.state = item["state"]
            member.area = item["area"]
            member.status = item["status"]
            member.rejection_reason = ""
            if item["status"] == Member.Status.ACTIVE:
                member.approved_by = admin_user
                member.approved_at = member.approved_at or timezone.now()
            member.save()
            if item["limit"] is not None:
                set_member_limit(
                    member=member,
                    limit_amount=item["limit"],
                    actor=admin_user,
                    note="Seeded Phase 1 demo limit",
                )

        pending_coop, _ = Cooperative.objects.get_or_create(
            registration_number="FMOHS/COOP/2026/004",
            defaults={
                "name": "Federal Ministry of Health Staff Cooperative",
                "state": "FCT",
                "lga": "Abuja Municipal",
                "city": "Abuja",
                "email": "info@fmohstaff.test",
                "phone": "08000000030",
                "address": "Federal Secretariat, Abuja",
                "recovery_terms": "To be confirmed after the cooperative signs the CIVA recovery schedule.",
                "recovery_due_day": 28,
            },
        )
        pending_admin = self._user(
            email="pending.admin@civacredits.test",
            full_name="Chidi Nwosu",
            role=User.Role.COOP_ADMIN,
            phone="08000000031",
        )
        CooperativeAdmin.objects.get_or_create(
            user=pending_admin,
            defaults={"cooperative": pending_coop, "is_primary": True},
        )

        active_vendor_user = self._user(
            email="vendor@civacredits.test",
            full_name="Bala Sule",
            role=User.Role.VENDOR,
            phone="08000000040",
        )
        active_vendor, _ = Vendor.objects.get_or_create(
            user=active_vendor_user,
            defaults={
                "business_name": "Abuja Home Store",
                "category": "Home and provisions",
                "city": "Abuja",
                "state": "FCT",
                "bank_name": "Demo Bank",
                "bank_account_name": "Abuja Home Store Ltd",
                "bank_account_number": "0123456789",
            },
        )
        active_vendor.business_name = "Abuja Home Store"
        active_vendor.category = "Home and provisions"
        active_vendor.contact_name = "Bala Sule"
        active_vendor.phone = "08000000040"
        active_vendor.address = "Wuse Market, Abuja"
        active_vendor.city = "Abuja"
        active_vendor.state = "FCT"
        active_vendor.bank_name = "Demo Bank"
        active_vendor.bank_account_name = "Abuja Home Store Ltd"
        active_vendor.bank_account_number = "0123456789"
        active_vendor.payment_terms = Vendor.PaymentTerms.MONTH_END
        active_vendor.status = Vendor.Status.ACTIVE
        active_vendor.verified_at = active_vendor.verified_at or timezone.now()
        active_vendor.verified_by = operator
        active_vendor.save()

        pending_vendor_user = self._user(
            email="pending.vendor@civacredits.test",
            full_name="Rita James",
            role=User.Role.VENDOR,
            phone="08000000041",
        )
        pending_vendor, _ = Vendor.objects.get_or_create(
            user=pending_vendor_user,
            defaults={
                "business_name": "Wuse Fresh Foods",
                "category": "Groceries",
                "city": "Abuja",
                "state": "FCT",
                "bank_name": "Demo Bank",
                "bank_account_name": "Wuse Fresh Foods",
                "bank_account_number": "0987654321",
            },
        )
        pending_vendor.business_name = "Wuse Fresh Foods"
        pending_vendor.category = "Groceries"
        pending_vendor.address = "Wuse II, Abuja"
        pending_vendor.status = Vendor.Status.PENDING
        pending_vendor.save()

        self.stdout.write(self.style.SUCCESS("Demo data ready."))
        self.stdout.write("")
        self.stdout.write("Demo accounts (all use password CivaDemo!2026):")
        self.stdout.write("  Operator:          operator@civacredits.test")
        self.stdout.write("  Cooperative manager: admin@civacredits.test")
        self.stdout.write("  Member (active):   member1@civacredits.test")
        self.stdout.write("  Member (pending):  member4@civacredits.test")
        self.stdout.write("  Vendor (active):   vendor@civacredits.test")
        self.stdout.write("  Vendor (pending):  pending.vendor@civacredits.test")
        self.stdout.write(f"  Cooperative code:  {active_coop.code}")
