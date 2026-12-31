# CIVACredits — System Plan

**Baseline:** the public landing page is the only approved surface. The existing Django
backend is treated as a prototype: its tables and APIs are not a constraint on this
design. Reuse only what fits.

**Prepared:** 2026-12-31  
**Hosting:** cPanel with Django and Node available  
**Product:** cooperative-powered commerce, with monthly credit, local vendors, CIVA
direct fulfilment and cooperative settlement.

CIVA is the operations company and the client. The cooperative remains the lender of
record. CIVA is the marketplace and settlement layer. CIVA does not lend, does not hold
member funds and does not chase members.

---

## 1. Fixed business rules

1. **The cooperative owns the credit.** It approves members, sets monthly limits within
   its recovery capacity and owns recovery.
2. **Minimum monthly credit line:** ₦100,000 per member. The landing page uses a
   ₦500,000 illustrative balance; that is an example, not the minimum.
3. **Signed recovery terms before commitment.** No cooperative activation and no member
   limit until the signed agreement record exists.
4. **The limit is a capacity check.** The sum of member limits in a cycle must not exceed
   the cooperative's confirmed recovery capacity.
5. **One monthly cycle.** Credit is valid for that cycle only. Unused credit expires.
6. **CIVA does not chase members.** The Recovery Report is the cooperative's recovery
   tool. CIVA expects settlement when due. Overdue cooperative settlement blocks new
   credit; it does not trigger member chasing.
7. **One order = one supplier.** A multi-vendor checkout produces one order per supplier
   (plus a shared checkout reference).
8. **Store first, then local vendors, then CIVA direct.** The cooperative store is vendor
   zero. External vendors are the next supply route; CIVA direct is the backstop.
9. **CIVA earns from external supply, not the store.** 3% vendor commission on goods and
   direct-fulfilment contribution. The cooperative store carries 0% commission.
10. **Coupons are CIVA-funded.** The vendor is paid on pre-coupon goods; the member's
    credit is reduced by the coupon; CIVA books the discount as a marketing cost.
11. **Vendors are paid on the agreed cycle or through early payout at a discount.**
    The discount is CIVA's fee for early settlement of the payable.
12. **CIVA direct is a procurement route, not a fleet.** CIVA sources and arranges
    delivery through third parties.
13. **Two login areas.** Public sign-in for cooperative managers, members and vendors.
    CIVA staff have a separate admin sign-in at `/admin`.
14. **No member stored funds.** The credit balance is an authorisation ledger, not
    e-money. CIVA may hold cooperative settlement funds in transit and working capital,
    but it does not hold member wallets.

### Proposed money rule (needs owner confirmation)

- Cooperative store purchases: credit is recorded and reported, but CIVA does not bill
  the cooperative. The store's sale belongs to the cooperative, so the member's recovery
  for that sale is internal to the cooperative.
- External vendor and CIVA-direct purchases: CIVA bills the cooperative for the member
  credit used, net of CIVA-funded coupons, plus any member-facing delivery charge.
- CIVA pays the external vendor/direct supplier and keeps the commission/direct
  contribution.
- Coupon and delivery accounting follows the rules above.

This keeps CIVA out of the cooperative's store proceeds and makes the monthly settlement
line exactly the CIVA-supplied portion of member credit.

---

## 2. Users and permissions

One **primary role** per user at launch. If the same person runs the store and the
cooperative, create a separate vendor account for the store.

| User | Portal | Scope and permissions |
|---|---|---|
| Public visitor | Public site | Landing, registration, sign-in |
| **Cooperative manager** | Public app | Register the cooperative, upload/accept agreements, invite or approve members, set recovery capacity and monthly limits, view cycles/Recovery Reports, record settlement payments |
| **Member** | Public app | Register under a cooperative code, view balance, shop, place orders, use eligible coupons, confirm delivery, view order history and statements |
| **Vendor** | Public app | Register a store, manage products/stock, accept or reject orders, fulfil/deliver, view payables/payouts, request early payout |
| Cooperative store operator | Public app (vendor role, `kind=cooperative_store`) | Manage the cooperative store catalogue and fulfil store orders |
| **CIVA Ops** | `/admin` | Verify cooperatives/vendors, manage orders, disputes, direct sourcing, catalogue/coupons, support |
| **CIVA Finance** | `/admin` | Verify settlements, approve/mark vendor payouts, review financial ledger and reports |
| **CIVA Admin** | `/admin` | Everything, internal staff accounts, platform settings, audit |

