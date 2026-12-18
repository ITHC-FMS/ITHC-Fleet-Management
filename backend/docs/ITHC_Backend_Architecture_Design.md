# ITHC Fleet Operations Platform — Backend Architecture Design

| | |
|---|---|
| **Status** | Approved design (brainstormed and agreed section by section) |
| **Date** | 2026-12-03 |
| **Source of truth** | *ITHC Logistics — Fleet Operations Platform Specification v1.3* ("the spec"). Section references (§) point to it. |
| **Stack** | PostgreSQL on Supabase · NestJS · TypeScript · REST |
| **Scope** | Backend and database only. Frontends consume this through the REST API. |

---

## 1. Purpose and decisions

This document defines the backend architecture for the ITHC platform so that it has integrity (money, assignments, audit and access control cannot be silently corrupted) and complies with the spec.

### 1.1 Decisions made

| # | Decision | Reason |
|---|---|---|
| D1 | **Supabase provides Postgres, Auth and Storage; NestJS is the only API that clients call.** Clients never call Supabase directly. | Clean REST separation. The spec's three-way company access check (§4) cannot be enforced if clients bypass the API. |
| D2 | **Modular monolith**: one NestJS application split into bounded modules. | Spec scale is small (~10 concurrent internal users, ~260 driver accounts, ~1,500–3,000 orders/month, §8.2). Microservices add cost with no benefit. |
| D3 | **Earnings and revenue engines are standalone pure packages** with no framework or database imports. | §7.6: "pure and independently testable… so the acceptance tests in §9 can be executed against it directly." |
| D4 | **Orders enter through a manual grid and CSV/spreadsheet import** in Phase 1. Client-platform APIs are a later add-on behind a separate intake module. | §8.4 requires this to be fixed before quoting; §7.11 requires import as a reusable primitive. |
| D5 | **SQL migrations are the source of truth for the database**, including triggers, row-level security and views. | The spec's hardest rules (locked payroll periods, immutable contract versions, audit) belong in the database so no code path can bypass them. |

### 1.2 Non-goals

Out of scope for this platform, per §2 and §8.3:
- Payroll disbursement and WPS file submission.
- PIFSS contributions, indemnity calculation and statutory filings.
- General ledger, accounts payable and receivable, financial statements.
- Any live, bidirectional synchronisation with the accounting system.
- Automated schedule optimisation (§7.3).

The platform **computes** what each driver earned. An external system **pays** and posts the accounting entries.

---

## 2. System overview

```text
 Desktop web          Handover tablet          Driver mobile
 (Ops Manager,        (desk staff,             (read-only)
  Principal, etc.)     offline queue)
        \                    |                     /
         \                   |                    /
          +------------ REST  /v1  (OpenAPI) ----+
                             |
                    +--------v---------+
                    |   NestJS API     |   verifies Supabase JWT
                    |  (modular        |   enforces permissions + scope
                    |   monolith)      |   writes audit
                    +----+--------+----+
                         |        |
        +----------------+        +------------------+
        |                                            |
  +-----v----------+                       +---------v---------+
  | earnings-engine|  pure packages        |  Supabase         |
  | revenue-engine |  (no DB, no framework)|  Postgres + Auth  |
  +----------------+                       |  + Storage        |
                                           +-------------------+
```

- Supabase Auth signs users in and issues the JWT. NestJS verifies it and loads permissions from its own tables.
- Supabase Storage holds documents and inspection photos in private buckets. Files are reached only through signed links issued by the API.
- Postgres holds all business data, enforces integrity rules, and is the single source of truth.

---

## 3. Layering and modules

### 3.1 Four strict layers inside every module

| Layer | Responsibility | Must not |
|---|---|---|
| **Controller** | HTTP, input validation (DTOs), OpenAPI decorators | Contain business rules or touch the database |
| **Application service** | One use case per action: transaction boundary, permission check, audit write | Contain SQL |
| **Domain** | Entities, rules, state machines (e.g. payroll period state) | Know about HTTP or the database |
| **Repository** | The only code that reads and writes Postgres. Applies the company-scope filter. | Contain business rules |

Dependencies point inward only: controller → service → domain; service → repository.

### 3.2 Modules (bounded contexts)

| Module | Owns |
|---|---|
| `identity-access` | Users, roles, permissions, company/client/desk/site scope |
| `organisation` | Group, company, location, handover desk |
| `workforce` | Workers, roles, status history, pay profile, advances, deductions, offboarding |
| `assignments` | Driver–client, driver–vehicle, labour placement, shifts, overlap detection |
| `attendance` | Daily attendance for placed labour |
| `fleet` | Vehicles, cost schedules, handover, inspections, incidents, service jobs, fuel, transport routes |
| `housing` | Properties, units, occupancy |
| `documents` | Document types, versions, storage, watchlist |
| `commercial` | Clients, contracts and versions, pricing models, stores/zones, opportunities, seat requirements, contact log, economics gate |
| `orders` | Orders (store and marketplace), performance batches, cash collection |
| `payroll` | Periods, entries, events, exports |
| `revenue` | Revenue lines, client invoices, reconciliation |
| `reporting` | Read-only views and report endpoints |
| `imports` | Upload → map → preview → validate → commit |
| `audit` | Append-only audit log and its read API |

