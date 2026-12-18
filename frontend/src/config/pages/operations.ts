import { r, type Role } from "../types";

export const operations: Role = {
  slug: "operations",
  title: "Operations Manager (COO)",
  count: "1 user",
  use: "Daily driver of the system. Orders, payroll runs, driver records, client contracts.",
  layout: "desktop",
  pages: [
    {
      slug: "orders",
      title: "Order Entry",
      summary: "Grid-style order entry with per-client sheets.",
      ref: "§5.5, §6.1, §8.4",
      phase: "phase1",
      requirements: [
        r(
          "Dense, tabular, keyboard-efficient; judged against Excel for speed of entry",
          "§6.1",
        ),
        r("Grid-style order entry with per-client sheets", "§6.1"),
        r(
          "Order shape differs by pricing model: store-based carries an order count",
          "§5.5",
        ),
        r(
          "Marketplace-batched orders carry separate pickup and dropoff counts",
          "§5.5",
        ),
        r(
          "Modelled as a discriminated type, not one table with nullable columns",
          "§5.5",
        ),
        r("Order capture in Phase 1", "§10.1"),
        r("Spreadsheet import path for historical orders", "§8.4, §7.11"),
        r("Optimistic locking on edit", "§8.2"),
      ],
      future: [
        "API integration with client platforms (intake mechanism to be confirmed)",
        "Shift intake from WhatsApp images via AI extraction",
      ],
      shell: {
        columns: [
          "Date",
          "Driver",
          "Client",
          "Store / Zone",
          "Orders",
          "Pickups",
          "Dropoffs",
        ],
        actions: ["Select client sheet", "Import", "Export"],
      },
    },
    {
      slug: "workers",
      title: "Workers",
      summary: "Full lifecycle for every worker regardless of role.",
      ref: "§3.6, §5.2, §7.1",
      phase: "phase1",
      requirements: [
        r(
          "Core person entity is Worker with one or more roles (driver, picker, security, barista...)",
          "§3.6, §5.2",
        ),
        r("Onboarding wizard", "§7.1"),
        r(
          "Identity fields (nationality, passport, civil ID, visa, health card) optional at creation",
          "§5.2",
        ),
        r(
          "Driver-role extras: licence, vehicle type qualification, platform rider IDs",
          "§5.2, §7.1",
        ),
        r(
          "Date-ranged status timeline; statuses additive within a month",
          "§5.2",
        ),
        r(
          "Eleven-state status lifecycle (active, training, probation, accommodation, sick leave, annual leave, inactive...)",
          "§5.2",
        ),
        r("Compensation parameters", "§7.1"),
        r(
          "Assignment and placement history, substitution handling",
          "§7.1, §5.2",
        ),
        r(
          "A worker with zero orders and zero vehicle is valid without special-casing",
          "§3.6",
        ),
        r(
          "Company-scoped; employing company and contract-owning company recorded separately",
          "§4, §5.2",
        ),
      ],
      future: [
        "Tap-to-WhatsApp from any driver record",
        "Offboarding workflow",
      ],
      shell: {
        columns: [
          "Name",
          "Roles",
          "Employing company",
          "Current status",
          "Client / Placement",
        ],
        actions: ["Onboard worker", "Import", "Export"],
      },
    },
    {
      slug: "assignments",
      title: "Assignments",
      summary: "Date-ranged driver-client and driver-vehicle assignments.",
      ref: "§3.3, §3.5, §5.2",
      phase: "phase1",
      requirements: [
        r(
          "Driver-vehicle relationship is a time-bounded record, never a foreign key",
          "§3.3",
        ),
        r("Many-to-many; vehicles can be shared between drivers", "§3.3, §5.3"),
        r("Inclusive end dates", "§3.5"),
        r(
          "Payroll and revenue resolve the assignment in effect on the transaction date",
          "§3.5",
        ),
        r(
          "Retroactive corrections must not silently alter closed payroll periods",
          "§3.5",
        ),
        r(
          "DriverClientAssignment records the contract-owning company explicitly",
          "§5.2",
        ),
        r(
          "Supports substitution (one driver covering another's route)",
          "§5.2",
        ),
        r("Audit log on every assignment mutation", "§5.5"),
        r(
          "Built to support cross-company arrangements if a second company is added; ITHC is the only company today",
          "§4, decision",
        ),
      ],
      future: [],
      shell: {
        columns: [
          "Worker",
          "Client",
          "Vehicle",
          "From",
          "To (inclusive)",
          "Contract-owning company",
        ],
        actions: ["New assignment"],
      },
    },
    {
      slug: "schedule",
      title: "Shift Schedule",
      summary:
        "Visual schedule that detects and displays overlapping assignments.",
      ref: "§7.3",
      phase: "phase1",
      requirements: [
        r("Assign drivers to shifts and vehicles", "§7.3"),
        r(
          "Detect and display overlapping assignments in a visual schedule",
          "§7.3",
        ),
        r("Surface conflicts; resolution is a human decision", "§3.3, §7.3"),
        r("Planned and actual shift times (DriverShift)", "§5.5"),
        r("Do not build automated schedule optimisation in Phase 1", "§7.3"),
      ],
      future: [
        "Shift management beyond conflict display (P2)",
        "Hourly platform APIs (P2)",
      ],
      shell: {
        columns: [
          "Vehicle / Driver",
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri",
          "Sat",
          "Sun",
        ],
        actions: ["Week view"],
      },
    },
    {
      slug: "clients",
      title: "Clients",
      summary: "Add and edit the customer platforms and brands ITHC serves.",
      ref: "§5.4",
      phase: "phase1",
      requirements: [
        r(
          "Add, edit and deactivate clients (Americana, Talabat, Keeta and others)",
          "§5.4, decision",
        ),
        r("Client carries the legal entity name used for invoicing", "§5.4"),
        r(
          "Contracts and rates for a client are created on Clients & Contracts; a contract can only be created for an existing client",
          "decision",
        ),
        r(
          "Stores and zones are linked to a client where the client model needs them",
          "§5.5",
        ),
        r("Audit log on every client change", "§5.5"),
        r("Optimistic locking", "§8.2"),
        r("Each client shows its contracts and their versions", "§5.4"),
      ],
      future: [],
      shell: {
        columns: ["Client", "Legal entity", "Type", "Contracts", "Status"],
        actions: ["Add client"],
      },
    },
    {
      slug: "contracts",
      title: "Client Contracts",
      summary: "The configuration heart of the system. Date-versioned.",
      ref: "§3.4, §5.4",
      phase: "phase1",
      requirements: [
        r(
          "Revenue and earnings engines are configuration-driven, not hard-coded per contract type",
          "§3.4",
        ),
        r(
          "An administrator can add a contract type or change a rate through the UI, with no code change",
          "§3.4",
        ),
        r(
          "Contract types: order-based, fixed labour-only, hourly, bulk / single-pickup, plus Talabat batched and Keeta VDA",
          "§3.4",
        ),
        r(
          "Date-versioned: a rate change creates a new version, never edits the existing one",
          "§5.4",
        ),
        r(
          "Historical transactions price against the version in force on the transaction date",
          "§5.4, §7.5",
        ),
        r("Client carries legal entity name for invoicing", "§5.4"),
        r("Contract-owning company recorded", "§4"),
        r("Volume floor / minimum seat count on the contract", "§7.14"),
        r("Audit log on every contract mutation", "§5.5"),
        r("Optimistic locking", "§8.2"),
      ],
      future: [
        "Opportunity converts into a contract on signature",
        "Keeta VDA suite (P2)",
      ],
      shell: {
        columns: [
          "Client",
          "Company",
          "Type",
          "Version",
          "Effective from",
          "Status",
        ],
        actions: ["New contract", "New version"],
      },
    },
    {
      slug: "revenue",
      title: "Revenue Engine",
      summary: "What each client owes, per order or per period.",
      ref: "§7.5",
      phase: "phase1",
      requirements: [
        r(
          "Computed against the contract version in force on the transaction date",
          "§7.5",
        ),
        r("Per-order flat rate varying by vehicle type", "§7.5"),
        r(
          "Fixed monthly labour charge per placed worker, prorated by attendance",
          "§7.5",
        ),
        r("Hourly charge driven by attendance hours", "§7.5"),
        r("Bulk / volume-based charge", "§7.5"),
        r(
          "Marketplace-batched pricing where rate varies by performance band",
          "§7.5",
        ),
        r(
          "Talabat: administrative fee + operational fee + achievement fee by batch; car and bike rates differ",
          "§7.5",
        ),
        r(
          "Batch snapshotted at order time so later changes do not alter history",
          "§7.5",
        ),
        r(
          "Manual batch override with mandatory reason, logged to audit",
          "§7.5",
        ),
        r("KD three decimals; rates in fils", "§0, §7.6"),
        r("Client invoice reconciliation", "§7.8"),
      ],
      future: ["Automated batch scoring that proposes batch changes"],
      shell: {
        kpis: ["Revenue this month", "Unreconciled", "Overrides this month"],
        columns: [
          "Client",
          "Contract version",
          "Period",
          "Revenue (KD)",
          "Status",
        ],
        actions: ["Override batch", "Reconcile"],
      },
    },
    {
      slug: "payroll",
      title: "Payroll Run",
      summary: "Generate, review, adjust deductions, approve (lock), export.",
      ref: "§7.6, §7.7",
      phase: "phase1",
      requirements: [
        r(
          "Generate a period; review per-driver entries; adjust deductions inline; approve (locks); export",
          "§7.7",
        ),
        r("PayrollPeriod state machine: not generated → open → closed", "§5.5"),
        r(
          "Controlled reopen with a mandatory reason and full audit trail",
          "§5.5, §7.7",
        ),
        r("Daily rate = (base salary + overtime component) ÷ 26", "§7.6"),
        r("Base pay = (base + overtime) × min(1, paid_days ÷ 26)", "§7.6"),
        r(
          "Excess pay for days above 26 at daily rate, order-producing statuses only",
          "§7.6",
        ),
        r("Food allowance: flat monthly, if any eligible day exists", "§7.6"),
        r(
          "Accommodation living allowance prorated by eligible accommodation days",
          "§7.6",
        ),
        r(
          "Performance incentive against prorated order target; probation earns no payout",
          "§7.6",
        ),
        r(
          "Marketplace bonus on pickup and dropoff counts with bonus and deduction",
          "§7.6",
        ),
        r(
          "Deductions: traffic fines, COD shortfalls, advances, equipment, other",
          "§7.6",
        ),
        r(
          "Every component individually visible on payroll screen and payslip",
          "§7.6",
        ),
        r(
          "All monetary computation to three decimals; within 0.001 KD of reference figures",
          "§7.6, §9.1",
        ),
        r(
          "Engine is pure and independently testable, separate from UI and database",
          "§7.6",
        ),
        r(
          "Targets and rates are contract and driver configuration, never constants",
          "§7.6",
        ),
        r(
          "Placed labour: base and allowances prorated by attendance, no order-based components",
          "§7.6",
        ),
        r(
          "Transition indicator for drivers whose client or contract changed in the period",
          "§7.7",
        ),
        r("Export PDF payslips and Excel on the company letterhead", "§7.7"),
        r(
          "Structured CSV/JSON export, driver-identified, with full component breakdown (to the accounting system)",
          "§8.3",
        ),
        r(
          "No payment disbursement, WPS, PIFSS or indemnity calculation",
          "§2, §10.1",
        ),
      ],
      future: [
        "Payroll configuration screen for deduction, bonus and allowance types",
      ],
      shell: {
        kpis: ["Period status", "Drivers in run", "Gross (KD)", "Net (KD)"],
        columns: [
          "Driver",
          "Base",
          "Excess",
          "Food",
          "Accommodation",
          "Incentive",
          "Bonus",
          "Deductions",
          "Net (KD)",
          "Transition",
        ],
        actions: [
          "Generate",
          "Approve & lock",
          "Reopen",
          "Export payslips",
          "Export Excel",
        ],
      },
    },
    {
      slug: "advances",
      title: "Advances & Deductions",
      summary: "Advances with repayment schedules and instalment deductions.",
      ref: "§5.2",
      phase: "phase1",
      requirements: [
        r("Advance lifecycle: issued → repaying → settled", "§5.2"),
        r("Repayments generated automatically as payroll deductions", "§5.2"),
        r(
          "Traffic fines support multi-month instalments (e.g. 60 KD at 20 KD over three periods)",
          "§5.2",
        ),
        r(
          "Deduction types: traffic fine, COD shortfall, equipment, advance repayment, other",
          "§5.2",
        ),
        r("Deduction import from spreadsheet", "§7.11"),
        r("Audit trail on mutations", "§5.5"),
      ],
      future: [],
      shell: {
        columns: [
          "Worker",
          "Type",
          "Total (KD)",
          "Per period (KD)",
          "Remaining (KD)",
          "Status",
        ],
        actions: ["New advance", "New deduction", "Import"],
      },
    },
    {
      slug: "vehicles",
      title: "Vehicles",
      summary:
        "Vehicle register with ownership type, assignment mode and cost schedule.",
      ref: "§3.1, §3.10, §5.3, §7.2",
      phase: "phase1",
      requirements: [
        r("Registration, type (car / bike / transport)", "§5.3"),
        r(
          "ownership_type: rented / cash / financed with an associated cost schedule",
          "§3.1",
        ),
        r("assignment_mode: pooled / dedicated / transport", "§3.10"),
        r("Home location (a first-class Location)", "§3.8"),
        r("Current status: in service / under repair / off fleet", "§5.3"),
        r(
          "Cost per vehicle per month comparable across ownership types",
          "§3.1",
        ),
        r(
          "Vehicle documents: registration, insurance, inspection certificate with expiry alerts",
          "§7.1a",
        ),
        r(
          "Import vehicles from spreadsheet; 260 drivers and their vehicles migrated on day one",
          "§7.11",
        ),
        r(
          "Fuel transactions linked to vehicle and handover event where possible",
          "§5.3",
        ),
      ],
      future: ["Assets beyond vehicles (SIMs, lockers, devices) (P2)"],
      shell: {
        columns: [
          "Registration",
          "Type",
          "Ownership",
          "Assignment mode",
          "Home location",
          "Status",
        ],
        actions: ["Add vehicle", "Import", "Export"],
      },
    },
    {
      slug: "locations",
      title: "Locations & Handover Desks",
      summary: "Location is a first-class entity.",
      ref: "§3.8, §5.3",
      phase: "phase1",
      requirements: [
        r(
          "Housing units, client placement sites, operating buildings and handover desks are all Locations",
          "§3.8",
        ),
        r("Typed and addressable; has cost where applicable", "§5.3"),
        r(
          "A HandoverDesk belongs to a Location, has operators and holds pooled vehicles homed there",
          "§5.3, §7.2",
        ),
        r(
          "Adding a building means adding a location record and a desk, nothing else",
          "§3.8",
        ),
        r("Each operator sees only the vehicles homed at their desk", "§6.2"),
      ],
      future: [],
      shell: {
        columns: [
          "Location",
          "Type",
          "Address",
          "Desk",
          "Operators",
          "Vehicles homed",
        ],
        actions: ["Add location", "Add desk"],
      },
    },
    {
      slug: "stores",
      title: "Stores & Zones",
      summary: "Collection and delivery geography for store-based clients.",
      ref: "§5.5, §10.1",
      phase: "phase1",
      requirements: [
        r("Minimal create / edit / list in Phase 1", "§5.5"),
        r(
          "Drivers are scheduled against stores for store-based clients",
          "§5.5",
        ),
        r("A store belongs to a client and sits in a zone", "§5.5"),
        r(
          "Stores and zones are used by order entry and the schedule",
          "§5.5, §6.1",
        ),
        r("Audit log on changes", "§5.5"),
      ],
      future: [],
      shell: {
        columns: ["Store / Zone", "Client", "Area", "Status"],
        actions: ["Add store", "Add zone"],
      },
    },
    {
      slug: "transport",
      title: "Shared Transport Routes",
      summary: "Scheduled routes between housing and placement sites.",
      ref: "§3.9, §5.3, §7.2",
      phase: "phase1",
      requirements: [
        r(
          "TransportRoute between a housing location and a placement site",
          "§5.3",
        ),
        r("Vehicle, driver, schedule and cost", "§7.2"),
        r(
          "Route cost attributed to the labour contract it serves",
          "§3.9, §7.2",
        ),
        r("Transport vehicles assigned to a route, not a worker", "§3.10"),
        r("Labour-supply margin is net of transport and housing", "§3.9"),
      ],
      future: [],
      shell: {
        columns: [
          "Route",
          "From",
          "To",
          "Vehicle",
          "Driver",
          "Cost (KD)",
          "Contract",
        ],
        actions: ["Add route"],
      },
    },
    {
      slug: "fuel",
      title: "Fuel",
      summary: "Fuel purchases and consumption.",
      ref: "§5.3, §7.8",
      phase: "phase1",
      requirements: [
        r(
          "FuelTransaction: fuel purchase or fill linked to vehicle and handover event",
          "§5.3",
        ),
        r("Import fuel from spreadsheet", "§7.11"),
        r("Fuel consumption per vehicle with anomaly flagging", "§7.8"),
        r("Fuel is a Cost attributable to a vehicle", "§5.3"),
      ],
      future: [],
      shell: {
        columns: [
          "Date",
          "Vehicle",
          "Driver",
          "Litres",
          "Cost (KD)",
          "Handover event",
        ],
        actions: ["Import"],
      },
    },
    {
      slug: "imports",
      title: "Data Import & Export",
      summary: "A reusable import primitive. No go-live without it.",
      ref: "§7.11",
      phase: "phase1",
      requirements: [
        r(
          "Upload spreadsheet or CSV → map columns → preview → validate → commit",
          "§7.11",
        ),
        r(
          "Operations imports orders, deductions and fuel; drivers and vehicles are loaded once by Admin's Go-Live Import, then maintained by HR and Fleet",
          "§7.11, decision",
        ),
        r(
          "260 drivers and their vehicles must be migrated on day one, through the Admin Go-Live Import",
          "§7.11",
        ),
        r(
          "Operations Manager's existing workbook format is the first target",
          "§7.11",
        ),
        r("Matching export for every list screen", "§7.11"),
      ],
      future: ["AI-assisted import and schedule extraction (P2)"],
      shell: {
        columns: ["Step", "Status"],
        actions: [
          "Upload file",
          "Map columns",
          "Preview",
          "Validate",
          "Commit",
        ],
      },
    },
    {
      slug: "reports",
      title: "Reports",
      summary: "Minimum viable report set.",
      ref: "§7.8",
      phase: "phase1",
      requirements: [
        r("Daily productivity by driver with comparison windows", "§7.8"),
        r("Vehicle utilisation by vehicle and by ownership type", "§7.8"),
        r("Fuel consumption per vehicle with anomaly flagging", "§7.8"),
        r(
          "Margin per worker, client, vehicle, contract (net of housing and transport per head)",
          "§7.8",
        ),
        r("Housing occupancy and vacancy by property", "§7.8"),
        r("Attendance summary per placement site, client, month", "§7.8"),
        r("Document expiry and compliance watchlist", "§7.8"),
        r("Client invoice reconciliation", "§7.8"),
      ],
      future: [
        "Seat-fill, bench size and cost, pipeline in seats (P1)",
        "Driver rankings; day-of-week and week-over-week trends (P1)",
      ],
      shell: { columns: ["Report", "Scope", "Period", "Actions"] },
    },
    {
      slug: "performance",
      title: "Marketplace Performance",
      summary: "Performance bands driving marketplace revenue.",
      ref: "§7.9",
      phase: "phase1",
      requirements: [
        r(
          "Manual entry and override of a driver's performance batch with mandatory reason",
          "§7.5, §7.9",
        ),
        r("Override logged to audit trail", "§7.5"),
        r(
          "Weekly performance sheet ingestion, joined on platform rider ID",
          "§7.9",
          "p1",
        ),
        r(
          "Multi-criteria scoring rule proposing batch changes: acceptance, actual vs planned hours, utilisation, late-login, special-hours coverage",
          "§7.9",
          "p1",
        ),
        r(
          "Batch defence watchlist for drivers at risk of demotion",
          "§7.9",
          "p1",
        ),
        r(
          "SpecialHoursSchedule entity for the platform's peak-hour blocks",
          "§7.9",
          "p1",
        ),
      ],
      future: ["Automated scoring", "Batch defence watchlist"],
      shell: {
        columns: [
          "Driver",
          "Rider ID",
          "Current batch",
          "Score",
          "Override reason",
        ],
        actions: ["Override batch"],
      },
    },
    {
      slug: "cash",
      title: "Cash Collection",
      summary: "Cash-on-delivery collected and handed over.",
      ref: "§5.4, §7.10",
      phase: "p1",
      requirements: [
        r("Amount collected per driver per day", "§7.10", "p1"),
        r("Amount handed over and resulting shortfall", "§7.10", "p1"),
        r("Shortfall flows to payroll as a deduction", "§7.10", "p1"),
        r("Per-platform breakdown", "§7.10", "p1"),
      ],
      future: [],
      shell: {
        columns: [
          "Date",
          "Driver",
          "Platform",
          "Collected (KD)",
          "Handed over (KD)",
          "Shortfall (KD)",
        ],
      },
    },
    {
      slug: "payroll-config",
      title: "Payroll Configuration",
      summary: "Deduction types, bonus types and allowance defaults.",
      ref: "§7.7 (P1)",
      phase: "p1",
      requirements: [
        r("Administration screen for deduction types", "§7.7", "p1"),
        r("Administration screen for bonus types", "§7.7", "p1"),
        r("Allowance defaults", "§7.7", "p1"),
        r("New categories do not need a code change", "§7.7", "p1"),
      ],
      future: [],
      shell: {
        columns: ["Category", "Type", "Default (KD)"],
        actions: ["Add deduction type", "Add bonus type", "Add allowance"],
      },
    },
    {
      slug: "offboarding",
      title: "Offboarding",
      summary: "A driver leaving the company.",
      ref: "§7.1 (P1)",
      phase: "p1",
      requirements: [
        r("Final status segment", "§7.1", "p1"),
        r(
          "Final payroll settlement including outstanding advances and deductions",
          "§7.1",
          "p1",
        ),
        r(
          "Vehicle and equipment return confirmed via a closing handover event",
          "§7.1",
          "p1",
        ),
        r("Document return checklist", "§7.1", "p1"),
      ],
      future: [],
      shell: {
        columns: [
          "Worker",
          "Last day",
          "Settlement",
          "Vehicle returned",
          "Documents returned",
        ],
      },
    },
  ],
};