Rules:

- CIVA staff accounts are created internally only; there is no public staff registration.
- A cooperative may have more than one manager; one is primary.
- A user can be manager for one cooperative at launch. Vendor users belong to one vendor;
  a cooperative store has its own vendor user.
- Public `/login` rejects CIVA staff. `/admin/login` rejects public roles.
- API permissions are scoped by cooperative, vendor, member and staff role. CIVA Finance
  and CIVA Ops cannot silently promote themselves to full admin.

---

## 3. Production architecture on cPanel

### Domains and routes

- **`civacredits.com`** — Node frontend server:
  - `/` public landing
  - `/login`, `/register/*` public onboarding
  - `/app/*` cooperative manager, member and vendor portals
  - `/admin/*` CIVA internal console (separate frontend build, separate sign-in)
- **`api.civacredits.com`** — Django API:
  - `/api/v1/*`
  - `/health/`
  - `/django-admin/` for emergency/technical Django admin (restricted)
- No CIVA admin link on the public landing or public sign-in.

### Node responsibilities

Node is used for the frontend and email services, not for business logic.

1. **Web server** — serves the public/portals build at `/` and the CIVA admin build at
   `/admin`; handles SPA fallback and security headers.
2. **Mail worker** — a Node process/cron job using Nodemailer. It leases queued email
   jobs from Django through an internal HTTP API, renders the Node-owned email templates,
   sends through SMTP, and reports success/failure back. It has no public web route.

### Django responsibilities

All business logic, permissions, calculations, credit ledger, orders, settlements,
financial ledger and audit are in Django. Django does not send email directly; it writes
`email_outbox` rows inside the same transaction as the business action.

### Database

- Prefer **PostgreSQL 14+** if the cPanel plan provides it.
- If the cPanel host only has the older PostgreSQL (the same host that runs CMSMCS on
  PostgreSQL 10.23), use **MySQL 8 / MariaDB 10.6+** instead. Do not run Django 5.2
  against PostgreSQL 10.23.
- InnoDB/transactional tables, UTF-8, decimal money fields, `select_for_update` for
  credit reservations, order confirmations, cycle close and payouts.

### Jobs

There is no Redis/Celery requirement.

- **Email worker cron:** every minute, Node leases and sends queued mail.
- **Django cron:** daily/period jobs (cycle rollover, due notifications, reporting).
- Month-end cycle close is an explicit operator action, not a silent background change.

### File storage

- **Private:** agreements, KYC, settlement proof, payout proof, delivery proof.
  Store outside the public webroot; serve only through authorised Django views.
- **Public:** product images. Serve from a media directory or, preferably for scale, an
  S3-compatible bucket/CDN.
- Do not put private files under a public `/media/` URL.

### Authentication

- Public accounts: manager, member, vendor. CIVA staff: separate admin sign-in.
- JWT access token in memory + refresh token in an HttpOnly same-site cookie. Short
  access lifetime, rotation, revocation on logout/role change.
- CIVA staff 2FA, login notifications and a separate rate limit.
- Public registration and login endpoints are rate-limited.
- CORS is limited to the frontend origin; no wildcard.

### Email

- Node worker uses Nodemailer and an SMTP provider (cPanel mailbox or a transactional
  provider). Configure SPF, DKIM and DMARC for `civacredits.com`.
- Email types: registration received, manager approval decisions, agreements, password
  reset, order updates, delivery/confirmation, recovery report available, settlement
  due, vendor payout advice.
- Recovery reminders go to the cooperative manager, not individual members. CIVA does
  not send member chasing mail.

### Security and data protection

- Least-privilege roles, object-level scoping, rate limits, account lockout and audit
  logs for every approval, limit, settlement, payout and role change.
- CIVA staff use 2FA; staff account creation is internal only.
- Member employment, staff-number and KYC data are sensitive. Treat them under the
  Nigeria Data Protection Act (NDPA): purpose limitation, access controls, retention
  rules, a privacy notice and a data-processing agreement with cooperatives.
- Bank details are masked in the UI and visible only to the vendor and authorised
  CIVA Finance/Ops staff.
- Financial mutations run in transactions, use idempotency keys and never rely on a
  client-calculated amount. Credit and money calculations are server-side.