### 3.3 Cross-cutting rules, enforced once

| Rule | Mechanism | Spec |
|---|---|---|
| Money is integer fils | `bigint` columns, `*_fils` naming, no floats or `numeric` | §0 |
| Business dates, not timestamps | `date` columns with inclusive end dates; `timestamptz` only for audit and created-at | §8.2 |
| Company scoping | Scope filter injected by the repository layer on every query | §4 |
| Optimistic locking | `version` column + `ETag` / `If-Match` | §8.2 |
| Idempotent writes | `Idempotency-Key` header on replay-prone endpoints | §6.2 |
| Audit | Database triggers on compensation, contract and assignment tables | §5.5 |

---

## 4. Data model

### 4.1 Conventions

- Every business table carries `company_id`. Cross-company arrangements (§4) add `employing_company_id` and `contract_owning_company_id` where relevant.
- Every mutable table carries `version integer not null default 1`, incremented on each update.
- Date ranges use `daterange` with inclusive bounds `'[]'`.
- Money columns are `bigint` fils. KD values exist only at the API edge and in display.
- Primary keys are `uuid`. Human-readable codes (contract numbers, plates) are separate unique columns.
- All timestamps `timestamptz`; business dates `date` in Asia/Kuwait terms.

### 4.2 Table set by module

**Organisation and identity**

| Table | Purpose |
|---|---|
| `company_group` | Top-level holding (§5.1) |
| `company` | Legal operating entity; letterhead fields for payslips (§7.7) |
| `location` | Any place ITHC operates: housing site, client placement site, operating building, handover desk site. Typed and addressable (§3.8, §5.3) |
| `handover_desk` | Belongs to a location; holds pooled vehicles homed there (§5.3) |
| `app_user` | Links a Supabase auth user to a role, language and active flag |
| `app_user_company`, `app_user_client_scope`, `app_user_desk`, `app_user_site` | Scope grants (§4) |
| `role`, `permission`, `role_permission` | Permission matrix stored as data |

**Workforce (§3.6, §5.2)**

| Table | Purpose |
|---|---|
| `worker` | Core person entity. Identity fields (civil ID, residency) are **nullable** at creation (§5.2). |
| `worker_role` | One or more roles per worker (driver, picker, warehouse, security, barista, internal staff roles) |
| `driver_profile` | Optional 1:1: licence, vehicle-type qualification |
| `driver_platform_id` | Platform rider IDs per client platform |
| `worker_status_segment` | Date-ranged status (eleven-state lifecycle) with optional accommodation reason |
| `status_rule` | Config: per status, whether paid, order-producing, food-eligible, incentive-eligible (§7.6) |
| `accommodation_reason` | Config: reasons and whether each qualifies for the living allowance |
| `pay_profile` | Date-ranged: base, overtime component, food, accommodation maximum, order target, incentive rates (§7.6) |
| `advance` | Lifecycle: issued → repaying → settled (§5.2) |
| `deduction_type` | Config: traffic fine, COD shortfall, equipment, advance repayment, other; new categories without code (§7.7) |
| `deduction` | A charge against a worker's earnings, optionally with a plan |
| `deduction_instalment` | One row per period; supports multi-month plans (60 KD at 20 KD over three periods) |
| `offboarding` | Final status, settlement, return confirmation (P1, §7.1) |

**Assignments, shifts and attendance (§3.3, §3.5, §7.3)**

| Table | Purpose |
|---|---|
| `driver_client_assignment` | Date-ranged; records contract-owning company; kind = regular or substitution |
| `driver_vehicle_assignment` | Date-ranged, many-to-many (shared vehicles) |
| `labour_placement` | Date-ranged worker → client placement site under a fixed-labour or hourly contract |
| `attendance` | Placement, date, present/absent/partial, hours; recorded by the site supervisor (§5.2) |
| `driver_shift` | Planned and actual shift times |
| `assignment_conflict` *(view)* | Overlaps surfaced for human resolution; **never prevented** (§3.3) |

**Fleet (§3.1, §3.10, §5.3)**

| Table | Purpose |
|---|---|
| `vehicle` | Registration, type (car/bike/transport), `ownership_type` (rented/cash/financed), `assignment_mode` (pooled/dedicated/transport), home location, status |
| `vehicle_cost_schedule` | Rental charge, instalment schedule with interest, or purchase and depreciation, so cost per vehicle per month is comparable across ownership types |
| `handover_event` | Direction, vehicle, driver, desk, operator, odometer, fuel level, inspection result, notes; unique `client_event_id` |
| `handover_photo` | Storage path per photo |
| `vehicle_inspection`, `inspection_item` | Structured checklist with condition grades and photo evidence |
| `vehicle_incident` | Damage or accident; links the handover and the replacement vehicle (§7.4) |
| `service_job` | Work performed, cost, return-to-fleet date |
| `fuel_transaction` | Linked to vehicle and, where possible, a handover |
| `transport_route` | Scheduled shared transport between a housing location and a placement site; vehicle, driver, schedule, cost; attributed to a labour contract (§3.9) |
| `cost` | Any cost attributable to a vehicle, worker, client, property or the company (§5.3) |

