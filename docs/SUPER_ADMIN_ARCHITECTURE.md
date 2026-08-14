# Super Admin Architecture — Future Design

This document describes the planned Super Admin Panel architecture.
No cloud features are implemented yet. The existing single-company application
continues to work unchanged. This document exists so the Super Admin Panel
can be added later without a rewrite.

---

## Current State (What Was Done)

The database and backend are already multi-tenant ready:

- Every company-owned table has `company_id`
- `users.role` column added: `super_admin | company_admin | operator`
- All queries are scoped through `current_company` (from JWT → `Current.company`)
- Public `/auth/register` endpoint removed — companies created only by Super Admin
- Login page no longer shows a "Create Company" link

---

## Future Repository Structure

```
diamond-factory/
├── backend/          # Rails API (current — serves both portals)
├── frontend/         # Company portal (current React app)
├── admin-panel/      # Super Admin SPA (future)
└── shared/           # Shared types, validation schemas (future)
```

---

## User Roles

| Role            | Description                              | Exists Now |
|-----------------|------------------------------------------|------------|
| `super_admin`   | Product owner — manages all companies    | DB only    |
| `company_admin` | Company owner — manages their company    | ✅ Active  |
| `operator`      | Data entry staff within a company        | DB only    |

---

## Super Admin Panel — Planned Routes

```
POST   /api/super/auth/login
GET    /api/super/auth/me

GET    /api/super/companies
POST   /api/super/companies
GET    /api/super/companies/:id
PUT    /api/super/companies/:id
POST   /api/super/companies/:id/activate
POST   /api/super/companies/:id/deactivate
POST   /api/super/companies/:id/reset_admin_password
```

These will live under a separate `Api::Super` namespace in Rails, protected
by a `super_admin` role check, completely isolated from the company portal.

---

## Company Creation Flow (Super Admin)

When a Super Admin creates a company, the backend must:

1. Create the `companies` record
2. Create a `company_settings` record with defaults
3. Create a `users` record with `role: 'company_admin'`
4. Return the generated company code and admin credentials

Service: `Auth::RegistrationService` already handles steps 1–3 and accepts
a `username` param. It is ready to be called from the future Super Admin
controller.

---

## Data Isolation — Security Rule

Every query on company-owned data must go through `current_company`:

```ruby
# CORRECT — always scoped
current_company.departments.find(params[:id])

# WRONG — never do this
Department.find(params[:id])
```

`current_company` is set from the authenticated JWT payload (`company_id`).
A user cannot supply an arbitrary `company_id` — it always comes from their
own token.

---

## Super Admin Authentication

Super Admin users will have `role: 'super_admin'` and will be associated
with a dedicated internal company record (e.g. `code: 'SYSTEM'`).

The `Api::Super::BaseController` will add a `require_super_admin!` guard:

```ruby
def require_super_admin!
  render_error(code: 'forbidden', status: :forbidden) unless Current.user&.super_admin?
end
```

---

## Frontend — Admin Panel (Future)

A separate SPA at `admin-panel/` (React + TypeScript), completely independent
of the company portal frontend. It will have its own:

- Login page (no company code field — super admin logs in with username + password only)
- Dashboard: total companies, active, inactive, recently created
- Company list with search, filter by status
- Create / Edit company form
- Company detail view with user management
- Reset admin password action

---

## What NOT to Build Yet

- Cloud database (PostgreSQL migration from current setup)
- Online sync
- Payment / subscription management
- AWS infrastructure
- Email notifications

These are future phases. The architecture is ready for them.
