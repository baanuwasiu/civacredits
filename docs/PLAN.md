# CIVACredits — System Plan

**Baseline:** the public landing page is the only approved surface. The existing Django
backend remains a prototype and is not a constraint on this design.

**Prepared:** 2026-12-31  
**Development:** local machine first  
**Production target:** cPanel with Django, MariaDB and Node

CIVA is the operating company and the client. The cooperative remains the lender of
record. CIVA is the marketplace and settlement layer. CIVA does not lend, does not hold
member funds and does not chase members.

The cooperative's own store is **not part of this project**. CIVA does not list, manage,
settle or integrate with a cooperative store. CMSMCS handles the cooperative's internal
management separately. CIVA members shop verified local vendors, with **CIVA direct** as
the fallback when a vendor cannot fulfil.

> The CIVA-direct model was the original concept: receive the member order, buy the goods
> with the revolving capital, and deliver. Local vendors were introduced later to make
> fulfilment easier and widen economic participation. CIVA direct remains a first-class
> fallback, not a cosmetic extra.

---

## 1. Fixed business rules

1. **The cooperative owns the credit.** It approves members, sets each member's monthly
   limit within its recovery capacity, and owns recovery.
2. **Minimum monthly credit line: ₦50,000 per member during development.** The landing
   hero's ₦500,000 is an illustrative limit, not the minimum.
3. **Signed recovery terms before commitment.** No cooperative activation and no member
   limit until the signed agreement record exists.
4. **Limits sit inside capacity.** The sum of member limits in a cycle may not exceed the
   cooperative's confirmed monthly recovery capacity.
5. **One monthly cycle.** Credit is valid for that cycle; unused credit expires.
6. **CIVA does not chase members.** The month-end Recovery Report is the cooperative's
   tool. CIVA expects settlement when due. Overdue settlement blocks new credit.
7. **One order = one supplier.** A multi-supplier checkout produces one order per supplier
   under a shared checkout reference.
8. **Vendors first; CIVA direct when a vendor cannot supply.** If the vendor rejects,
   cannot deliver, is out of stock or the location has no vendor, CIVA direct fulfils at
   the same member price where possible.
9. **No cooperative store.** The cooperative's own store is outside CIVA altogether.
10. **CIVA earns from external supply.** Default 3% commission on vendor goods; CIVA
    direct earns its direct contribution margin after product and delivery cost. There is
    no store commission because there is no cooperative store.
11. **CIVA direct is a procurement route.** CIVA buys the goods with revolving capital and
    arranges delivery. It is not a warehouse or a fleet.
12. **Vendors are paid at month-end, or earlier at a discount.** The discount is CIVA's
    fee for advancing the payable.
13. **Coupons are a later feature.** They are not in the current schema, APIs or phases.
    When introduced, CIVA will bear the discount.
14. **Delivery and pickup are not finalised.** A member chooses pickup or delivery at
    checkout, but the pickup workflow, delivery fee, provider and third-party delivery
    integration are deferred. No delivery logic is built in the current phases.
15. **Two sign-in areas.** Public sign-in for cooperative managers, members and vendors;
    separate CIVA staff sign-in at `/admin`.
16. **No member stored funds.** Credit is an authorisation ledger, not e-money. CIVA does
    not hold member wallets.
17. **No CMSMCS integration.** CIVA and CMSMCS stay separate products.

### Settlement rule

There is no cooperative-store carve-out. CIVA bills the cooperative for the member credit
used on vendor and CIVA-direct orders. CIVA pays the external vendor or direct supplier
and keeps the commission or direct contribution. The cooperative recovers the credit
from its members and settles CIVA when due.

---

## 2. Users and permissions

Public roles are fixed at launch. CIVA internal roles are dynamic permission groups, so
more roles can be added without a schema change.