**Housing (§3.7)**

| Table | Purpose |
|---|---|
| `housing_property` | Backed by a `location`; capacity, monthly cost, lease dates |
| `housing_unit` | Room or bed capacity |
| `housing_occupancy` | Date-ranged worker → unit; answers "who lives where" for any date and gives housing cost per head |

**Documents (§5.3a, §7.1a)**

| Table | Purpose |
|---|---|
| `document_type` | Config: label, owner kind (worker/vehicle/contract), required flag, `tier_days` (default 30 or 60, configurable) |
| `document` | Logical document attached to a worker, vehicle or contract |
| `document_version` | File path, issue date, expiry date, issuing authority, uploader. Superseded versions retained. |
| `document_watchlist` *(view)* | Derived: expiring within tier, expired, or missing entirely |

**Commercial (§3.4, §5.4, §7.14)**

| Table | Purpose |
|---|---|
| `client` | Platform or brand; legal entity name for invoicing |
| `contract` | Stable identity: contract number, client, contract-owning company |
| `contract_version` | Immutable once effective: valid_from/valid_to, pricing model, volume floor, seats, status |
| `pricing_model` | Admin-managed: a named combination of rate components (§3.4) |
| `pricing_model_component` | Component key, label, calculation primitive, required dimensions |
| `rate_line` | Belongs to a `contract_version`: component, dimension values (vehicle type, batch), `amount_fils` |
| `store`, `zone` | Collection and delivery geography (§5.5) |
| `opportunity` *(P1)* | Client, type, heads, revenue per head, start date, stage, owner; converts to a contract on signature |
| `client_contact` *(P1)* | Dated visit/call/meeting log with outcome |
| `seat_requirement` *(P1)* | Heads contracted per period and volume floor; compared daily against filled assignments |
| `economics_threshold` | Config: 2.0× and 1.6× (§7.14) |
| `contract_approval` | Written approval record for opportunities below the gate |

**Orders and revenue (§5.5, §7.5)**

| Table | Purpose |
|---|---|
| `order` | Base record: client, contract version used, worker, date, kind |
| `order_store` | 1:1 detail for store-based contracts: order count |
| `order_marketplace` | 1:1 detail for batched contracts: pickup count, dropoff count, **batch snapshot** at order time |
| `driver_performance_batch` | Date-ranged batch history; manual override with mandatory reason (§7.5) |
| `cash_collection` *(P1)* | Amount collected per driver per day and platform, handed over, shortfall (§7.10) |
| `revenue_line` | Priced result per order or period: amount, contract version used, component breakdown |
| `client_invoice` | What a client was invoiced, for reconciliation |
| `reconciliation` | Variance between computed revenue and invoiced amount per client and period |

**Payroll (§5.5, §7.6, §7.7)**

| Table | Purpose |
|---|---|
| `payroll_period` | Company-month with state *not generated → open → closed* |
| `payroll_entry` | One worker's computed earnings: **input snapshot (jsonb)** and every component as its own column, plus transition flag |
| `payroll_event` | Generated, regenerated, approved, reopened, exported; reopen requires a reason |
| `payroll_export` | Export records (PDF payslips, Excel, CSV/JSON) |

**Imports and audit**

| Table | Purpose |
|---|---|
| `import_batch`, `import_row` | Staged upload with per-row validation errors |
| `audit_log` | Append-only: actor, entity, entity id, action, before/after (jsonb), reason, time |

### 4.3 Rules enforced by the database

| Spec requirement | Enforcement |
|---|---|
| Rate changes create a new contract version, never edit one (§5.4) | `contract_version` and its `rate_line` rows reject UPDATE/DELETE once effective; a trigger raises an error |
| A closed payroll period cannot change (§3.5, §7.7) | Trigger blocks INSERT/UPDATE/DELETE on `payroll_entry` when the period state is `closed`. Retroactive corrections elsewhere do not touch it. |
| Reopen needs a reason (§7.7) | `payroll_event` for `reopened` has `reason` NOT NULL (check constraint) |
| Audit cannot be altered (§5.5) | `UPDATE` and `DELETE` revoked on `audit_log`; written only by triggers and the audit service |
| Duplicate offline handover cannot be recorded twice (§6.2) | `UNIQUE (client_event_id)` on `handover_event` |
| Order shape differs by pricing model (§5.5) | Base table + per-kind detail tables; a constraint ensures exactly one detail row matches `order.kind` |
| Assignments are date-ranged with inclusive end dates (§3.5) | `daterange '[]'` and check `to >= from` |
| Overlaps are detected, not prevented (§3.3) | No exclusion constraint on assignments; the `assignment_conflict` view reports clashes |
| A dedicated bike needs no daily handover; a pooled car cannot be issued without one (§3.10) | Checked in the handover service using `vehicle.assignment_mode`. Online, an issue without the required handover is refused. For late offline events the database never rejects; a clash (e.g. two open issues of one pooled vehicle) is recorded and flagged `sync_conflict` (§8). |
| Bench may be assigned only to a contract that exists (§7.14) | Foreign key from assignment to `contract`; no "internal project" type exists |
| Identity fields optional at creation (§5.2) | Nullable civil ID and residency columns |

