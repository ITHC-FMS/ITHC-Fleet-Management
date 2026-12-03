import { r, type Role } from "../types";

export const principal: Role = {
  slug: "principal",
  title: "Principal / Owner",
  count: "1–2 users",
  use: "Full access. Margin, utilisation, cost control, cross-company view.",
  layout: "desktop",
  pages: [
    {
      slug: "dashboard",
      title: "Operational Dashboard",
      summary:
        "The single Phase 1 operational dashboard for the companies the user can see.",
      ref: "§10.1, §4",
      phase: "phase1",
      requirements: [
        r("One operational dashboard in Phase 1", "§10.1"),
        r(
          "Visibility scoped to the companies the user is entitled to see",
          "§4",
        ),
        r(
          "Access checks resolve independently on employing company, contract-owning company and client",
          "§4",
        ),
        r("All monetary figures in KD to three decimal places", "§0, §8.2"),
        r(
          "Headline numbers: seat-fill, bench %, vehicle utilisation, margin",
          "§2, §7.14",
        ),
      ],
      future: [
        "Cross-company group dashboard for the principal",
        "Marketplace-specific operations dashboard (batch distribution, pace against target, KPI alerts)",
      ],
      shell: {
        kpis: ["Seat-fill", "Bench %", "Vehicle utilisation", "Margin (KD)"],
        actions: ["Company filter"],
      },
    },
    {
      slug: "margin",
      title: "Margin Reports",
      summary: "Margin per worker, client, vehicle and contract.",
      ref: "§7.8",
      phase: "phase1",
      requirements: [
        r("Margin per worker, per client, per vehicle, per contract", "§7.8"),
        r("Margin is net of housing and transport cost per head", "§7.8, §3.9"),
        r(
          "Cost per vehicle per month comparable across rented, cash purchased and financed",
          "§3.1",
        ),
        r(
          "Computed from Cost records attributable to vehicle, worker, client, property or company",
          "§5.3",
        ),
        r("Matching export for every list screen", "§7.11"),
      ],
      future: [
        "Daily and monthly P&L",
        "Vehicle total cost of ownership by ownership type",
      ],
      shell: {
        columns: [
          "Worker / Client / Vehicle / Contract",
          "Revenue (KD)",
          "Cost (KD)",
          "Housing (KD)",
          "Transport (KD)",
          "Margin (KD)",
        ],
        actions: ["Group by", "Export"],
      },
    },
    {
      slug: "utilisation",
      title: "Vehicle Utilisation",
      summary:
        "Primary financial justification of the system: productive use versus available time.",
      ref: "§7.2, §7.8",
      phase: "phase1",
      requirements: [
        r("Hours or shifts in productive use versus available", "§7.2"),
        r(
          "Break down by vehicle, desk, location and ownership type",
          "§7.2, §7.8",
        ),
        r(
          "Reporting must make fewer-vehicles-needed savings measurable",
          "§7.2",
        ),
        r("Fuel consumption per vehicle with anomaly flagging", "§7.8"),
      ],
      future: ["Idle detection and GPS-based live tracking"],
      shell: {
        kpis: ["Utilisation %", "Idle vehicles", "Fuel anomalies"],
        columns: [
          "Vehicle",
          "Ownership",
          "Desk",
          "Used hrs",
          "Available hrs",
          "Utilisation %",
        ],
      },
    },
    {
      slug: "group-pnl",
      title: "Group P&L",
      summary: "Profit and loss for the whole business.",
      ref: "§7.8 (P1)",
      phase: "p1",
      requirements: [
        r("Group dashboard for the whole business", "§7.8", "p1"),
        r("Daily and monthly P&L", "§7.8", "p1"),
        r(
          "Revenue, cost and margin per month; built to show a second company if one is added",
          "§4, decision",
          "p1",
        ),
        r("All figures in KD to three decimals", "§0", "p1"),
        r("Respect company-scoped access control", "§4", "p1"),
      ],
      future: [],
      shell: {
        kpis: ["Revenue", "Cost", "Margin"],
        columns: ["Month", "Revenue (KD)", "Cost (KD)", "Margin (KD)"],
      },
    },
    {
      slug: "vehicle-tco",
      title: "Vehicle Total Cost of Ownership",
      summary: "Total cost of each vehicle by ownership type.",
      ref: "§7.8 (P1), §3.1",
      phase: "p1",
      requirements: [
        r("Vehicle total cost by ownership type", "§7.8", "p1"),
        r("Rented: recurring charge and return conditions", "§3.1", "p1"),
        r(
          "Cash purchased: capital outlay, depreciation, maintenance",
          "§3.1",
          "p1",
        ),
        r(
          "Financed: instalment schedule, interest, lien until settled",
          "§3.1",
          "p1",
        ),
      ],
      future: [],
      shell: {
        columns: [
          "Vehicle",
          "Ownership",
          "Monthly cost (KD)",
          "Maintenance (KD)",
          "Fuel (KD)",
          "Total (KD)",
        ],
      },
    },
    {
      slug: "loss-making",
      title: "Loss-making Workers",
      summary: "Heads whose monthly contribution is negative.",
      ref: "§7.14 (P1)",
      phase: "p1",
      requirements: [
        r(
          "Filter over the margin-per-worker report showing negative contribution",
          "§7.14",
          "p1",
        ),
        r("Show days-in-state for each head", "§7.14", "p1"),
        r(
          "Contribution is the worker's monthly margin after carrying costs such as housing, food, insurance, permit amortisation and base pay where applicable",
          "§7.14",
          "p1",
        ),
        r(
          "Each worker links to the margin-per-worker report",
          "§7.8, §7.14",
          "p1",
        ),
      ],
      future: [],
      shell: {
        columns: [
          "Worker",
          "Client",
          "Monthly contribution (KD)",
          "Days in state",
        ],
      },
    },
    {
      slug: "contact-log",
      title: "Client Contact Log (unfiltered)",
      summary: "The principal sees every client contact with no filtering.",
      ref: "§5.4, §7.14 (P1)",
      phase: "p1",
      requirements: [
        r("Principal can see the ClientContact log unfiltered", "§5.4", "p1"),
        r(
          "Contracts with no logged contact in 30 days flagged to the principal directly",
          "§7.14",
          "p1",
        ),
        r(
          "Each entry shows who logged it, the date, type and outcome",
          "§5.4",
          "p1",
        ),
        r("Read-only for the CEO", "decision", "p1"),
      ],
      future: [],
      shell: {
        columns: ["Date", "Client", "Contract", "Type", "Outcome", "Logged by"],
      },
    },
    {
      slug: "audit-log",
      title: "Audit Log",
      summary: "Who changed what, when and why.",
      ref: "§5.5, §7.8 (P1)",
      phase: "p1",
      requirements: [
        r("Audit log viewer", "§7.8", "p1"),
        r(
          "Covers all compensation, contract and assignment changes",
          "§5.5",
          "p1",
        ),
        r("Records who, what, when and why", "§5.5", "p1"),
        r(
          "Records manual performance-batch overrides with reason",
          "§7.5",
          "p1",
        ),
        r("Records payroll reopen reasons", "§5.5, §7.7", "p1"),
      ],
      future: [],
      shell: {
        columns: ["When", "User", "Entity", "Change", "Reason"],
        actions: ["Filter", "Export"],
      },
    },
    {
      slug: "users",
      title: "User Administration",
      summary:
        "Users, roles and accessible companies. The platform cannot go live without this.",
      ref: "§7.12",
      phase: "phase1",
      requirements: [
        r("Create and deactivate users", "§7.12"),
        r("Assign roles", "§7.12"),
        r("Assign accessible companies", "§7.12"),
        r("Company records (Group, Company)", "§5.1, §7.12"),
        r(
          "Internal staff are Workers with internal roles, no separate Employee entity",
          "§5.2",
        ),
      ],
      future: [],
      shell: {
        columns: ["Name", "Role", "Companies", "Status"],
        actions: ["Add user", "Company records"],
      },
    },
  ],
};
