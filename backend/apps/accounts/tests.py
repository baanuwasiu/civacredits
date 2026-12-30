from datetime import date
from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.cooperatives.models import Cooperative, CooperativeAdmin
from apps.credit.models import CreditAccount, CreditLedgerEntry
from apps.members.models import Member
from apps.vendors.models import Vendor

PASSWORD = "CivaTest!2026"


class PhaseOneAPITests(APITestCase):
    def operator(self):
        user, _ = User.objects.get_or_create(
            email="operator@test.civa",
            defaults={
                "full_name": "Test Operator",
                "role": User.Role.OPERATOR,
                "is_staff": True,
            },
        )
        user.set_password(PASSWORD)
        user.save()
        return user

    def login(self, email, password=PASSWORD):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        return response

    def register_cooperative(self, **overrides):
        payload = {
            "name": "Test Civil Service Cooperative",
            "registration_number": "TEST/COOP/2026/001",
            "email": "coop@test.civa",
            "phone": "08000000000",
            "state": "FCT",
            "lga": "Abuja Municipal",
            "city": "Abuja",
            "address": "Test address",
            "recovery_terms": "Recovery through the cooperative's payroll channel by day 25.",
            "recovery_due_day": 25,
            "admin": {
                "full_name": "Test Admin",
                "email": "admin@test.civa",
                "phone": "08000000001",
                "password": PASSWORD,
            },
        }
        payload.update(overrides)
        response = self.client.post(
            "/api/v1/cooperatives/register/", payload, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        return Cooperative.objects.get(registration_number=payload["registration_number"])

    def approve_cooperative(self, cooperative, operator):
        self.login(operator.email)
        response = self.client.post(
            f"/api/v1/operator/cooperatives/{cooperative.id}/approve/",
            {
                "agreement_reference": "CIVA/TEST/2026/001",
                "signed_at": "2026-01-15",
                "note": "Test agreement",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        self.client.credentials()
        cooperative.refresh_from_db()
        return cooperative

    def register_member(self, cooperative, email="member@test.civa", **overrides):
        payload = {
            "cooperative_code": cooperative.code,
            "full_name": "Test Member",
            "email": email,
            "phone": "08000000002",
            "password": PASSWORD,
            "staff_id": "TEST/STAFF/01",
            "department": "Finance",
            "employer": "Test Civil Service",
            "city": "Abuja",
            "state": "FCT",
            "area": "Garki",
        }
        payload.update(overrides)
        response = self.client.post(
            "/api/v1/members/register/", payload, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        return Member.objects.get(user__email=email)

    def approve_member(self, member, admin_email="admin@test.civa"):
        self.login(admin_email)
        response = self.client.post(
            f"/api/v1/coop/members/{member.id}/approve/", {}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        self.client.credentials()
        member.refresh_from_db()
        return member

    def make_active_cooperative(self):
        operator = self.operator()
        cooperative = self.register_cooperative()
        self.approve_cooperative(cooperative, operator)
        return cooperative, operator

    def test_cooperative_registration_creates_pending_cooperative_and_admin(self):
        cooperative = self.register_cooperative()
        self.assertEqual(cooperative.status, Cooperative.Status.PENDING)
        self.assertTrue(cooperative.code.startswith("CIVA-"))
        admin = CooperativeAdmin.objects.get(cooperative=cooperative)
        self.assertEqual(admin.user.role, User.Role.COOP_ADMIN)
        self.assertEqual(admin.user.email, "admin@test.civa")
        self.assertTrue(cooperative.admins.filter(user=admin.user).exists())

    def test_cooperative_cannot_be_approved_without_agreement_reference(self):
        operator = self.operator()
        cooperative = self.register_cooperative()
        self.login(operator.email)
        response = self.client.post(
            f"/api/v1/operator/cooperatives/{cooperative.id}/approve/",
            {"signed_at": "2026-01-15"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        cooperative.refresh_from_db()
        self.assertEqual(cooperative.status, Cooperative.Status.PENDING)

    def test_operator_approval_activates_cooperative_and_records_agreement(self):
        cooperative, _ = self.make_active_cooperative()
        self.assertEqual(cooperative.status, Cooperative.Status.ACTIVE)
        self.assertEqual(cooperative.agreement_reference, "CIVA/TEST/2026/001")
        self.assertEqual(cooperative.agreement_signed_at, date(2026, 1, 15))

    def test_member_can_only_register_at_an_active_cooperative(self):
        pending_coop = self.register_cooperative()
        self.client.credentials()
        response = self.client.post(
            "/api/v1/members/register/",
            {
                "cooperative_code": pending_coop.code,
                "full_name": "Pending Member",
                "email": "pending@test.civa",
                "password": PASSWORD,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_member_registration_is_pending_until_coop_admin_approves(self):
        cooperative, _ = self.make_active_cooperative()
        member = self.register_member(cooperative)
        self.assertEqual(member.status, Member.Status.PENDING)
        self.login(member.user.email)
        credit_response = self.client.get("/api/v1/member/credit/")
        self.assertEqual(credit_response.status_code, status.HTTP_200_OK)
        self.assertIsNone(credit_response.data["account"])
        self.client.credentials()

        self.approve_member(member)
        self.assertEqual(member.status, Member.Status.ACTIVE)

    def test_minimum_monthly_limit_is_enforced(self):
        cooperative, _ = self.make_active_cooperative()
        member = self.register_member(cooperative)
        self.approve_member(member)
        self.login("admin@test.civa")
        response = self.client.post(
            f"/api/v1/coop/members/{member.id}/limit/",
            {"monthly_limit": "99999.00"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(CreditAccount.objects.filter(member=member).exists())

    def test_setting_a_limit_creates_ledger_entry_and_member_can_see_it(self):
        cooperative, _ = self.make_active_cooperative()
        member = self.register_member(cooperative)
        self.approve_member(member)
        self.login("admin@test.civa")
        response = self.client.post(
            f"/api/v1/coop/members/{member.id}/limit/",
            {"monthly_limit": "150000.00", "note": "Within verified capacity"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        account = CreditAccount.objects.get(member=member)
        self.assertEqual(account.limit_amount, Decimal("150000.00"))
        self.assertEqual(account.available_amount, Decimal("150000.00"))
        ledger = CreditLedgerEntry.objects.get(account=account)
        self.assertEqual(ledger.entry_type, CreditLedgerEntry.EntryType.LIMIT_SET)
        self.assertEqual(ledger.delta_limit, Decimal("150000.00"))
        self.client.credentials()

        self.login(member.user.email)
        credit = self.client.get("/api/v1/member/credit/")
        self.assertEqual(credit.status_code, status.HTTP_200_OK)
        self.assertEqual(credit.data["account"]["limit_amount"], "150000.00")
        self.assertEqual(credit.data["account"]["available_amount"], "150000.00")
        self.assertEqual(credit.data["minimum_monthly_line"], "100000.00")

    def test_limit_cannot_be_set_without_a_recorded_recovery_agreement(self):
        cooperative = self.register_cooperative()
        admin = CooperativeAdmin.objects.get(cooperative=cooperative).user
        cooperative.status = Cooperative.Status.ACTIVE
        cooperative.verified_by = self.operator()
        cooperative.save()
        member = self.register_member(cooperative, email="noagreement@test.civa")
        member.status = Member.Status.ACTIVE
        member.approved_by = admin
        member.save()
        self.login(admin.email)
        response = self.client.post(
            f"/api/v1/coop/members/{member.id}/limit/",
            {"monthly_limit": "150000.00"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("agreement", str(response.data).lower())

    def test_coop_admin_cannot_manage_another_coop(self):
        cooperative, _ = self.make_active_cooperative()
        member = self.register_member(cooperative)
        other_coop = self.register_cooperative(
            name="Other Cooperative",
            registration_number="TEST/COOP/2026/002",
            admin={
                "full_name": "Other Admin",
                "email": "other.admin@test.civa",
                "phone": "08000000003",
                "password": PASSWORD,
            },
        )
        self.approve_cooperative(other_coop, self.operator())
        self.login("other.admin@test.civa")
        response = self.client.post(
            f"/api/v1/coop/members/{member.id}/limit/",
            {"monthly_limit": "150000.00"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_vendor_registration_and_verification(self):
        vendor_user = User.objects.create_user(
            email="operator@test.civa",
            password=PASSWORD,
            full_name="Approver",
            role=User.Role.OPERATOR,
            is_staff=True,
        )
        self.client.credentials()
        response = self.client.post(
            "/api/v1/vendors/register/",
            {
                "business_name": "Test Store",
                "category": "Groceries",
                "contact_name": "Store Owner",
                "phone": "08000000004",
                "address": "Test market",
                "city": "Abuja",
                "state": "FCT",
                "bank_name": "Test Bank",
                "bank_account_name": "Test Store",
                "bank_account_number": "1234567890",
                "payment_terms": "early_payout",
                "early_payout_discount": "2.50",
                "full_name": "Store Owner",
                "email": "vendor@test.civa",
                "password": PASSWORD,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        vendor = Vendor.objects.get(user__email="vendor@test.civa")
        self.assertEqual(vendor.status, Vendor.Status.PENDING)

        self.login(vendor_user.email)
        response = self.client.post(
            f"/api/v1/operator/vendors/{vendor.id}/approve/", {}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        vendor.refresh_from_db()
        self.assertEqual(vendor.status, Vendor.Status.ACTIVE)
        self.assertEqual(vendor.payment_terms, Vendor.PaymentTerms.EARLY_PAYOUT)
        self.assertEqual(vendor.early_payout_discount, Decimal("2.50"))

    def test_member_cannot_access_coop_admin_endpoint(self):
        cooperative, _ = self.make_active_cooperative()
        member = self.register_member(cooperative)
        self.approve_member(member)
        self.login(member.user.email)
        response = self.client.get("/api/v1/coop/members/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