### 4.4 Configuration-driven pricing (§3.4, the spec's most important instruction)

The spec requires that a **new contract type or rate change is achievable by an ITHC administrator through the application interface, with no code change, deployment or vendor request.**

Design:
- A `pricing_model` is **data**: a named set of `pricing_model_component` rows. Each component references a **calculation primitive** from a small, code-defined library.
- The primitive library covers the spec's contract forms (§3.4, §7.5):

| Primitive | Meaning | Spec form |
|---|---|---|
| `per_unit` | A rate per order, pickup, dropoff or bulk unit, optionally varying by vehicle type and by driver batch | Order-based; marketplace-batched (admin fee, operational fee, achievement fee by batch); bulk |
| `monthly_per_head` | A fixed monthly charge per placed worker, with proration `none` or `attendance_days` | Fixed labour-only |
| `per_hour` | A rate per attendance hour | Hourly |
| `tiered_volume` | A rate that changes with volume bands | Bulk / single-pickup |

- A `contract_version` selects a pricing model and supplies `rate_line` rows (amount per component and dimension).
- **Creating a new contract type** = composing a new `pricing_model` from existing primitives through the admin UI. **Changing a rate** = a new `contract_version`. Neither needs a deployment.
- **Honest boundary:** a genuinely new *kind of calculation* (a primitive that does not exist) needs code. The primitive library must therefore be confirmed against the Talabat master services agreement and the Americana rate schedule (Appendices E and F, §12) before build.
- The vendor proposal must not implement four bespoke calculators (§3.4).

---

## 5. REST API

### 5.1 Conventions

| Topic | Rule |
|---|---|
| Versioning | All routes under `/v1` |
| Style | Plural nouns; actions as sub-resources (`POST /payroll-periods/{id}/approve`) |
| Documentation | OpenAPI generated from the code so it cannot drift (§10.4) |
| Money | Integer fils (`amountFils`). No decimals, no floats. |
| Dates | `YYYY-MM-DD` for business dates; ISO-8601 for timestamps |
| Pagination | Cursor-based on list endpoints |
| Exports | Every list endpoint supports `?format=csv` and `?format=xlsx` (§7.11) |
| Errors | `application/problem+json` with a stable machine `code`; clients translate text (keeps Arabic a frontend concern) |
| Locking | Reads return an `ETag` (row version); writes require `If-Match`; stale write returns `412` (§8.2) |
| Idempotency | `Idempotency-Key` required on handover-event creation and import commit |

### 5.2 Resource map

| Module | Main resources |
|---|---|
| Identity | `/me`, `/users`, `/roles` |
| Organisation | `/companies`, `/locations`, `/desks` |
| Workforce | `/workers`, `/workers/{id}/status-segments`, `/workers/{id}/pay-profile`, `/advances`, `/deductions`, `/offboarding` |
| Assignments | `/assignments/driver-client`, `/assignments/driver-vehicle`, `/labour-placements`, `/shifts`, `/assignment-conflicts` |
| Attendance | `/attendance` |
| Fleet | `/vehicles`, `/handover-events` (+ `/batch`), `/inspections`, `/incidents`, `/service-jobs`, `/fuel-transactions`, `/transport-routes`, `/costs` |
| Housing | `/housing/properties`, `/housing/units`, `/housing/occupancies` |
| Documents | `/documents`, `/documents/{id}/versions`, `/documents/watchlist` |
| Commercial | `/clients`, `/contracts`, `/contracts/{id}/versions`, `/pricing-models`, `/stores`, `/zones`, `/opportunities`, `/seat-requirements`, `/client-contacts` |
| Orders | `/orders`, `/performance-batches`, `/cash-collections` |
| Payroll | `/payroll-periods`, `/payroll-periods/{id}/generate`, `/approve`, `/reopen`, `/entries`, `/exports` |
| Revenue | `/revenue-runs`, `/client-invoices`, `/reconciliations` |
| Imports | `/imports` (resource with states) |
| Reporting | `/reports/{name}` |
| Audit | `/audit-log` |

---

## 6. Authentication and access control

### 6.1 Authentication

- Supabase Auth issues a JWT on sign-in. NestJS verifies its signature, loads the user's role and scope from `app_user` and the scope tables, and rejects deactivated users on **every** request.
- Token claims are minimal (user id). Permissions are never trusted from the token alone.

### 6.2 Roles (from §4, plus the §7.12 administrator function)

| Role | Spec scope |
|---|---|
| Principal / Owner | Margin, utilisation, cost control, cross-company view |
| Operations Manager (COO) | Order entry, payroll runs, pay parameters and salary, driver-to-client assignments, orders/deductions/fuel imports. **Creates and edits clients (`clients.edit`) and contracts (`contracts.edit`), converts signed opportunities, and is the only role that requests CEO approval.** |
| Handover desk staff | Vehicle out/in events and inspections, **own desk's vehicles only** |
| Fleet / service team | Damaged vehicles, service, return to fleet |
| Housing / HR administrator | Properties, occupancy, leases, worker documents |
| Client & deployment manager | Pipeline, contact log, seat-fill, bench; does **not** approve contracts |
| Site supervisor | Attendance for placed workers at **own site**; may be a restricted client contact |
| Worker | Minimal read-only access to **own** data |
| Administrator | Create/deactivate manager users, assign roles and accessible companies (§7.12), edit the permission matrix, run the one-off go-live import. **View-only everywhere else**, including clients, contracts and documents. |

