# CIVACredits — Build Plan

**Status:** Phase 1 foundation built; awaiting review before Phase 2.
**Product:** CIVACredits — cooperative-powered commerce, with monthly credit, local vendors, direct fulfilment and cooperative settlement.

CIVACredits is a standalone product. It does **not** depend on any third-party cooperative management system. The cooperative remains the lender of record. CIVA is the marketplace and settlement layer.

**Implemented in this repo (Phase 1):** cooperative registration and CIVA verification, recovery-agreement gate, member registration and approval, vendor onboarding, monthly credit cycles, ₦100,000 minimum line, append-only credit ledger, role dashboards, audit log, 11 API tests, a responsive React web portal, and the public landing page at `/`. Shopping, coupons, orders, fulfilment, settlement and mobile apps remain in the later phases.

---

## 1. Product principles

1. **The cooperative owns the credit.** CIVA never underwrites member credit. It displays the approved limit and enforces the limit at order time.
2. **The cooperative owns recovery.** CIVA does not chase members. Recovery terms are signed before any order is placed.
3. **Credit is not stored money.** A CIVACredits balance is a view of cooperative-approved credit, not an e-money wallet.
4. **No own delivery fleet.** Direct fulfilment is procurement plus coordinated third-party delivery.
5. **The cooperative store stays first.** The store is vendor zero. CIVA earns on external vendors and direct orders.
6. **City by city.** Activation follows member and vendor density.
7. **Agreements before money.** A cooperative is not fully active until its terms and recovery process are signed.

---

## 2. Users and permissions

| Role | What they do | Scope |
|---|---|---|
| **CIVA operator** | Verify cooperatives and vendors, oversee cycles, manage exceptions, manage the system | All data |
| **Cooperative manager** | Register the cooperative, approve members, set monthly limits, monitor the monthly cycle, confirm settlement | Own cooperative only |
| **Member** | Register or accept an invitation, see their limit and balance, later shop with credit and coupons | Own account only |
| **Vendor** | Register a store, later list products, accept and deliver orders, receive settlement or early-payout discount | Own store only |

A user has one primary role in Phase 1. Multi-role membership can be added later without changing the domain.

---

## 3. Architecture

### 3.1 Stack

- **API:** Django 5.2 LTS, Django REST Framework, SimpleJWT, drf-spectacular, django-cors-headers.
- **Web:** React 18, Vite 5, TypeScript, React Router, TanStack Query, Tailwind CSS, Lucide icons.
- **Database:** PostgreSQL in production; SQLite locally.
- **Files:** S3-compatible storage in production; local media locally.
- **Background jobs (Phase 4):** Celery + Redis for cycle close, statements, payouts and notifications.
- **Payments (Phase 4):** a licensed PSP. CIVA does not hold member funds.
- **Mobile (Phase 6):** Expo / React Native using the same API. Web is responsive and PWA-ready first.
- **Hosting:** Render/Supabase-style managed Postgres for the API; Vercel or equivalent for the web app. Final hosting choice is open.

### 3.2 Repository

```text
civa/
  backend/
    apps/
      accounts/       auth, roles, operator accounts
      cooperatives/   cooperative onboarding, agreements, verification
      members/        member registration, approval, location
      credit/         monthly cycles, credit accounts, ledger, limits
      vendors/        vendor onboarding, profile, verification, payment terms
      audit/          append-only activity log
    config/
    manage.py
    requirements.txt
  web/
    src/
      app/            routing, auth, role guards
      pages/          public + role portals
      components/     shared UI
      lib/            API client, formatting
  docs/
    PLAN.md
  README.md
```

### 3.3 Local development

- Backend: `python -m venv .venv`, install requirements, migrate, seed, run Django on `127.0.0.1:8000`.
- Web: `pnpm install`, `pnpm dev` on `5173`.
- CORS allows the local web origin.
- Seed command creates one operator, one demo cooperative, one admin, members and a vendor for manual testing.

---

## 4. Domain model (core)

### 4.1 Accounts and organisations

- **User** — email, full name, phone, role, is_active, is_staff.
- **Cooperative** — name, registration number, short code, state, LGA, city, address, contact, status, verified_at, verified_by, settlement day, recovery terms, agreement status, rejection reason.
- **CooperativeAgreement** — type (`master`, `recovery`), version, status, signed_at, effective date, document, notes.
- **Member** — user, cooperative, staff ID, department, employer/agency, city, state, area, status, approved_at, approved_by.
- **Vendor** — user, business name, category, owner/contact, address, city, state, bank details, commission rate, payment terms, early-payout discount, status, verified_at, verified_by.

### 4.2 Credit

- **CreditCycle** — one per cooperative per month: period start, period end, status (`open`, `closed`), closed_at.
- **CreditAccount** — one per member per cycle: limit, spent, reserved, available.
- **CreditLedgerEntry** — append-only: `limit_set`, `adjustment`, `reservation`, `release`, `spend`, `settlement`.
  - `limit_set` creates or changes the member's monthly line.
  - `reservation` is created when an order is placed.
  - `release` is created if an order is cancelled.
  - `spend` is created when fulfilment is confirmed.
  - `settlement` records the cooperative's month-end payment.

**Rules**

- Minimum monthly credit line: **₦100,000**.
- Admin can revise a limit before the cycle closes, but every change writes a ledger entry.
- `available = limit - spent - reserved`, floored at zero.
- Closing a cycle requires all open reservations to be resolved.
- Member portal shows limit, spent, reserved and available for the current cycle.
- No member funds are held by CIVA.