| User | Portal | Scope |
|---|---|---|
| Public visitor | Public site | Landing, registration, sign-in |
| **Cooperative manager** | Public app | Register the cooperative, upload agreements, invite/approve members, set recovery capacity and member limits, view cycles/Recovery Reports, record settlement payments |
| **Member** | Public app | Register under a cooperative code, view balance, shop, place orders, confirm delivery, view statements |
| **Vendor** | Public app | Register a business, manage products/stock, accept or reject orders, fulfil/deliver, view payables/payouts, request early payout |
| **CIVA Administrator** | `/admin` | Everything: staff, settings, all modules, all financial actions |
| **CIVA Accountant** | `/admin` | Finance: settlements, payouts, financial ledger, reconciliation, financial reports |
| **CIVA Operations** (suggested) | `/admin` | Verification, catalogue, orders, CIVA-direct sourcing, disputes, support |
| CIVA Auditor (optional) | `/admin` | Read-only audit/report access |

Rules:

- CIVA Administrator is a Django permission group, not a hard-coded enum. Start with
  Administrator, Accountant and Operations; add an Auditor or other role later.
- CIVA staff accounts are created internally only. No public staff registration.
- Public `/login` rejects CIVA staff; `/admin/login` rejects public roles.
- A cooperative may have multiple managers, one primary.
- One primary role per user at launch. A vendor account belongs to one vendor.
- CIVA direct is operated by CIVA Operations, not by a vendor login.

---

## 3. Development and production architecture

### Development

Develop locally with the production stack as close as practical:

- Latest stable Django (currently **Django 6.1.4**) with Python 3.12+.
- **MariaDB 11.4.14-MariaDB-cll-lve** locally and in production, so migrations,
  transactions, ordering and locking behave the same.
- Node for the frontend build and the separate email service.
- SQLite is acceptable only for isolated unit tests; it is not the migration target.
- Do not use PostgreSQL-specific DDL or behaviour. The prototype's `psycopg` setup is not
  the production path.

### Production target (informational)

This is the deployment target, not a prerequisite for starting development.

- **Django** on cPanel `Setup Python App` — latest Django line.
- **MariaDB 11.4.14-MariaDB-cll-lve** — cPanel database.
- **Node.js** on cPanel for the frontend server and the email service.
- `civacredits.com` — Node frontend server:
  - `/` public landing, `/login`, `/register/*`
  - `/app/*` manager, member and vendor portals
  - `/admin/*` CIVA staff console (separate frontend build and sign-in)
- `api.civacredits.com` — Django API and restricted Django admin.
- `mail.civacredits.com` — separate Node mailer app (only server-to-server calls).
- cPanel SMTP for mail, sent through Node.
- Django cron job for scheduled cycle work (e.g. daily cycle generation/reminders).
- No Redis/Celery is required. Build the email service the same way as the NCSP
  subscription's Node mailer: Express + Nodemailer, cPanel SMTP, a shared service token,
  and Django calling it over HTTP.

### Email service

The Node mail service is separate from the frontend and is never called by browsers.

- Django calls endpoints such as `POST /mail/send/notification`, `/send/welcome`,
  `/send/password-reset` and `/send/otp` with a `SERVICE_TOKEN`.
- Node renders the templates and sends through the cPanel mailbox.
- Node returns clear SMTP errors; Django logs them. A failed email must not roll back the
  business action that triggered it.
- Configure SPF, DKIM and DMARC.
- No `email_outbox` or polling worker is required for launch. If retry/reporting becomes
  necessary, add a queue later without changing the mail-service contract.

### Authentication and security

- Public and CIVA staff sign-in are separate endpoints and separate frontend builds.
- JWT access token in memory plus an HttpOnly refresh cookie; rotation and revocation.
- CIVA staff 2FA, rate limits, audit on every privileged action.
- Object-level scoping for cooperative, member, vendor and staff roles.
- CORS restricted to the frontend origin.
- Member employment, staff-number and KYC data are sensitive under the NDPA: purpose
  limitation, access control, retention, privacy notice and a data-processing agreement
  with each cooperative.
- Bank details are masked in the UI and visible only to the vendor and authorised finance
  staff.
- Money and credit calculations are server-side; financial mutations are transactional
  and idempotent.

---

## 4. Data model

Money is `Decimal(14,2)` in NGN. Use readable codes for cooperatives, orders and payout
references. Financial history is append-only; approvals and money records are not
hard-deleted.