### 6.2a One owner per action

Every write action has exactly one owning role; every other role is view-only. The permission matrix is seeded to match and enforced in the application service.

| Action | Sole owner | Others |
|---|---|---|
| Clients, contracts, contract versions | Operations Manager | Admin, CEO, Client Manager: view |
| Pay parameters and salary | Operations Manager | HR does not enter them at onboarding |
| Request CEO approval below the economics gate | Operations Manager | Client Manager marks an opportunity signed; the gate status is shown to them |
| Approve or decline | Group CEO | none |
| Documents | The owner of each type (worker: HR; vehicle and lessor: Fleet; contract: Operations; building and stay: Housing) | Admin: view |
| Workers and vehicles import | Admin go-live import (one-off, then locked) | Operations imports orders, deductions and fuel only |
| Worker, vehicle and desk users, supervisors | HR, Fleet, Fleet, Housing respectively | Admin creates managers only |

A signed opportunity creates a `signed_opportunity` record (status `awaiting_contract`); it never creates a client or contract itself. The Operations Manager creates the contract from it, and the API refuses a contract below the gate until a `contract_approval` is `approved`.

### 6.3 Three enforcement layers

1. **Permissions.** A matrix stored as data (`payroll.approve`, `contracts.edit`, …) mapped to roles. Checked in the application service.
   Client and contract ownership is a permission-matrix setting, not code: `clients.edit` and `contracts.edit` are granted to the Operations Manager only, and the Administrator and Group CEO hold the `view` level.
2. **Company scope.** The access check resolves **independently** on the employing company, the contract-owning company and the client (§4). A driver employed by one company but working under a client contract owned by another is handled correctly. The repository layer injects the scope filter into every query so it cannot be forgotten.
3. **Resource scope.** Desk operators see only vehicles homed at their desk; supervisors see only their site; workers see only themselves.

### 6.4 Row-level security as a safety net