- Back up the database, private documents and media; test a restore before launch.

---

## 4. Data model

Money is `Decimal(14,2)` in NGN. Public records use readable codes (cooperative code,
order number, payout reference). Financial history is append-only; approvals and
financial records are not hard-deleted.

### 4.1 Identity and agreements

- **users** — email, phone, full name, password hash, primary_role
  (`civa_staff`, `coop_manager`, `member`, `vendor`), is_active, email_verified_at,
  last_login, timestamps.
- **civa_staff** — user (1:1), access_level (`admin`, `ops`, `finance`), is_active,
  two-factor fields.
- **cooperatives** — name, registration number, unique code, segment, state, LGA, city,
  address, contact email/phone, status (`pending`, `active`, `rejected`, `suspended`),
  recovery due day, verified_by/at, rejection reason, timestamps.
- **cooperative_managers** — user, cooperative, is_primary, status, created_at.
- **members** — user (1:1), cooperative, staff_id, employer, department, state/city/area,
  status (`pending`, `active`, `rejected`, `suspended`), approved_by/at, rejection reason.
- **vendors** — user (1:1), cooperative (nullable; required for a cooperative store),
  kind (`cooperative_store`, `local_vendor`), business name, category, contact, phone,
  state/LGA/city/address, status, commission rate, payment terms, early-payout discount,
  verified_by/at, rejection reason.
- **vendor_service_areas** — vendor, state, city, area, delivery fee, active.
- **vendor_bank_accounts** — vendor, bank, account name/number, is_default, verified_by/at.
  Bank details are visible only to the vendor and authorised CIVA finance/ops.
- **documents** — owner, storage key, original name, MIME type, size, visibility
  (`private`/`public`), checksum, uploaded_by, created_at.
- **cooperative_agreements** — cooperative, type (`master`, `recovery`), version, status,
  document, signed_at, effective_from, verified_by/at.
- **vendor_agreements** — vendor, version, status, document, signed_at, verified_by/at.

### 4.2 Credit and recovery

- **credit_cycles** — cooperative, period start/end (calendar month), status
  (`open`, `closed`), recovery_capacity_amount, capacity verified_by/at, due_date,
  closed_at, timestamps. Unique: cooperative + period_start.
- **member_credit_accounts** — cycle, member, limit_amount, reserved_amount, spent_amount,
  timestamps. `available = limit − reserved − spent`. Unique: cycle + member.
- **credit_ledger_entries** — account, type (`limit_set`, `limit_adjusted`, `reservation`,
  `release`, `spend`, `refund`, `adjustment`), delta_limit, delta_reserved, delta_spent,
  order (nullable), reference, idempotency key, note, created_by, created_at.
  Append-only.
- **cooperative_settlements** — cooperative, cycle, amount_due, due_date, status
  (`pending`, `partial`, `paid`, `overdue`, `disputed`), verified_by/at. One per cycle.
- **settlement_payments** — settlement, amount, paid_at, bank reference, proof document,
  recorded_by, verified_by, status.
- **recovery_reports** — cycle/settlement, generated_at, generated_by, file document,
  snapshot JSON, status.

Cycle rules:

- A cooperative manager submits the cycle's recovery capacity before limits are set.
- The sum of active member limits in the cycle cannot exceed that capacity.
- Limits are set per member; minimum ₦100,000.
- Order placement reserves; cancellation releases; confirmed delivery converts reserved
  to spent; returns/credit notes post corrections.
- A cycle cannot close while any order in it is still open. In-flight orders keep the
  cycle open or must be reassigned/cancelled.
- Closing creates the Recovery Report and the settlement obligation for CIVA-supplied
  spend only. The store portion is reported but not billed by CIVA.
- Overdue settlement blocks new limits/orders for that cooperative.

### 4.3 Catalogue and coupons

- **categories** — name, slug, parent, active.
- **products** — vendor (nullable for CIVA direct), fulfilment mode, category, name,
  slug, description, unit, price, cost_price, stock_qty, status, active, timestamps.
- **product_images** — product, document, alt, sort order.
- **coupons** — name, code (optional), funding source (`civa`), discount type
  (`percentage`, `fixed`), discount value, max discount, minimum order, budget, spent,
  starts_at, ends_at, status, target cooperative/vendor/category, per-member limit,
  created_by.
- **coupon_redemptions** — coupon, order, member, discount amount, status, created_at.