### 4.1 Identity and agreements

- **users** — email, phone, full name, password hash, primary_role
  (`civa_staff`, `coop_manager`, `member`, `vendor`), is_active, email_verified_at,
  last_login, timestamps.
- **civa_staff** — user (1:1), is_active, 2FA fields, Django permission groups.
- **cooperatives** — name, registration number, unique code, segment, state, LGA, city,
  address, contact email/phone, status, recovery due day, verified_by/at, timestamps.
- **cooperative_managers** — user, cooperative, is_primary, status, created_at.
- **members** — user (1:1), cooperative, staff_id, employer, department, state/city/area,
  status, approved_by/at, rejection reason.
- **vendors** — user (1:1), business name, category, contact, phone, state/LGA/city/address,
  status, commission rate, payment terms, early-payout discount, verified_by/at,
  rejection reason. No cooperative link and no store kind.
- **vendor_service_areas** — vendor, state, city, area, active.
- **vendor_bank_accounts** — vendor, bank, account name/number, is_default, verified_by/at.
- **documents** — owner, storage key, name, MIME type, size, visibility, checksum,
  uploaded_by, created_at.
- **cooperative_agreements** — cooperative, type (`master`, `recovery`), version, status,
  document, signed_at, effective_from, verified_by/at.
- **vendor_agreements** — vendor, version, status, document, signed_at, verified_by/at.

### 4.2 Credit and recovery

- **credit_cycles** — cooperative, period start/end, status (`open`, `closed`),
  recovery_capacity_amount, capacity verified_by/at, due_date, closed_at.
- **member_credit_accounts** — cycle, member, limit_amount, reserved_amount, spent_amount.
  `available = limit − reserved − spent`.
- **credit_ledger_entries** — account, type (`limit_set`, `limit_adjusted`, `reservation`,
  `release`, `spend`, `refund`, `adjustment`), deltas, order, reference, idempotency key,
  note, created_by, created_at. Append-only.
- **cooperative_settlements** — cooperative, cycle, amount_due, due_date, status,
  verified_by/at. Covers all credit spent in the cycle.
- **settlement_payments** — settlement, amount, paid_at, bank reference, proof document,
  recorded_by, verified_by, status.
- **recovery_reports** — cycle/settlement, generated_at, generated_by, file, snapshot,
  status.

Cycle rules:

- Capacity is confirmed before member limits are set.
- Sum of active limits cannot exceed the cycle's recovery capacity.
- Minimum limit is ₦50,000 during development.
- Order placement reserves; cancellation/rejection releases; confirmation converts
  reserved to spent; returns post corrections.
- A cycle cannot close with open orders. In-flight orders must finish or be reassigned.
- Closing creates the Recovery Report and the settlement obligation.
- Overdue settlement blocks new limits/orders for that cooperative.

### 4.3 Catalogue

- **categories** — name, slug, parent, active.
- **products** — optional vendor (null means a CIVA-direct item), fulfilment mode
  (`vendor`, `civa_direct`), category, name, slug, description, unit, price, cost price,
  stock quantity, status, active, timestamps.
- **product_images** — product, document, alt, sort order.

Vendor products are listed by service area. A CIVA-direct item can be listed by CIVA
Operations or sourced for a vendor-failed order. There is no cooperative-store product
owner.

### 4.4 Orders and fulfilment

- **orders** — order number, checkout reference, member, cooperative, credit cycle,
  vendor (nullable for direct), route (`vendor`, `civa_direct`), status, subtotal, total,
  credit charge, commission rate/amount, fulfilment preference (`pickup`, `delivery`),
  address snapshot, timestamps, idempotency key.
- **order_items** — order, product (nullable), name snapshot, quantity, unit price, line
  total, cost price, item status.
- **order_events** — order, event, actor, metadata, created_at.
- **fulfilments** — order, method, status, proof document, delivered_at, confirmed_at.
  Delivery partner and fee fields are intentionally deferred.
- **suppliers** — CIVA-direct suppliers: name, contact, bank details, category, status.
- **direct_purchases** — order/item, supplier, cost, delivery cost if known, status,
  paid_at, proof, recorded_by.
