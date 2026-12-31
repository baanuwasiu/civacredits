# CIVACredits

Cooperative-powered commerce with monthly credit, local vendors, direct fulfilment and cooperative settlement.

CIVA is standalone. It has its own member, vendor, credit and cycle data. The cooperative is the lender of record; CIVA is the marketplace and settlement layer.

CIVA stands for **Credit Insured Vendor Assurance**.

Head Office: Central Business District (CBD), FCT - Abuja. Phone: +234 803 156 0865.

> **Planning baseline (2026-12-31):** the public landing page is the approved surface.
> The Phase 1 backend below is a prototype and is not the production schema. The
> production plan — users, tables, APIs, cPanel/Node hosting and phases — is in
> [`docs/PLAN.md`](docs/PLAN.md). The target stack is Django 6.1 and MariaDB 11.4 on
> the production cPanel subscription, developed locally first. Phase 0 is the next step.

## Repository

- `backend/` — Django 5.2 / DRF API. Four role types: CIVA operator, cooperative manager (role key `coop_admin`), member, vendor.
- `web/` — React 18 + Vite + TypeScript public site and role portals.
- `docs/PLAN.md` — the production system plan (users, tables, APIs, hosting and phases); replaces the earlier Phase 1/2 plan.

## What exists in Phase 1

- Cooperative self-registration and operator verification.
- Public landing page at `/` with the CIVACredits story, products, contact details and sign-in entry point.
- Required recovery-agreement reference before a cooperative can offer credit.
- Member self-registration and cooperative-admin approval.
- Monthly credit cycles, member credit accounts and an append-only ledger.
- Minimum monthly credit line of **₦50,000** during development.
- Vendor self-registration and operator verification.
- Role dashboards for operators, cooperative managers, members and vendors.
- Audit log for approvals and credit-limit changes.
- Seed command with demo accounts.

Not in Phase 1: shopping, catalogues, orders, coupons, delivery, payouts, settlement automation, mobile apps.

## Run locally (backend)

Requires Python 3.12+ and a database. SQLite is the default.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_demo
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

## Run locally (web)

```powershell
cd web
pnpm install
pnpm dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `http://127.0.0.1:8000`.

## Verify

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py test

cd ..\web
pnpm build
```

Phase 1 has 11 API tests covering registration, verification, permission isolation, the agreement gate, credit limits, the ledger and vendor onboarding.

## Public site and sign-in

- `/` is the public landing page.
- `/login` is the shared sign-in used by cooperative managers, members and vendors today. CIVA operator accounts still use it while the internal console is pending.
- The public/manager/member/vendor split from the internal CIVA console is a planned decision; `/admin` is reserved for that later route.

## Screens

- [Public landing page](docs/screens/landing.png)
- [Public landing page — full](docs/screens/landing-full.png)
- [Public landing page — responsive](docs/screens/landing-mobile.png)
- [Public landing — role cards](docs/screens/landing-roles.png)
- [Public landing footer](docs/screens/landing-footer.png)
- [Operator control room](docs/screens/operator.png)
- [Cooperative manager workspace](docs/screens/coop.png)
- [Member credit view](docs/screens/member.png)
- [Vendor store profile](docs/screens/vendor.png)
- [Sign in](docs/screens/login.png)
- [Cooperative registration](docs/screens/register-cooperative.png)
- [Responsive member view](docs/screens/member-500.png)

## Demo accounts

All seeded accounts use the password `CivaDemo!2026`.

| Role | Email |
|---|---|
| CIVA operator | `operator@civacredits.test` |
| Cooperative manager | `admin@civacredits.test` |
| Member, approved | `member1@civacredits.test` |
| Member, pending | `member4@civacredits.test` |
| Vendor, approved | `vendor@civacredits.test` |
| Vendor, pending | `pending.vendor@civacredits.test` |
| Pending cooperative manager | `pending.admin@civacredits.test` |

The seed command prints the demo cooperative code, which members need to register.

## API

Base URL: `/api/v1/`.

- `POST /auth/login/` — email + password, returns access/refresh tokens and the signed-in user.
- `POST /auth/refresh/`
- `GET /auth/me/`

Public registration:

- `POST /cooperatives/register/`
- `POST /members/register/`
- `POST /vendors/register/`

Operator:

- `GET /operator/overview/`
- `GET /operator/cooperatives/`
- `POST /operator/cooperatives/<id>/approve/`
- `POST /operator/cooperatives/<id>/reject/`
- `GET /operator/vendors/`
- `POST /operator/vendors/<id>/approve/`
- `POST /operator/vendors/<id>/reject/`

Cooperative manager:

- `GET /coop/me/`
- `GET /coop/members/`
- `POST /coop/members/<id>/approve/`
- `POST /coop/members/<id>/reject/`
- `POST /coop/members/<id>/limit/`
- `GET /coop/credit-summary/`

Member:

- `GET /member/credit/`

Vendor:

- `GET /vendor/me/`

## Operator accounts

Operator accounts are created internally, never by public registration:

```powershell
python manage.py create_operator --email ops@civacredits.com --password "a-strong-password" --name "Operations Lead"
```

The seed command also creates `operator@civacredits.test`.

## Production notes

- Replace the local secret in `.env`.
- Use PostgreSQL via `DATABASE_URL`.
- Put a real object store behind `MEDIA_*` before handling agreements or vendor documents.
- Add email/SMS provider, job queue and PSP before Phase 4.
- The API code targets Django 5.2 LTS in `requirements.txt`. The live smoke test in this workspace used an existing Django 4.2 runtime because PyPI installs were slow; re-run the suite on Django 5.2 before deployment.