Rules:

- Coupons are issued by CIVA only. A member can apply one eligible coupon per order.
- Coupon applies to goods, not delivery. CIVA funds the discount. The vendor is paid on
  pre-coupon goods. Coupon budget is released on order cancellation.
- Store products use the same product tables; the store is a vendor of kind
  `cooperative_store`.

### 4.4 Orders and fulfilment

- **orders** — order number, checkout reference, member, cooperative, credit cycle,
  supplier vendor (nullable for direct), route (`cooperative_store`, `local_vendor`,
  `civa_direct`), status, subtotal, coupon discount, delivery fee, total, credit charge,
  commission rate, commission amount, delivery address snapshot, timestamps,
  idempotency key.
- **order_items** — order, product (nullable for direct requests), name snapshot,
  quantity, unit price, line total, cost price, item status.
- **order_events** — order, event, actor, metadata, created_at.
- **fulfilments** — order, method (`pickup`, `vendor_delivery`, `civa_delivery`), status,
  delivery partner, tracking, proof document, delivered_at, confirmed_at.
- **delivery_partners** — name, phone, coverage, cost, status.
- **suppliers** — direct-procurement suppliers: name, contact, bank details, category,
  status.
- **direct_purchases** — order/item, supplier, cost, delivery cost, status, paid_at,
  proof document, recorded_by.
- **disputes** — order, opened_by, reason, status, resolution, assigned_to, timestamps.
- **return_requests** — order, items, reason, status, credit amount, timestamps (Phase 3).

Order rules:

- Checkout splits a multi-supplier basket into one order per supplier, under one checkout
  reference. Member credit is reserved once across the resulting orders.
- Member may cancel before vendor acceptance. Vendor rejection releases the credit.
- Vendor accepts → prepares → fulfils. Confirmation moves reserved credit to spent.
- CIVA Ops may reassign an unavailable/rejected order to CIVA direct without releasing
  the member's credit; price is preserved and the difference is CIVA's sourcing cost.
- Direct orders can be for catalogue items or operator-quoted requests; each direct
  purchase records supplier cost.
- User-facing catalogue is filtered by the member's location and vendor service areas.
- Store orders are recorded and stock-tracked; they are not paid out through CIVA.

### 4.5 Vendor payables, payouts and CIVA books

- **vendor_payables** — vendor, order, goods amount, commission, delivery fee payable,
  net payable, status, created_at. Created on confirmed external-vendor orders. No
  payable for the cooperative store.
- **vendor_payouts** — vendor, batch reference, period, gross, commission, early-payout
  discount, net paid, payout type (`regular`, `early`), status, requested_at,
  scheduled_at, paid_at, bank reference, proof, approved_by.
- **vendor_payout_items** — payout, payable/order, amount.
- **ledger_accounts** — code, name, type.
- **journal_entries** — reference, date, source, memo, status.
- **journal_lines** — entry, account, debit, credit.
- **operating_periods** — accounting period for reporting.

CIVA financial ledger is separate from the member credit ledger. It records cooperative
receivables, vendor payables, commission income, direct contribution, coupon expense,
delivery expense, cash and bank movements. Commissions/concessions are not treated as
profit until the relevant settlement is recorded.

Vendor payout rules:

- Regular payout on the agreed cycle; early payout on vendor request at the vendor's
  agreed discount.
- Finance approval is required; the same user cannot both request and approve a payout.
- Payouts are bank transfers for launch; record bank reference and proof. PSP/bank API
  automation is a later enhancement.
- CIVA direct suppliers are paid through recorded purchase payments.
- Proposed cash timing: regular vendor payouts align with the cooperative cycle; early
  payouts are CIVA-funded advances and carry the discount. Working capital covers direct
  purchases and any payout-to-settlement timing gap.

### 4.6 Platform tables

- **email_outbox** — recipient, template key, context JSON, status (`queued`,
  `processing`, `sent`, `failed`), attempts, scheduled_for, leased_at, sent_at, error.
- **audit_logs** — actor, action, entity type/id, metadata, IP, created_at.
- **platform_settings** — key, JSON value, updated_by, updated_at.
- **idempotency_keys** — scope, key, response hash, created_at, expires_at.

### 4.7 Connection map

