# Harness_Memory.md — CIVACredits

> ### The Harness memory ritual (read this first)
>
> **To resume on any machine:** clone this repo, then tell your assistant:
> `Read Harness_Memory.md first, then resume where we left off.`
>
> **Before you stop working:** update this file's *Status*, *Where we left off*, and
> *Recent changes* sections. Commit it. Push when a remote is configured.
>
> Keep this file current and short. It is read before the rest of the codebase so a
> fresh assistant can orient without re-reading everything.

## What this project is

**CIVACredits** (CIVA) is a standalone cooperative-powered commerce platform. The
cooperative is the lender of record; CIVA is the marketplace and settlement layer.

The core loop:

1. A cooperative registers and signs its recovery terms.
2. CIVA verifies it and records the signed agreement reference.
3. The cooperative approves members and sets a monthly credit line within its
   recovery capacity.
4. Members spend their limit with verified local vendors, with CIVA direct as the
   fallback when a vendor cannot supply.
5. The cooperative recovers at month-end and settles. CIVA does not chase members.

**CIVA** means **Credit Insured Vendor Assurance**.

Head Office: **Central Business District (CBD), FCT - Abuja**. Phone: **+234 803 156 0865**.

CIVA is **not** CMSMCS and must not be presented as integrated with it.

## Status (last updated)

- **Updated:** 2026-12-31
- **Repo:** `https://github.com/baanuwasiu/civacredits.git` — branch `main`.
- **Git state:** clean, tracking `origin/main`; last feature commit `248b9db`; plan
  revision `d59c1db`; memory file committed and pushed.
- **Approved baseline:** the public landing page only. The existing Django backend is a
  prototype and is not a constraint on the production design.
- **Phase:** production plan revised; Phase 0 has not started. See `docs/PLAN.md`.
- **Verification:** the prototype's 11 Django API tests pass after the minimum-line
  change; Vite build and TypeScript check pass. That is not acceptance of the
  production schema.
- **Runtime and hosting target:** Django 6.1.4 (current stable) with MariaDB
  11.4.14-MariaDB-cll-lve on the production cPanel subscription. Development will run
  locally against the same Django/MariaDB line. The prototype's Django 5.2/Postgres
  setup is not the production path.

## Where we left off

The newest work is the revised production plan. `docs/PLAN.md` now defines the
production users, tables, connections, APIs, cPanel/MariaDB/Node target, settlement
rules and a fresh phase sequence starting at Phase 0. The current backend is explicitly
treated as a prototype.

The owner's planning corrections are recorded there:

- **No cooperative store.** CIVA does not list, manage or settle the cooperative's own
  store. CIVA members use verified local vendors, with CIVA direct as the fallback.
- **CIVA direct is the original path** and remains a first-class fallback when a vendor
  fails or cannot serve the member.
- **Minimum line is ₦50,000 during development.** The landing hero's ₦500,000 is an
  illustrative limit only.
- **Coupons are later.** They are not in the current schema, APIs or phases.
- **Delivery/pickup are not finalised.** No delivery fee, provider or pickup workflow is
  being built now.
- **Hosting is informational.** Build locally with Django 6.1 + MariaDB 11.4 and keep the
  cPanel target in view; the Node mailer follows the NCSP cPanel SMTP pattern.

The landing and register copy were corrected to remove the cooperative-store wording and
show the ₦50,000 development minimum. The prototype minimum rule, tests and seed data
were also changed to ₦50,000.

The latest code work before planning was the public landing page and its motion tuning:

- Public route `/`: landing page; `/login`: shared sign-in; `/app/*`: role portals.
- Hero monthly-credit example: **₦500,000**; the development minimum monthly line is
  **₦50,000**.
- Only the three market cards animate on scroll. Their numbers are static and the
  whole cards fade/slide in. Other scroll reveals and the hero/step count-ups are
  restored.