- **disputes** — order, opened_by, reason, status, resolution, assigned_to, timestamps.
- **return_requests** — order, items, reason, status, credit amount, timestamps.

Order rules:

- Checkout splits a multi-supplier basket into one order per supplier under one checkout
  reference. Credit is reserved once across the resulting orders.
- Vendor accepts → prepares → fulfils. Member confirmation moves reserved to spent.
- Vendor rejection releases the order; if CIVA Operations can source it, they may convert
  the order to `civa_direct` without releasing the member's credit. Price is preserved and
  the difference becomes CIVA's direct cost/contribution.
- CIVA direct may also be the initial route when no vendor can serve the member's location.
- **Pickup/delivery is a deferred process.** Members record a preference, but no pickup
  workflow, fee, provider or third-party delivery integration is implemented now. CIVA
  direct is expected to arrange delivery manually until that policy is finalised.
- CIVA direct suppliers are paid through recorded direct purchases.

### 4.5 Vendor payables, payouts and CIVA books

- **vendor_payables** — vendor, order, goods amount, commission, net payable, status,
  created_at. Created on confirmed vendor orders.
- **vendor_payouts** — vendor, batch reference, period, gross, commission, early-payout
  discount, net paid, payout type (`regular`, `early`), status, requested_at,
  scheduled_at, paid_at, bank reference, proof, approved_by.
- **vendor_payout_items** — payout, payable/order, amount.
- **ledger_accounts** — code, name, type.
- **journal_entries** — reference, date, source, memo, status.
- **journal_lines** — entry, account, debit, credit.
- **operating_periods** — accounting period for reporting.

CIVA financial ledger is separate from the member credit ledger. It records cooperative
receivables, vendor payables, supplier purchases, commission income, direct contribution,
cash and bank movements.

Payout rules:

- Regular vendor payout on the agreed cycle.
- Early payout on vendor request at the agreed discount; finance approval required.
- Same user cannot both request and approve a payout.
- Bank transfers for launch; record reference and proof. PSP automation is later.
- CIVA direct supplier payments are recorded in `direct_purchases`.

### 4.6 Platform tables

- **audit_logs** — actor, action, entity type/id, metadata, IP, created_at.
- **platform_settings** — key, JSON value, updated_by, updated_at.
- **idempotency_keys** — scope, key, response hash, created_at, expires_at.

Coupons are intentionally absent. Delivery partner/fee tables are intentionally absent.
Add them in a later phase when their business rules are settled.

### 4.7 Connection map

```text
User 1──1 CooperativeManager N──1 Cooperative
User 1──1 Member N──1 Cooperative
User 1──1 Vendor
User 1──1 CivaStaff (internal, permission groups)

Cooperative 1──N CooperativeAgreement
Cooperative 1──N CreditCycle 1──N MemberCreditAccount 1──N CreditLedgerEntry
CreditCycle 1──1 CooperativeSettlement 1──N SettlementPayment
CreditCycle 1──0..1 RecoveryReport

Member 1──N Order N──1 CreditCycle
Order 1──N OrderItem N──0..1 Product N──0..1 Vendor
Order 1──0..1 Fulfilment
Order 1──0..1 Dispute
Order 1──0..1 DirectPurchase N──0..1 Supplier

Vendor 1──N VendorPayable N──1 Order
Vendor 1──N VendorPayout 1──N VendorPayoutItem N──1 VendorPayable
Order/Settlement/Payout 1──N JournalLine N──1 LedgerAccount
```

---

## 5. APIs

Base `/api/v1`. JSON, JWT bearer, multipart for files. Error shape:
`{ "detail": "...", "fields": { ... } }`. Page/page_size pagination. Financial mutations
accept `Idempotency-Key`.

### Public and auth

- `POST /auth/login` — cooperative manager, member or vendor.
- `POST /ops/auth/login` — CIVA staff only.
- `POST /auth/refresh`, `POST /auth/logout`
- `POST /auth/password/forgot`, `POST /auth/password/reset`
- `GET /auth/me`
- `GET /public/cooperatives/validate-code?code=`
- `POST /public/cooperatives/register`
- `POST /public/members/register`
- `POST /public/vendors/register`

