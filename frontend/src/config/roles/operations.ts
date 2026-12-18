import { notificationsPage, pick, ROLES_DOC } from "../library";
import { r, type Role } from "../types";

/**
 * Operations Manager (COO). One role covering what the spec §4 gives a single person:
 * order entry, payroll runs, driver records, client contracts, revenue and reconciliation.
 * Formerly three roles (Operations, Payroll Manager, Finance / Commercial Manager).
 */
export const operations: Role = {
  slug: "operations",
  title: "Operations Manager",
  count: "1 user",
  use: "Runs the business day to day: orders, assignments, payroll, clients and their contracts, revenue, reconciliation and cash, reports and marketplace performance.",
  layout: "desktop",
  pages: [
    {
      slug: "home",
      title: "Home — Operations Dashboard",
      summary: "Daily view for the Operations Manager.",
      ref: "§6.1, §7.8",
      phase: "phase1",
      requirements: [
        r("Order entry status", "§6.1"),
        r("Payroll period state (not generated, open, closed)", "§5.5"),
        r(
          "Drivers in transition (client or contract changed this period)",
          "§7.7",
        ),
        r("Schedule conflicts (overlapping assignments)", "§7.3"),
        r("Expiring documents", "§7.1a"),
        r("Fuel anomalies", "§7.8"),
        r("Client invoice reconciliation status", "§7.8"),
      ],
      future: [],
      shell: {
        kpis: [
          "Orders today",
          "Payroll period",
          "Schedule conflicts",
          "Fuel anomalies",
        ],
      },
    },
    pick("operations", "orders", {
      extraFuture: ["Hourly platform APIs (P2)"],
      extra: [
        r(
          "Order intake mechanism (manual grid, import or API) to be confirmed",
          "§8.4, §7.13",
        ),
      ],
    }),
    pick("operations", "assignments", {
      extra: [
        r(
          "Edits driver-to-client assignments; worker-to-vehicle assignments are edited by the Fleet Manager",
          ROLES_DOC,
        ),
        r("A blocked worker cannot be given assignments or tasks", "decision"),
      ],
    }),
    pick("operations", "schedule", {
      extraFuture: [
        "Shift recommendation (P2)",
        "AI-assisted schedule extraction (P2)",
      ],
    }),
    pick("operations", "stores"),
    pick("operations", "imports", {
      extraFuture: ["AI-assisted import (P2)", "Hourly platform APIs (P2)"],
    }),
    pick("operations", "reports", {
      extraFuture: ["Heatmaps (P2)"],
      extra: [
        r("Driver rankings", "§7.8", "p1"),
        r("Day-of-week and week-over-week trend views", "§7.8", "p1"),
      ],
    }),
    pick("operations", "performance", {
      extraFuture: ["Keeta VDA suite (P2)"],
      extra: [
        r(
          "Marketplace operations dashboard: batch distribution, pace against target, KPI alerts",
          "§7.8",
          "p1",
        ),
      ],
    }),
    pick("operations", "workers", { readOnlyBy: "HR / Workforce Manager" }),

    // ---- Payroll (formerly the Payroll Manager role) ----
    {
      slug: "payroll-overview",
      title: "Payroll Overview",
      summary:
        "Draft content; the roles doc defines no dashboard for this area.",
      ref: "§7.6, §7.7",
      phase: "phase1",
      draft: true,
      requirements: [
        r("Current period state (not generated, open, closed)", "§5.5"),
        r("Drivers in transition this period", "§7.7"),
        r("Advances repaying and instalment deductions due", "§5.2"),
        r("Gross and net for the period, in KD to three decimals", "§7.6"),
        r("Periods reopened, with reasons", "§7.7"),
      ],
      future: [],
      shell: {
        kpis: ["Period status", "Drivers in run", "In transition", "Net (KD)"],
      },
    },
    pick("operations", "payroll"),
    pick("operations", "advances"),
    {
      slug: "pay-parameters",
      title: "Pay Parameters",
      summary: "Rates and targets per driver and per contract.",
      ref: "§7.6",
      phase: "phase1",
      requirements: [
        r(
          "Target and rate parameters are contract and driver configuration, never constants in code",
          "§7.6",
        ),
        r(
          "Base salary, overtime component, food allowance, accommodation allowance, incentive rates and targets",
          "§7.6",
        ),
        r("Bonus rates entered in fils", "§0, §7.6"),
        r(
          "Only the Operations Manager enters and edits these values; HR does not enter pay parameters at onboarding",
          "decision",
        ),
        r("Every change recorded in the audit log with a reason", "§5.5"),
        r("Retroactive changes do not alter closed payroll periods", "§3.5"),
      ],
      future: [],
      shell: {
        columns: [
          "Worker",
          "Base (KD)",
          "Overtime (KD)",
          "Food (KD)",
          "Accommodation (KD)",
          "Target",
          "Effective from",
        ],
        actions: ["Edit parameters"],
      },
    },
    pick("operations", "payroll-config"),

    // ---- Commercial and finance (formerly the Finance / Commercial Manager role) ----
    {
      slug: "commercial-overview",
      title: "Commercial Overview",
      summary:
        "Draft content; the roles doc defines no dashboard for this area.",
      ref: "§7.5, §7.10",
      phase: "phase1",
      draft: true,
      requirements: [
        r("Revenue this month per client and contract", "§7.5"),
        r("Unreconciled client invoices", "§7.8"),
        r("Cash collection shortfalls", "§7.10"),
        r("Signed opportunities waiting for a contract", "§7.14"),
        r("Contracts ending soon", "§7.14"),
        r("Approvals waiting with the CEO", "decision"),
      ],
      future: [],
      shell: {
        kpis: [
          "Revenue (KD)",
          "Unreconciled",
          "Shortfalls (KD)",
          "Signed, no contract",
        ],
      },
    },
    pick("operations", "clients"),
    pick("operations", "contracts", {
      patch: { title: "Clients & Contracts" },
      extra: [
        r(
          "Client records are created by the Operations Manager on the Clients page; Company Admin can view them",
          "decision",
        ),
        r(
          "Contract created from a signed opportunity handed over by Client & Deployment",
          "§5.4, decision",
        ),
        r(
          "Contracts below 2.0× break-even show their CEO approval status",
          "§7.14",
          "p1",
        ),
        r(
          "Operations Manager is notified, in the app and by email, before a client contract expires",
          "decision",
        ),
      ],
    }),
    {
      slug: "signed",
      title: "Signed Opportunities",
      summary: "Hand-off from Client & Deployment to the Operations Manager.",
      ref: "§5.4",
      phase: "p1",
      requirements: [
        r(
          "Receives opportunities marked as signed by Client & Deployment",
          "§5.4, decision",
          "p1",
        ),
        r(
          "Converts a signed opportunity into a CompanyClientContract",
          "§5.4",
          "p1",
        ),
        r(
          "Carries over client, contract type, heads, revenue per head and start date",
          "§5.4",
          "p1",
        ),
        r("Shows CEO approval where the economics gate applied", "§7.14", "p1"),
      ],
      future: [],
      shell: {
        columns: [
          "Opportunity",
          "Client",
          "Contract type",
          "Heads",
          "Revenue/head (KD)",
          "Start",
          "Action",
        ],
        actions: ["Create contract"],
      },
    },
    pick("operations", "revenue"),
    pick("operations", "cash"),
    {
      slug: "reconciliation",
      title: "Client Invoice Reconciliation",
      summary:
        "Compare revenue the engine computed with what clients were invoiced.",
      ref: "§7.8, §2",
      phase: "phase1",
      requirements: [
        r(
          "Reconcile computed revenue against client invoices and settlement statements",
          "§7.8",
        ),
        r(
          "Eliminates revenue leakage from manual reconciliation across pricing models",
          "§2",
        ),
        r(
          "Computed against the contract version in force on the transaction date",
          "§7.5",
        ),
        r(
          "Attendance summary per site and client feeds hourly and labour-supply invoices",
          "§7.1b",
        ),
        r("Variance shown per client and period; KD to three decimals", "§0"),
      ],
      future: [],
      shell: {
        columns: [
          "Client",
          "Period",
          "Computed (KD)",
          "Invoiced (KD)",
          "Variance (KD)",
          "Status",
        ],
        actions: ["Mark reconciled", "Export"],
      },
    },
    {
      slug: "costs",
      title: "Costs",
      summary:
        "Any operational cost attributable to a vehicle, worker, client, property or the company.",
      ref: "§5.3",
      phase: "phase1",
      requirements: [
        r(
          "Record costs not covered by vehicle, housing, fuel or service pages",
          "§5.3, decision",
        ),
        r(
          "Attributable to a vehicle, worker, client, property or the company",
          "§5.3",
        ),
        r(
          "Cost types include rental charge, instalment, maintenance, fuel, fine borne by company, accommodation",
          "§5.3",
        ),
        r(
          "Feeds margin per vehicle, driver, client and contract",
          "§5.3, §7.8",
        ),
        r("Import costs from spreadsheet; export", "§7.11"),
        r("KD to three decimals", "§0"),
      ],
      future: [],
      shell: {
        columns: ["Date", "Type", "Attributed to", "Amount (KD)", "Notes"],
        actions: ["Add cost", "Import"],
      },
    },
    {
      slug: "documents",
      title: "Contract Documents",
      summary: "Documents attached to client contracts.",
      ref: "§5.3a, §7.1a",
      phase: "phase1",
      requirements: [
        r("PDF and image upload against client contract records", "§7.1a"),
        r(
          "Carries document type, issue and expiry dates, issuing authority, upload audit trail",
          "§5.3a",
        ),
        r("Superseded versions retained, not overwritten", "§7.1a"),
        r("Expiry feeds the single compliance watchlist", "§7.1a, decision"),
        r("Rate schedules from Talabat and Americana attach here", ROLES_DOC),
      ],
      future: [],
      shell: {
        columns: ["Contract", "Type", "Issued", "Expires", "Version"],
        actions: ["Upload document"],
      },
    },
    notificationsPage("client contracts and contract documents"),
  ],
};