- Sign-in buttons and the login submit are **black with white text**.
- The **V** in the brand logo is orange in the web logo set.
- Footer address is the full **Central Business District (CBD), FCT - Abuja**.
- The “CIVA means…” line was removed from the footer at the owner's request.

## Recent changes

```
d59c1db fix: align plan with no-store, 50k minimum and local-first target
0f5cf7f docs: rewrite production system plan from landing baseline
248b9db fix: keep non-market motion; set hero monthly credit to 500k
d80e34d feat: animate only the market cards on scroll
1c1ef41 feat: add landing scroll motion and colour the loop cards
8b3ed66 docs: add landing footer reference
69546d7 brand: orange V, full head office and CIVA meaning in footer
2b34857 feat: add public landing page and cooperative manager naming
3fe2fd7 Phase 1: trust, onboarding and monthly credit foundation
```

## Key files / map

- `backend/` — Django/DRF API: custom user, roles, cooperatives, members, credit,
  vendors, audit, operator views.
- `backend/apps/credit/` — credit cycles, accounts, append-only ledger and the
  ₦50,000 minimum-line rule.
- `backend/apps/cooperatives/services.py` — cooperative approval/rejection and
  recovery-agreement recording.
- `backend/apps/accounts/management/commands/seed_demo.py` — demo accounts/data.
- `web/src/pages/` — `LandingPage`, `LoginPage`, `OperatorDashboard`,
  `CoopDashboard`, `MemberDashboard`, `VendorDashboard`, registration pages.
- `web/src/components/LandingMotion.tsx` — `Reveal` and `CountUp`.
- `web/src/landing.css` — landing page and card-mockup styling.
- `web/public/brand/` — orange-V web logos.
- `docs/PLAN.md` — current production system plan: users, tables, connections, APIs,
  cPanel/MariaDB/Node target, money rules and phase plan.
- `docs/screens/` — current screenshots (landing, role portals, registration).

## Roles and naming

The prototype uses `operator`, `coop_admin`, `member` and `vendor`. The production plan
uses `civa_staff` for internal users, with dynamic Django permission groups; the initial
groups are proposed as Administrator, Accountant and Operations, with an optional
Auditor. Public roles are `coop_manager`, `member` and `vendor`. Public `/login` is for
the three public roles; `/admin` is the separate CIVA staff console.

One primary role per user at launch.

## Setup & commands

Run from `C:\Harness\civa\backend`:

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py test
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Run from `C:\Harness\civa\web`:

```powershell
pnpm install
pnpm dev
pnpm build
```

The demo password is `CivaDemo!2026`; the seed command prints the active cooperative
code. The API and web dev servers were running on ports 8000 and 5173 at the last
check.

## Work folder

`C:\Harness\work\civa` is reserved for ad-hoc scripts, screenshots and test output.
Source-controlled API tests stay in `backend/apps/accounts/tests.py`.

## Next actions

- [ ] Confirm the remaining items at the end of `docs/PLAN.md` (staff permission groups,
      one order per supplier, one primary role per user, CIVA-direct fallback scope,
      vendor commission/early-payout terms, final minimum line).
- [ ] Build Phase 0 locally with Django 6.1.4 and MariaDB 11.4: auth, roles, `/admin`,
      Node mail-service contract, audit and health.
- [ ] Do not continue the Phase 2A feature work on the prototype schema.
- [ ] Keep the landing page frozen while the backend is replaced.

## Known issues / caveats

- The current backend/schema is a prototype; the production plan supersedes it.
- CIVA and `civa_credit` are separate folders; `civa_credit` is not this repo.
- Do not re-introduce CMSMCS integration or “system of record” claims.
- The cooperative's own store is outside CIVA; do not add it to the product.
- Coupons and delivery/pickup are deferred; do not add them to the current schema.
- The responsive web layout is tested down to 500 px; true mobile apps are Phase 6.
- The `CIVA` monthly-credit amount on the landing is illustrative (₦500,000); the
  development minimum is ₦50,000.