### Cooperative manager

- `GET/PATCH /manager/cooperative`
- `GET/POST /manager/agreements`
- `GET/POST /manager/members`
- `POST /manager/members/{id}/approve`, `/reject`, `/suspend`
- `GET /manager/cycles`, `GET /manager/cycles/current`
- `POST /manager/cycles/{id}/capacity`
- `PUT /manager/cycles/{id}/members/{member_id}/limit`
- `GET /manager/cycles/{id}/recovery-report`
- `GET /manager/settlements`, `POST /manager/settlements/{id}/payments`

### Member

- `GET /member/me`
- `GET /member/credit`
- `GET/POST /member/addresses`
- `GET /catalog/products` — filtered by location
- `POST /orders` — checkout; returns one or more supplier orders
- `GET /member/orders`, `GET /orders/{id}`
- `POST /member/orders/{id}/confirm`
- `POST /member/orders/{id}/cancel`
- `POST /member/orders/{id}/dispute`

### Vendor

- `GET/PATCH /vendor/me`
- `GET/POST/PATCH /vendor/products`
- `POST /vendor/products/{id}/images`
- `GET /vendor/orders`
- `POST /vendor/orders/{id}/accept`, `/reject`, `/fulfil`
- `GET /vendor/payables`, `GET /vendor/payouts`
- `POST /vendor/payouts/early-request`

### CIVA staff API (`/ops`)

- `GET /ops/overview`
- `GET /ops/cooperatives`, `GET /ops/cooperatives/{id}`
- `POST /ops/cooperatives/{id}/approve`, `/reject`, `/suspend`
- `POST /ops/agreements/{id}/verify`
- `GET/POST /ops/vendors`; `POST /ops/vendors/{id}/approve`, `/reject`, `/suspend`
- `GET /ops/cycles`, `POST /ops/cycles/{id}/close`
- `GET /ops/orders`, `GET /ops/orders/{id}`
- `POST /ops/orders/{id}/source-direct`
- `GET /ops/settlements`, `POST /ops/settlement-payments/{id}/verify`
- `GET /ops/payouts`, `POST /ops/payouts/{id}/approve`, `/mark-paid`
- `GET /ops/finance/ledger`
- `GET /ops/audit`, `GET/PATCH /ops/settings`
- `GET/POST /ops/users` for internal staff accounts and role groups

Permissions are checked by role group and object scope. The OpenAPI schema is the source
for the generated frontend client.

### Node mail service

Separate app, server-to-server only:

- `GET /mail/health`, `GET /mail/health/smtp`
- `POST /mail/send/otp`
- `POST /mail/send/password-reset`
- `POST /mail/send/welcome`
- `POST /mail/send/notification`

All except health require `X-Service-Token`. The browser never calls these endpoints.

---

## 6. Core flows

### Cooperative onboarding

1. Manager registers on the public site.
2. CIVA Operations reviews registration, documents and recovery agreement.
3. CIVA records the signed agreement reference and activates the cooperative.
4. Manager confirms recovery capacity and member limits.
5. CIVA sends an activation email.

### Member onboarding

1. Member registers with cooperative code.
2. Manager approves or rejects.
3. Approved member appears in the cycle; manager sets the monthly limit.
4. Member sees the balance; no spending until the cycle is active.

### Order and credit

1. Member shops vendor products by location; if no vendor can serve, CIVA direct is
   available.
2. Checkout validates service area, stock and limit.
3. Server reserves credit and creates one order per supplier under one checkout reference.
4. Vendor accepts, prepares and fulfils — or rejects.
5. If a vendor rejects or cannot supply, CIVA Operations can convert to CIVA direct and
   preserve the member's price/credit.
6. Member confirms; reserved credit becomes spent.

### CIVA direct

1. A vendor order fails or no vendor can supply the member's order.
2. CIVA Operations confirms the member's price/credit, records a supplier and a direct
   purchase.
3. CIVA buys the goods with revolving capital and arranges delivery. The final delivery
   process is still to be decided.