- NestJS connects with a **dedicated database role that does not bypass RLS**. (Supabase's service role bypasses RLS, so it is not used for application queries.)
- Each transaction sets `app.user_id` and `app.company_ids` with `SET LOCAL`. RLS policies enforce the same company rules.
- RLS is defence in depth. The application layers remain the primary enforcement.

---

## 7. The engines

Both engines are separate packages with **no imports from NestJS, Supabase, a database client or the filesystem**, no clock, and no randomness. Same input always gives the same output (§9.2: determinism).

### 7.1 Earnings engine (§7.6) — "the highest-risk component"

**Contract**

```ts
type Fils = number; // integer

interface EarningsInput {
  daysInMonth: number;
  standardDays: number;                    // default 26, a parameter not a constant
  base: Fils;
  overtime: Fils;
  segments: { status: string; days: number; accommodationReason?: string }[];
  statusRules: Record<string, {            // from status_rule table
    paid: boolean; orderProducing: boolean;
    foodEligible: boolean; incentiveEligible: boolean;
  }>;
  accommodationEligibleReasons: string[];
  orders: number; pickups: number; dropoffs: number;
  params: {
    foodAllowance: Fils; accommodationMax: Fils;
    monthlyOrderTarget: number;
    incentiveRateAbove: Fils; incentiveRateBelow: Fils;
    marketplace?: {
      pickupTarget: number; dropoffTarget: number;
      pickupBonusRate: Fils; pickupShortfallRate: Fils;
      dropoffBonusRate: Fils; dropoffShortfallRate: Fils;
    };
  };
  deductions: { type: string; label: string; amount: Fils }[];
}

interface EarningsResult {
  dailyRate: Fils;
  paidDays: number; orderProducingDays: number; excessDays: number;
  foodEligibleDays: number; accommodationDays: number; incentiveEligibleDays: number;
  proratedTarget: string;
  basePay: Fils; excessPay: Fils; food: Fils; accommodation: Fils;
  incentive: Fils;                 // signed
  marketplaceBonus: Fils; marketplaceShortfall: Fils;
  gross: Fils; deductionTotal: Fils; deductions: EarningsInput['deductions'];
  net: Fils;
  flags: string[];
}
```

**Formulas (spec §7.6)**

| Component | Rule |
|---|---|
| Daily rate | (base + overtime) ÷ 26 |
| Base pay | (base + overtime) × min(1, paid days ÷ 26). The cap prevents double payment beyond the statutory 26-day threshold. |
| Excess pay | Days above 26 at the daily rate, **only** for order-producing statuses. Leave days earn no excess. |
| Food allowance | Flat monthly amount if any eligible day exists; zero otherwise |
| Accommodation allowance | Monthly maximum prorated by eligible accommodation days ÷ days in month. Eligibility depends on the **reason**: onboarding, between assignments, standby and sick housing qualify; refused work does not. |
| Performance incentive | Variance against a prorated monthly order target, at differentiated rates above and below target, scaled by incentive-eligible days. Probation drivers accrue target proration but earn no payout. |
| Marketplace bonus | For batched contracts: pickup and dropoff counts against a target, with a bonus above and a deduction below |
| Deductions | Traffic fines, COD shortfalls, advances, equipment charges, others |
| Placed labour | A worker with no orders and no vehicle earns base and allowances prorated by attendance days, with **no** order-based components and no driver-specific inputs |

**Non-negotiable requirements (§7.6):**
- All computation in integer fils, shown as KD to three decimals. Bonus rates configured in fils.
- Every component individually visible. A single net figure is not acceptable.
- Target and rate parameters are configuration, never constants.
- Rounding rule: one rule, applied at the end of each component, defined once and tested.

### 7.2 Revenue engine (§7.5)

- **Input:** orders or attendance, the `contract_version` in force **on the transaction date**, its `pricing_model` components and `rate_line` rows, and (for marketplace orders) the batch snapshot stored with the order.
- **Output:** revenue per order or period with a component breakdown and the contract version used.
- Evaluates **primitives**, not contract types (see §4.4). There is no `if (pricingModel === ...)` branching.

### 7.3 How the payroll module calls the earnings engine

1. `PayrollService.generate(periodId)` loads, through repositories: status segments, the assignment and contract version in force on each date, orders, instalments and pay profile.
2. A **mapper** builds one `EarningsInput` per worker. This is the only code that knows both the database and the engine.
3. The pure engine runs.
4. Each entry is saved with its **full input snapshot** and every component column, in one transaction.
5. The **transition flag** is set outside the engine when a worker's month spans more than one contract (§7.7).
6. `approve` moves the period to `closed` and locks it. `reopen` requires a reason and is audited.
7. Regeneration is allowed only while the period is `open`.

### 7.4 Exports (§7.7, §8.3)

- PDF payslips and Excel, **per operating company on that company's letterhead**.
- A structured CSV or JSON file, driver-identified, with the full component breakdown, for the accounting system.
- **One direction, once a month.** Nothing is written back into the platform. The platform is the master for driver, vehicle and document records.

---

## 8. Offline handover sync (§6.2, §7.4)

The handover desk runs 24 hours and must degrade gracefully offline.

- The tablet queues each event locally with a **client-generated event ID**, device time and operator, then sends the queue to `POST /v1/handover-events/batch`. The event ID is the idempotency key, so replays are safe.
- **The server accepts handovers; it never rejects one for being late.** A handover physically happened, so it is stored as an append-only fact. Business conflicts (for example, two desks issued the same pooled car while offline) are flagged `sync_conflict` for a human to resolve. This matches the spec's "detect and surface, don't optimise" approach (§7.3).
- Current vehicle state is **derived** from the latest events, ordered by occurred time. The received time is stored too, so device clock drift is visible.
- **Photos** upload separately through signed upload links. An event may be saved as `photos_pending` and completed when the images arrive, so a failed upload never blocks the desk.
- **Failed inspection flow (§7.4)** runs as one transaction: record the incident against the handover; move the vehicle to *under repair* and out of the available pool; issue a replacement vehicle so the shift does not stop; open a service job; on completion, return the vehicle to the pool.
- A desk device is bound to its desk, and the API returns only vehicles homed there.
- Dedicated bikes need a handover at issue and return only; pooled cars cannot be issued without one (§3.10).

---

## 9. Documents (§5.3a, §7.1a)

- Files live in a **private** Supabase Storage bucket under `{company}/{owner_type}/{owner_id}/{document}/{version}`.
- Upload is three steps: create the record → upload to a signed link → confirm. Confirm validates file type (PDF or image) and size.
- Downloads use short-lived signed links, issued only after the access check. Nothing is public.
- Renewing creates a new `document_version`. The superseded version is **retained, not overwritten**.
- Expiry tiers (default 30 days for civil ID and licence, 60 days for passport, visa and health card) are rows in `document_type`, so they are configurable.
- `document_watchlist` is a **SQL view**, not stored data. It answers "whose documents expire in the next 30 and 60 days, and what is missing entirely."
- **Not in scope:** statutory filings, WPS submission, PIFSS, indemnity, ministry returns (§7.1a).

---

## 10. Imports and exports (§7.11)

- An import is a resource with states: **uploaded → mapped → previewed → validated → committed** (or **failed**).
- Targets: workers, vehicles, orders, deductions, fuel. Each target registers its column schema, validators and match key.
- The server parses CSV and Excel workbooks and stages rows in `import_row` with per-row errors, so preview and validation show real problems before anything is written.
- Commit runs in **one transaction**, requires an idempotency key, and writes audit entries.
- A **dry-run mode** lets the day-one migration of ~260 drivers and their vehicles be rehearsed. The spec states there is no go-live without this.
- Every list endpoint supports a matching export.

---

## 11. Reporting (§7.8)

Reports are read-only SQL views over the same tables. At ~1,500–3,000 orders a month, live views are sufficient, with no separate analytics store.

Minimum set: daily productivity with comparison windows; vehicle utilisation by vehicle, desk, location and ownership type; fuel consumption with anomaly flagging; margin per worker, client, vehicle and contract **net of housing and transport cost per head**; housing occupancy and vacancy; attendance summary per site, client and month; seat-fill, bench and pipeline in seats (P1); document expiry watchlist; client invoice reconciliation.

P1 additions: group dashboard, daily and monthly P&L, vehicle total cost of ownership by ownership type, marketplace operations dashboard, audit log viewer.

---

## 12. Testing and quality gates (§9, §10.2)

| Layer | What is tested |
|---|---|
| **Engine packages** | The 70 acceptance scenarios as data fixtures (inputs and expected outputs), run on every PR. A determinism test. Boundary cases (exactly at target, partial-month joiners and leavers, contract versioning across a period boundary, cross-company assignment resolution, batch changes mid-month by fallback and explicit override). |
| **Golden test** | The April 2026 payroll for 46 drivers: the engine must reproduce the agreed reference figures **within 0.001 KD on gross and net** (§9.1). Matched exactly in fils. |
| **Database** | Integration tests against a real local Postgres with all migrations applied: closed-period lock, audit immutability, contract-version immutability, duplicate handover rejection. |
| **API (e2e)** | Role × endpoint access matrix; cross-company denial; stale-write `412`; idempotent replay; the full payroll generate → approve → reopen flow. |
| **Contract** | OpenAPI snapshot test; frontends generate typed clients from it. |
| **Handover** | Timed against real desk staff, target **under 60 seconds** (§9.3). A payment milestone, validated by ITHC's own staff. |

**Process (§10.2):** repository in ITHC's own GitHub organisation from the first commit; protected main branch; all changes via pull request with review; no PR over roughly 400 changed lines without prior agreement; CI runs tests, type checking and linting on every PR and a failing build cannot merge; descriptive commit messages and a plain-English changelog per milestone.

**Independent audit (§10.3):** at three points — after the data model and architecture are established, at mid-build, and before go-live. Critical and high findings are remediated before the milestone is accepted.

---

## 13. Repository, environments and operations

### 13.1 Repository layout

```text
backend/
├── apps/
│   └── api/                       NestJS
│       └── src/modules/<context>/{controller,service,domain,repository}
├── packages/
│   ├── earnings-engine/           pure, no framework or database imports
│   ├── revenue-engine/            pure, no framework or database imports
│   └── shared-types/              generated API types, money and date helpers
├── db/
│   ├── migrations/                forward-only SQL: tables, triggers, RLS, views
│   └── seed/                      config rows: statuses, document types, thresholds
└── docs/                          this document, schema docs, ADRs, runbooks, operator guide
```

SQL migrations are the source of truth. Data access uses a typed SQL builder (for example Kysely) generated from the database schema, not a heavy ORM; this choice is recorded in an architecture decision record.

### 13.2 Environments

| Environment | Purpose |
|---|---|
| **Local** | Supabase in Docker; any developer can run the project from a clean machine |
| **Staging** | Milestone acceptance on a **working demonstration in ITHC's own staging environment** (§10.7) |
| **Production** | Live |

### 13.3 Operations

- Infrastructure and third-party accounts (hosting, database, domain, error monitoring, analytics) are **registered in ITHC's name from the outset**. The vendor is granted access and holds no ownership (§10.5).
- The API runs as a container. Sentry for errors; structured logs and Grafana dashboards (§8.1).
- A health endpoint supports the 24-hour handover desk.
- Migrations follow expand-then-contract so a deployment never breaks tablets that are mid-shift.
- Backups use point-in-time recovery. Secrets live in the environment or a secret manager, never in the repository.
- **Documentation is a paid deliverable (§10.4):** README verified by a third party running the project from a clean machine, schema documentation kept current, API docs generated from code, architecture decision records, runbooks (deployment, rollback, recovery) and a plain-English operator guide for the Operations Manager.
- **Open-source declaration (§8.1):** every foundation, template and significant library is listed with its licence and maintenance implications before contract signature.

---

## 14. Phasing and build order

### 14.1 Spec phases (§10.1)

- **Phase 1, operational core:** workers with roles; labour placements and attendance; housing; locations and multiple handover desks; vehicles with ownership type, assignment mode and costs; time-bounded assignments with overlap detection; handover events, inspections, incidents, service; order capture; the configurable revenue and earnings engines including advances and instalment deductions; payroll run with transition flag and export; stores and zones; data import and export; user administration; one operational dashboard.
- **P1:** commercial pipeline, seat-fill and bench; document control and alerting; cash collection; marketplace performance ingestion and watchlist; offboarding; payroll configuration screen; audit log UI; group dashboard, P&L and TCO; tap-to-WhatsApp.
- **P2 (recorded, not built):** GPS and live tracking, notification centre, heatmaps, Keeta VDA suite, assets beyond vehicles, AI-assisted import, recruitment analytics and others.

### 14.2 Suggested build order

1. **Foundations:** migrations, CI, identity and access, organisation, audit.
2. **Engines first, test-first:** `earnings-engine` and `revenue-engine`, against the 70 scenarios and the April 2026 golden test, before any screen depends on them.
3. **Workforce, assignments, commercial and orders.**
4. **Payroll and revenue modules, then exports.**
5. **Fleet and handover** (including offline sync), housing, imports and reporting.
6. **P1 modules.**

The handover interface prototype is a standalone early milestone, tested by ITHC's desk staff **before** backend development of that module begins (§6.2, §10.7).

---

## 15. Spec traceability

| Spec requirement | Where addressed |
|---|---|
| §0 Three decimals, fils, no 2-decimal rounding | §3.3, §4.1, §5.1, §7.1 |
| §3.1 Heterogeneous vehicle ownership, comparable cost | §4.2 `vehicle`, `vehicle_cost_schedule` |
| §3.2 Handover desk | §4.2, §8 |
| §3.3 Shared vehicles, time-bounded assignment, overlap detection | §4.2, §4.3 |
| §3.4 Config-driven contracts, no code change | §4.4, §7.2 |
| §3.5 Date-ranged assignments; closed periods unchanged | §4.3 |
| §3.6 Worker not Driver; roles; zero-order worker | §4.2, §7.1 |
| §3.7 Housing occupancy ledger | §4.2 |
| §3.8 Location first-class | §4.2 |
| §3.9 Transport attributable to labour contract | §4.2 `transport_route` |
| §3.10 Assignment mode by vehicle type | §4.3, §8 |
| §4 Roles; multi-company access, three-way check | §6 |
| §5 Domain model | §4.2 |
| §5.5 Order shape per model; period state machine; audit | §4.2, §4.3 |
| §6.2 Handover: offline, 60 seconds, photos, multi-desk | §8, §12 |
| §7.1 Worker lifecycle, offboarding | §4.2 |
| §7.1a Document control | §9 |
| §7.1b Labour placements and attendance | §4.2 |
| §7.1c Housing management | §4.2, §11 |
| §7.2 Vehicle and handover; utilisation | §4.2, §11 |
| §7.3 Detect and display conflicts, no auto-optimisation | §4.3, §1.2 |
| §7.4 Incident and replacement flow | §8 |
| §7.5 Revenue engine incl. batch snapshot and manual override | §4.4, §7.2 |
| §7.6 Earnings engine, pure and independently testable | §7.1, §12 |
| §7.7 Payroll run, reopen with reason, letterhead exports | §7.3, §7.4 |
| §7.8 Reporting | §11 |
| §7.11 Import and export | §10 |
| §7.12 Administration | §6.2 |
| §7.14 Pipeline, seat-fill, bench, four rules | §4.2 |
| §8.1 Stack; declare open-source foundations | §1, §13.3 |
| §8.2 Non-functional (users, volume, availability, locking, timezone) | §3.3, §5.1, §8 |
| §8.3 One-way export to accounting; platform is master | §7.4 |
| §8.4 Order intake | §1.1 D4 |
| §9 Acceptance criteria | §12 |
| §10 Delivery and governance | §12, §13, §14 |

---

## 16. Open items and risks

| # | Item | Spec | Effect on the backend |
|---|---|---|---|
| 1 | **Data residency** to be confirmed by the client | §8.2 | Fixes the Supabase region. Must be decided before production. |
| 2 | **Arabic and RTL in Phase 1?** The vendor must confirm. | §6.2, §8.2 | Small: stable error codes, a language preference per user, optional Arabic name fields. |
| 3 | **April 2026 reconciliation dataset and the 70 scenarios** | §9, §12 App. A, B | Required before the earnings engine can be accepted. Known divergences (an accommodation allowance defect and a rest-day counting discrepancy) are resolved by ITHC into one agreed reference set first. |
| 4 | **Talabat and Americana rate schedules** | §12 App. E, F | Needed to confirm the calculation-primitive library is complete (§4.4). |
| 5 | **Reference data model (29 entities)** | §12 App. C | The table set in §4.2 must be reconciled against it before the schema is frozen. |
| 6 | **Attendance capture where ITHC has no staff on site** | §11 #11, §7.1b | The API supports a supervisor or a restricted client contact. A site with neither has no solution yet. |
| 7 | **Shift intake mechanism** | §7.13 | Not in Phase 1. Schedules are entered manually or by CSV. AI extraction would be a separately priced P1 option. |
| 8 | **Open-source foundation or template declaration** | §8.1 | Every library and licence to be listed before contract signature. |
| 9 | **Primitive-library boundary** | §3.4 | Adding a new *kind of calculation* needs code. Compositions of existing primitives do not. Stated openly so it is not mistaken for full "no-code". |

### Risks

| Risk | Mitigation |
|---|---|
| Rounding differences versus the manual payroll | One documented rounding rule; golden test against the April 2026 data; tolerance is 0.001 KD (§9.1). |
| Handover desk interface designed badly (the spec flags this as the highest-risk interface) | Clickable prototype tested by real desk staff before backend work; timed acceptance (§6.2, §9.3). |
| Cross-company data leak | Three independent scope checks plus RLS; dedicated test matrix. |
| Silent overwrite between two operators | Mandatory `If-Match` on every write. |
| Vendor lock-in or lost ownership | ITHC-owned accounts and repository from day one; IP assignment (§10.5). |
