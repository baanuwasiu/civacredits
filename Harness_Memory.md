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
4. Members spend their limit at the cooperative store, verified local vendors, or
   CIVA direct fulfilment.
5. The cooperative recovers at month-end and settles. CIVA does not chase members.

**CIVA** means **Credit Insured Vendor Assurance**.

Head Office: **Central Business District (CBD), FCT - Abuja**. Phone: **+234 803 156 0865**.

CIVA is **not** CMSMCS and must not be presented as integrated with it.

## Status (last updated)

- **Updated:** 2026-12-31
- **Repo:** `C:\Harness\civa` — branch `master`, no remote configured yet.
- **Git state:** clean through feature commit `248b9db`; memory file added after it.
- **Phase:** Phase 1 foundation built. Phase 2A has not started.
- **Verification:** 11 Django API tests pass; TypeScript and Vite build pass.
- **Local runtime note:** the API targets Django 5.2 LTS in `requirements.txt`. The
  live smoke tests in this workspace used an existing Django 4.2 runtime because
  PyPI installs stalled. Re-run on Django 5.2 before production.

## Where we left off

The latest code work was the public landing page and its motion tuning:

- Public route `/`: landing page; `/login`: shared sign-in; `/app/*`: role portals.
- Hero monthly-credit example: **₦500,000**; the platform minimum monthly line remains
  **₦100,000**.
- Only the three market cards animate on scroll. Their numbers are static and the
  whole cards fade/slide in. Other scroll reveals and the hero/step count-ups are
  restored.
- Sign-in buttons and the login submit are **black with white text**.
- The **V** in the brand logo is orange in the web logo set.
- Footer address is the full **Central Business District (CBD), FCT - Abuja**.
- The “CIVA means…” line was removed from the footer at the owner's request.

## Recent changes

```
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
  ₦100,000 minimum-line rule.
- `backend/apps/cooperatives/services.py` — cooperative approval/rejection and
  recovery-agreement recording.
- `backend/apps/accounts/management/commands/seed_demo.py` — demo accounts/data.
- `web/src/pages/` — `LandingPage`, `LoginPage`, `OperatorDashboard`,
  `CoopDashboard`, `MemberDashboard`, `VendorDashboard`, registration pages.
- `web/src/components/LandingMotion.tsx` — `Reveal` and `CountUp`.
- `web/src/landing.css` — landing page and card-mockup styling.
- `web/public/brand/` — orange-V web logos.
- `docs/PLAN.md` — phased build plan and domain model.
- `docs/screens/` — current screenshots (landing, role portals, registration).

## Roles and naming

- `operator` — CIVA internal operator.
- `coop_admin` — cooperative manager (UI label: **Cooperative manager**).
- `member` — cooperative member.
- `vendor` — verified vendor.

One primary role per user in the current build. The public/internal sign-in split
(`/admin` for CIVA operators) is still an open decision.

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

- [ ] Phase 2A: vendor catalogue/products, member storefront, credit reservation at
      checkout. Then coupons and direct-fulfilment fallback.
- [ ] Decide signed-agreement document upload/e-sign.
- [ ] Decide whether managers can add/invite members directly.
- [ ] Decide `/admin` split for CIVA operators.
- [ ] Decide whether unused monthly credit expires (current UI/assumption: yes).
- [ ] Add a git remote for cross-machine resume.
- [ ] Re-run the suite on Django 5.2 LTS once the environment can install it.

## Known issues / caveats

- No git remote is configured for `civa`, so this memory is local to this machine.
- CIVA and `civa_credit` are separate folders; `civa_credit` is not this repo.
- Do not re-introduce CMSMCS integration or “system of record” claims.
- The responsive web layout is tested down to 500 px; true mobile apps are Phase 6.
- The `CIVA` monthly-credit amount on the landing is illustrative (₦500,000); the
  enforced minimum remains ₦100,000.