4. Member confirms; credit moves to spent; direct cost and contribution are recorded.

### Month-end

1. Open orders must be terminal before the cycle closes.
2. CIVA generates the Recovery Report.
3. Manager recovers from members and records/upload proof of settlement.
4. CIVA Accountant verifies the settlement.
5. Vendor payables are settled or advanced; CIVA books the entries.
6. The cycle closes.

### Vendor onboarding

1. Vendor registers.
2. CIVA Operations reviews the business, bank details and agreement.
3. Vendor is activated and can list products.
4. Commission and payment terms are set; early-payout discount is agreed.
5. Bank detail changes go through a controlled review.

---

## 7. Phases

### Phase 0 — Local foundation

- Local Django 6.1 + MariaDB 11.4 + Node environment that mirrors production.
- Project skeleton, auth, public/staff login split, permission groups, audit base.
- `core/mail.py` equivalent that calls the Node mailer with a service token.
- Node mailer service contract and local test email.
- `/admin` CIVA console shell.
- Keep the landing as-is; do not build business features on the prototype schema.

**Exit:** login, roles, mailer test and base health work locally; the path to MariaDB/
cPanel is documented and not SQLite-specific.

### Phase 1 — Trust and credit

- Cooperative registration, verifier queue, agreement capture and activation.
- Recovery capacity, monthly cycles, member onboarding/approval, limits (₦50,000 minimum),
  credit ledger, Recovery Report, settlement obligation.
- Vendor registration, verifier queue, service areas, bank and agreements.
- Email notifications for onboarding.

**Exit:** one cooperative can register, be verified, sign, set capacity and limits; one
member can be approved and see a limit; every action is audited.

### Phase 2 — Catalogue and checkout

- Vendor products/images/stock; CIVA-direct product/route support.
- Member location filtering, checkout, one-order-per-supplier split.
- Credit reservation/release; order events; member/vendor order lists.
- No coupons. No delivery fee/provider.

**Exit:** a member can order with credit; orders split correctly; no over-reservation.

### Phase 3 — Fulfilment and CIVA direct

- Vendor accept/reject/prepare/fulfil.
- Member confirmation; cancellation, returns and disputes.
- CIVA Operations direct sourcing, supplier records and direct purchase records.
- Member pickup/delivery preference captured; actual pickup workflow and delivery
  provider remain deferred.

**Exit:** full order lifecycle from checkout to confirmed delivery, including a
vendor-failed order converted to CIVA direct.

### Phase 4 — Settlement, payouts and CIVA books

- Cycle close, Recovery Report, cooperative settlement recording/verification.
- Vendor payables, payout batches, early-payout discount, bank transfer proof.
- Double-entry CIVA financial ledger and reports.

**Exit:** one complete month-end cycle with accurate recovery, vendor payout and books.

### Phase 5 — Operator controls and reporting

- CIVA dashboard, exceptions, reconciliation, exports, permission groups, 2FA, settings.
- Optional auditor role and capital/funding partner reporting.

### Phase 6 — Mobile

- Member and vendor mobile apps on the same API and design tokens.

### Later backlog (not in phases 0–6)

- Coupons; CIVA-funded.
- Delivery fee/provider/pickup workflow and third-party delivery integration.
- Capital/funding partner reporting if needed.

---

## 8. Remaining confirmations and next step

1. **CIVA staff roles:** proposed Administrator, Accountant and Operations, built as
   Django permission groups; Auditor optional. Confirm names and permission boundaries.
2. **One order per supplier** is the proposed rule. Confirm.
3. **One primary role per user** at launch. Confirm.
4. **CIVA direct:** fallback for failed vendor orders, and initial route when no vendor can
   supply. It is not a separate store. Confirm.
5. **Vendor commission/payout terms:** 3% default and early-payout discount to be agreed
   per vendor. Confirm before Phase 4.
6. **Development minimum:** ₦50,000. Confirm before Phase 1.

Next step is Phase 0 locally. Hosting remains informational: build with Django 6.1 and
MariaDB 11.4 locally, keep the cPanel target in view, and migrate after the local flows
are solid.