```text
User 1──1 Member N──1 Cooperative
User 1──1 Vendor    N──1 Cooperative (store only)
User 1──1 CivaStaff (internal)
User 1──N CooperativeManager N──1 Cooperative

Cooperative 1──N CooperativeAgreement
Cooperative 1──N CreditCycle 1──N MemberCreditAccount 1──N CreditLedgerEntry
CreditCycle 1──1 CooperativeSettlement 1──N SettlementPayment
CreditCycle 1──0..1 RecoveryReport

Member 1──N Order N──1 CreditCycle
Order 1──N OrderItem N──0..1 Product N──1 Vendor
Order 0..1 CouponRedemption N──1 Coupon
Order 1──0..1 Fulfilment N──0..1 DeliveryPartner
Order 1──0..1 Dispute
Order 1──0..1 DirectPurchase N──0..1 Supplier

Vendor 1──N VendorPayable N──1 Order
Vendor 1──N VendorPayout 1──N VendorPayoutItem N──1 VendorPayable
Order/Payout/Settlement 1──N JournalLine N──1 LedgerAccount (through JournalEntry)
```

---

## 5. API design

Base: `/api/v1`. JSON. JWT bearer. File uploads are multipart. Error shape is
`{ "detail": "...", "fields": { ... } }`. Pagination is page/page_size. All financial
mutations accept `Idempotency-Key` and write an audit record.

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
- `GET /manager/store/...` if the cooperative store is managed by this account; otherwise
  via the store vendor account.

### Member

- `GET /member/me`
- `GET /member/credit`
- `GET/POST /member/addresses`
- `GET /catalog/products` — filtered by location
- `GET /member/coupons`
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

### CIVA Ops / Admin API (`/ops`)

- `GET /ops/overview`
- `GET /ops/cooperatives`, `GET /ops/cooperatives/{id}`
- `POST /ops/cooperatives/{id}/approve`, `/reject`, `/suspend`
- `POST /ops/agreements/{id}/verify`
- `GET/POST /ops/vendors`; `POST /ops/vendors/{id}/approve`, `/reject`, `/suspend`
- `GET /ops/cycles`, `POST /ops/cycles/{id}/close`
- `GET /ops/orders`, `GET /ops/orders/{id}`
- `POST /ops/orders/{id}/source-direct`
- `GET/POST /ops/coupons`, `POST /ops/coupons/{id}/activate`
- `GET /ops/settlements`, `POST /ops/settlement-payments/{id}/verify`
- `GET /ops/payouts`, `POST /ops/payouts/{id}/approve`, `/mark-paid`
- `GET /ops/finance/ledger`
- `GET /ops/audit`, `GET/PATCH /ops/settings`
- `GET/POST /ops/users` for internal staff accounts

Detailed endpoint payloads and role checks will be in the OpenAPI schema. The frontend
will generate its TypeScript API client from that schema.

### Internal

- `POST /internal/email-jobs/lease` — Node worker only.
- `POST /internal/email-jobs/{id}/result` — success/failure and provider message id.
- Protected by a rotating internal key/IP allowlist; not reachable by browser tokens.

---

## 6. Core flows

### Cooperative onboarding

1. Manager registers on the public site.
2. CIVA Ops reviews registration, documents and recovery agreement.
3. CIVA records the signed agreement reference and activates the cooperative.
4. Manager verifies capacity and member limits for the cycle.
5. CIVA sends an activation email.

### Member onboarding

1. Member registers with cooperative code (or manager sends an invite).
2. Manager approves or rejects.
3. Approved member appears in the credit cycle; manager sets the monthly limit.
4. Member sees the balance; no spending until the cycle is active.

### Order and credit

1. Member shops store/local vendors/CIVA direct by location.
2. Checkout validates service area, stock and limit; selects eligible coupon.
3. Server creates one order per supplier under one checkout reference and reserves credit.
4. Order is sent to the vendor. Vendor accepts, prepares and fulfils (or rejects).
5. Member confirms delivery. Reserved credit becomes spent.
6. CIVA Ops can resolve disputes and convert an unavailable order to CIVA direct.

### Month-end

1. All open orders must be terminal before the cycle can close.
2. CIVA generates the Recovery Report (member spend, coupon, store/local/direct split,
   CIVA amount due).
3. Manager recovers from members and records/upload proof of settlement.
4. CIVA Finance verifies the settlement.
5. Vendor payables are created/aged; vendors receive regular or early payout.
6. CIVA books the journal entries and closes the cycle.