### 4.3 Why a ledger, not just balances

- Every credit decision is auditable.
- Reversals, disputes and month-end reconciliation are explainable.
- Operator reporting can trace any figure back to an entry and a user.
- Future coupons and settlements attach to the same ledger model.

---

## 5. Phase plan

### Phase 1 — Foundation and trust (current)

**Goal:** get a cooperative from registration to an approved member with a live monthly credit line.

**In scope**

- Custom user model and JWT auth.
- Four role types and role-based permissions.
- Cooperative self-registration; CIVA operator verification.
- Cooperative agreement and recovery terms capture.
- Member self-registration and cooperative-admin approval.
- Monthly credit cycle, member credit account, minimum ₦100,000 limit, ledger.
- Vendor self-registration; CIVA operator verification.
- Operator verification queues.
- Role dashboards: operator, cooperative manager, member, vendor.
- Audit log on every approval and limit change.
- Tests and seed data.

**Out of scope for Phase 1**

- Shopping, catalogues, orders, coupons, delivery, vendor payouts, month-end settlement automation, mobile apps.

**Exit criteria**

- A cooperative can register, be verified by an operator, and sign in.
- An admin can approve a new member and set a monthly limit of at least ₦100,000.
- The member sees their limit, usage and available balance.
- A vendor can register and be verified.
- A member or admin cannot see another cooperative's data.
- Every limit change and approval appears in the audit log.
- Backend tests pass and the web app builds.

### Phase 2 — Marketplace and checkout

- Vendor stores, categories, products, prices, images, stock.
- Member storefront filtered by city/area and vendor coverage.
- CIVA coupons and campaign budgets.
- Credit reservation at checkout.
- Vendor order acceptance; CIVA direct-fulfilment fallback.
- Member order history.
- Operator catalogue and coupon controls.

**Exit:** a member can place a credit order from a verified local vendor; the credit ledger reserves the exact amount; CIVA can see the order.

### Phase 3 — Fulfilment and confirmation

- Vendor delivery or pickup.
- Delivery partner records and delivery status.
- Proof of delivery and member confirmation.
- CIVA direct procurement flow.
- Cancellations, returns and credit release.
- Disputes and operator exception queue.

**Exit:** an order can move from placed to fulfilled, confirmed or cancelled, with the ledger reflecting every state.

### Phase 4 — Month-end recovery and vendor settlement

- Close credit cycle.
- Generate the cooperative Recovery Report and statement.
- Record cooperative settlement.
- Vendor commission ledger.
- Vendor month-end payout or early payout with discount.
- Early-payout rules and reporting.
- Reconciliation and bank statement import.

**Exit:** a full cycle closes; CIVA knows exactly what each cooperative owes, what each vendor is owed, and what was paid early.

### Phase 5 — Operator finance and controls

- Finance dashboard: exposure, overdue cycles, vendor payouts, disputes.
- Cooperative health and vendor performance.
- Exportable reports.
- Audit and access reviews.
- Suspension, limits and incident controls.
- Notification templates and operational runbooks.

### Phase 6 — Mobile and notifications

- Expo/React Native member app and vendor app.
- Push notifications, email/SMS/WhatsApp follow-up.
- Offline-friendly member balance and order history.
- Shared design tokens and API.

### Later

- PSP/bank integrations.
- Cooperative bank/employer payroll data where separately agreed.
- Multi-city expansion.
- Credit scoring and partner underwriting.
- National-scale reporting.

---

## 6. Phase 1 technical decisions

1. **One primary role per user.** Multi-role accounts can be introduced later through memberships.
2. **Email + password for Phase 1.** Phone-first OTP is a Phase 6/mobile decision requiring an SMS provider.
3. **The cooperative is the lender of record.** CIVA records the limit and the usage; it does not create a loan or hold funds.
4. **Minimum monthly line is ₦100,000.** The rule is enforced in the service layer and API validation.
5. **Agreements are stored as records.** Phase 1 stores agreement status, version, signed date, settlement/recovery terms and an optional document. Document upload UI can follow.
6. **Vendor onboarding is in Phase 1**, but storefront and products are Phase 2.
7. **No shared system dependency.** CIVA owns its member, vendor, credit and cycle data. Operators can import member lists from files in a later phase.
8. **Audit first.** Financial and approval actions write an immutable audit record.

---

## 7. Phase 1 implementation order

1. Repo, environment, backend config, JWT auth, base user.
2. Cooperative and member models, operator approval flow.
3. Vendor model and simple registration.
4. Credit cycle/account/ledger and minimum-limit rule.
5. Role dashboards and public registration pages.
6. Tests, seed command, and API documentation.

---

## 8. Open questions to settle in the build

1. Should a cooperative manager be able to upload signed agreement PDFs in Phase 1, or should CIVA operators upload them from the bank/legal team?
2. Does "minimum monthly threshold ₦100,000" mean a minimum **monthly credit line**, or a minimum **monthly spend/transaction volume**? This build uses it as a credit line.
3. Should member onboarding be self-registration only, or can cooperative managers add members directly? The build supports both: self-registration plus manager approval, and manager-created members.
4. Should member limits be set per month manually, or copied from the previous cycle as a default? Phase 1 starts manual with a copy-forward action later.
5. What is the cooperative's recovery day and grace period? Phase 1 stores `settlement_day` and recovery notes; the accounting automation comes in Phase 4.
6. The public sign-in currently serves cooperative managers, members, vendors and CIVA operators. The public/manager/member/vendor split from the internal CIVA console is a later decision; `/admin` is reserved for that route.
