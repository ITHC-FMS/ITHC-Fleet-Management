import {
  accountRequirements,
  notificationsPage,
  pick,
  ROLES_DOC,
} from "../library";
import { r, type Role } from "../types";
import { complianceWatchlist } from "./hr";

export const admin: Role = {
  slug: "admin",
  title: "Company Admin",
  count: "1–2 users",
  use: "Adds clients, onboards and offboards the seven manager roles, manages roles and permissions, and views workers, vehicles, assignments and their audit logs.",
  layout: "desktop",
  pages: [
    {
      slug: "home",
      title: "Home — Admin Overview",
      summary: "Entry point for set-up and access control. Not a dashboard.",
      ref: "§7.12, Roles doc p.8",
      phase: "phase1",
      requirements: [
        r("Overview of clients, users and role assignments", ROLES_DOC),
        r(
          "Links to the admin screens only; the roles doc says Admin has no dashboard need",
          ROLES_DOC,
        ),
        r(
          "Managers who have not yet changed their temporary password",
          "decision",
        ),
        r(
          "Expiring documents and contracts, linking to the Compliance Watchlist",
          "§7.1a, decision",
        ),
        r(
          "Admin can edit contracts and documents; every change is audited with a reason",
          "decision",
        ),
      ],
      future: [],
      shell: { kpis: ["Active users", "Clients", "Users without a role"] },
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
          "§5.4, Roles doc",
        ),
        r("Client carries the legal entity name used for invoicing", "§5.4"),
        r(
          "Contracts, rates and revenue for a client are managed by the Operations Manager",
          "decision",
        ),
        r(
          "Stores and zones are linked to a client where the client model needs them",
          "§5.5",
        ),
        r("Audit log on every client change", "§5.5"),
        r("Optimistic locking", "§8.2"),
      ],
      future: [],
      shell: {
        columns: ["Client", "Legal entity", "Type", "Contracts", "Status"],
        actions: ["Add client"],
      },
    },
    {
      slug: "users",
      title: "Manager Users",
      summary: "Onboard and offboard the seven manager roles.",
      ref: "§7.12, decision",
      phase: "phase1",
      requirements: [
        r(
          "Admin creates managers only: Operations, Fleet, HR, Client and Housing",
          "decision",
        ),
        r(
          "The Group CEO and the Company Admin are created by the dev team on day one, not from this page",
          "decision",
        ),
        r(
          "Workers are managed by HR, handover desk users by the Fleet Manager and site supervisors by the Housing Manager",
          "decision",
        ),
        ...accountRequirements("managers"),
        r(
          "Admin can terminate a manager through internal user control; this deactivates the login",
          "decision",
        ),
        r(
          "Each person holds exactly one role and signs in to the pages of that role",
          "decision",
        ),
        r(
          "Internal staff are Workers with internal roles; there is no separate Employee entity",
          "§5.2",
        ),
        r(
          "Access resolves independently on employing company, contract-owning company and client",
          "§4",
        ),
      ],
      future: ["WhatsApp delivery of credentials, which can be added later"],
      shell: {
        columns: ["Name", "Username", "Role", "Status"],
        actions: ["Add user", "Change role", "Terminate"],
      },
    },
    {
      slug: "roles",
      title: "Roles & Permissions",
      summary: "What each role can see and do, per module.",
      ref: "Roles doc, p.8; §4",
      phase: "phase1",
      requirements: [
        r("Role-by-module permission matrix: view, edit, approve", ROLES_DOC),
        r(
          "Define and adjust roles and permissions without a code change",
          ROLES_DOC,
        ),
        r("Group CEO is read-only everywhere", ROLES_DOC),
        r(
          "Who may create which role: Admin the seven managers, HR workers, Fleet Manager handover desk users, Housing Manager site supervisors",
          "decision",
        ),
        r(
          "Admin changes who may create which role without a code change",
          "decision",
        ),
        r(
          "Handover desk staff see only vehicles homed at their own desk",
          "§6.2",
        ),
        r(
          "Site supervisors, including trusted client contacts, see only their own site",
          "§4",
        ),
        r(
          "Company scoping is part of every permission; ITHC is the only company today but a second can be added later",
          "§4, decision",
        ),
        r("Audit log on every permission change", "§5.5"),
      ],
      future: [],
      shell: {
        columns: [
          "Module",
          "CEO",
          "Admin",
          "Ops",
          "Fleet",
          "HR",
          "Client",
          "Housing",
          "Supervisor",
          "Handover",
          "Worker",
        ],
        actions: ["Edit permissions"],
      },
    },
    {
      slug: "company",
      title: "Company Profile",
      summary: "ITHC's company record.",
      ref: "§5.1, §7.12",
      phase: "phase1",
      requirements: [
        r(
          "ITHC is the only operating company today; one company record",
          "decision",
        ),
        r(
          "Company record kept so data stays scoped by company and a second company could be added later",
          "§5.1, decision",
        ),
        r("Company letterhead for payslip export", "§7.7"),
        r(
          "Maintained by the platform; the platform cannot go live without this",
          "§7.12",
        ),
        r(
          "Max Dash and Swift Link are external lessors, managed on the Fleet Manager's Lessors page, not here",
          "decision",
        ),
      ],
      future: ["Add further operating companies if the group grows"],
      shell: {
        columns: ["Company", "Legal name", "Letterhead", "Users"],
        actions: ["Edit company"],
      },
    },
    pick("operations", "workers", { readOnlyBy: "HR / Workforce Manager" }),
    pick("operations", "assignments", {
      readOnlyBy: "Operations Manager and Fleet Manager",
    }),
    pick("operations", "vehicles", { readOnlyBy: "Fleet Manager" }),
    {
      slug: "assignment-audit",
      title: "Assignment Audit Log",
      summary: "Every change to an assignment or placement.",
      ref: "§3.5, §5.5",
      phase: "phase1",
      requirements: [
        r(
          "Covers driver-client, driver-vehicle, labour placement and housing occupancy changes",
          "§5.5",
        ),
        r("Records who changed what, when and why", "§5.5"),
        r(
          "Retroactive corrections must not silently alter closed payroll periods",
          "§3.5",
        ),
        r("Filter by worker, vehicle, client and date; export", "§7.11"),
      ],
      future: [],
      shell: {
        columns: [
          "When",
          "User",
          "Type",
          "Worker / Vehicle",
          "Change",
          "Reason",
        ],
        actions: ["Filter", "Export"],
      },
    },
    pick("principal", "audit-log"),
    pick("operations", "contracts", {
      extra: [
        r(
          "Admin can modify contracts; every change is audited with a reason",
          "decision",
        ),
      ],
    }),
    pick("housing", "documents", {
      patch: { title: "Documents" },
      extra: [
        r(
          "Admin can modify documents; every change is audited with a reason",
          "decision",
        ),
      ],
    }),
    {
      ...complianceWatchlist,
      requirements: [
        r(
          "Admin sees the full watchlist; HR sees worker items, other owners see their own",
          "decision",
        ),
        ...complianceWatchlist.requirements,
      ],
    },
    {
      slug: "go-live-import",
      title: "Go-Live Data Import",
      summary: "One-off load of the existing Excel sheets.",
      ref: "decision",
      phase: "phase1",
      requirements: [
        r(
          "ITHC is already running, so the platform starts with existing data supplied as Excel sheets",
          "decision",
        ),
        r(
          "Sheets expected: workers, vehicles, lessor contracts, buildings, stays, assignments, advances (to be confirmed against the sample files)",
          "decision",
        ),
        r(
          "Loaded in dependency order: lessors, buildings, workers and vehicles first, then contracts, documents, assignments, stays and advances",
          "decision",
        ),
        r(
          "Staged load: upload, validate, preview, then apply; nothing is saved until applied",
          "decision",
        ),
        r(
          "Error report per row; the load can be repeated until the data is clean",
          "decision",
        ),
        r(
          "Opening balances where history cannot be replayed, such as advances still owed",
          "decision",
        ),
        r(
          "Reconcile counts and totals against the source sheets before switching over",
          "decision",
        ),
        r(
          "ITHC-owned vehicles are prefilled as in-house (cash) vehicles",
          "decision",
        ),
        r(
          "Every imported record is audited as part of the go-live load",
          "§5.5",
        ),
      ],
      future: ["Lock or remove this page after go-live"],
      shell: {
        columns: ["Sheet", "Rows", "Valid", "Errors", "Status"],
        actions: ["Upload sheet", "Validate", "Apply", "Download error report"],
      },
    },
    notificationsPage(
      "every expiring record, across workers, vehicles, buildings, stays and contracts",
    ),
  ],
};