### Vendor onboarding

1. Vendor registers.
2. CIVA Ops reviews the store, bank and agreement.
3. Vendor is activated and can list products.
4. Commission and payment terms are set; early-payout discount is agreed.
5. Payment details can only be changed through a controlled review.

### CIVA direct

1. A store/local order is rejected or unavailable, or an operator sources an unlisted
   request.
2. CIVA Ops preserves the member's price/credit and records a direct-purchase supplier.
3. CIVA pays the supplier and arranges third-party delivery.
4. Member confirms; credit moves to spent; direct cost and contribution are booked.

---

## 7. Phases

### Phase 0 — Production platform

- Confirm cPanel database engine/version, Node/Python versions, domains and SMTP.
- Create Django API app, Node frontend server, Node mail worker and cPanel cron.
- Implement users, public/admin sign-in split, roles, JWT/cookies, audit base, health
  checks, staging and backups.
- Keep the landing as-is; add production plumbing behind it.

**Exit:** landing live on cPanel; API health; test email reaches an inbox through the
Node worker; CIVA staff can sign in at `/admin`; public roles cannot.

### Phase 1 — Trust and credit

- Cooperative registration, verifier queue, agreement capture and activation.
- Recovery capacity, monthly cycles, member onboard/approve, member limits, credit
  ledger, Recovery Report, settlement obligation.
- Vendor registration, verifier queue, service areas, bank and agreements.
- Email notifications for onboarding.

**Exit:** one cooperative can register, be verified, sign, set capacity and limits; one
member can be approved and see a limit; every action is audited.

### Phase 2 — Catalogue and checkout

- Vendor products/images/stock, store catalogue, location filtering.
- Coupons, member cart/checkout, one-order-per-supplier split.
- Credit reservation/release; order events; member/vendor order lists.

**Exit:** a member can check out with credit and a coupon; no over-reservation; supplier
orders split correctly.

### Phase 3 — Fulfilment and CIVA direct

- Vendor accept/reject/prepare/fulfil, delivery partners, proof, member confirmation.
- Cancellations, returns, disputes.
- CIVA Ops direct sourcing and supplier purchase records.

**Exit:** full order lifecycle from checkout to confirmed delivery, including a direct
fallback.

### Phase 4 — Settlement, payouts and CIVA books

- Cycle close, Recovery Report, cooperative settlement recording/verification.
- Vendor payables, payout batches, early payout discount, bank transfer proof.
- Double-entry CIVA financial ledger and reports.

**Exit:** one complete month-end cycle with accurate recovery, vendor payout and books.

### Phase 5 — Operator finance and controls

- CIVA dashboard, exceptions, reconciliation, exports, internal staff access levels,
  2FA, settings and audit review.
- Capital/funding-partner reporting if required.

### Phase 6 — Mobile

- Member and vendor mobile apps using the same API and design tokens.
- Push/notification channel; keep email as the system of record for transactional mail.

---

## 8. Decisions needed before Phase 0 coding

1. **Settlement scope:** propose CIVA bills only external-vendor and direct spend; store
   spend is internal to the cooperative. Confirm.
2. **Database:** confirm the cPanel engine/version. If PostgreSQL is only 10.x, choose
   MySQL/MariaDB.
3. **Delivery:** are member delivery fees part of credit, included in price, or paid
   separately? Proposed: a separate credit-charged delivery fee, with commission on
   goods only.
4. **Coupons:** one per order, CIVA-funded, goods only, no stacking. Confirm.
5. **Direct fulfilment:** fallback for catalogue items only, or also operator-quoted
   requests? Proposed: both, with quoted requests after Phase 3.
6. **CIVA admin roles:** CIVA Admin / Ops / Finance, with 2FA for all. Confirm names.
7. **Cooperative store:** confirm it uses a separate vendor account and has 0% CIVA
   commission and no CIVA payout.
8. **Minimum line:** keep enforced ₦100,000 minimum; confirm the landing's ₦500,000
   remains only an example.
9. **Multi-role accounts:** confirm one primary role per user at launch.

## 9. Next step

Start Phase 0 with a hosting audit (cPanel DB, Python, Node, SMTP, cron) and a clean
Django/Node skeleton. Do not build more business features on the prototype schema.

---

*This plan supersedes the earlier Phase 1/Phase 2 plan. The landing page and brand work
are the accepted baseline.*
