import { pick, ROLES_DOC } from "../library";
import { r, type Role } from "../types";

export const ceo: Role = {
  slug: "ceo",
  title: "Group CEO",
  count: "1–2 users",
  use: "Views the entire business and monitors it. Read-only.",
  layout: "desktop",
  pages: [
    {
      slug: "home",
      title: "Home — Group Dashboard",
      summary: "View of the whole business.",
      ref: "§7.8, §7.14, §10.1",
      phase: "phase1",
      requirements: [
        r("Read-only monitoring of the entire business", ROLES_DOC),
        r("Operational dashboard in Phase 1", "§10.1"),
        r("Margin per client, vehicle and worker", "§7.8"),
        r("Vehicle utilisation", "§7.8"),
        r(
          "Contracts with no logged contact in 30 days flagged directly to the CEO",
          "§7.14",
        ),
        r("Seat-fill escalations (contracts below client minimum)", "§7.14"),
        r("Pipeline in seats", "§7.14"),
        r("Opportunities waiting for written approval", "§7.14"),
        r("Group dashboard for the whole business", "§7.8", "p1"),
        r("Daily and monthly P&L, vehicle TCO", "§7.8", "p1"),
        r("All monetary figures in KD to three decimals", "§0"),
      ],
      future: [
        "Marketplace operations dashboard (batch distribution, pace against target, KPI alerts)",
      ],
      shell: {
        kpis: ["Margin (KD)", "Utilisation", "Seat-fill", "Approvals waiting"],
      },
    },
    {
      slug: "approvals",
      title: "Contract Approvals",
      summary: "Written approval for contracts below the economics gate.",
      ref: "§7.14",
      phase: "p1",
      requirements: [
        r(
          "Every opportunity shows revenue per head against break-even cost per head",
          "§7.14",
          "p1",
        ),
        r(
          "Below 2.0× requires written approval; the Group CEO is the approver",
          "§7.14, decision",
          "p1",
        ),
        r("Below 1.6× is escalated weekly", "§7.14", "p1"),
        r("Both thresholds are configurable", "§7.14", "p1"),
        r("Approval and its reason recorded in the audit log", "§5.5", "p1"),
        r(
          "Requested by the Operations Manager and Client & Deployment; CEO approves or declines",
          "decision",
          "p1",
        ),
      ],
      future: [],
      shell: {
        columns: [
          "Opportunity",
          "Client",
          "Revenue/head (KD)",
          "Break-even (KD)",
          "Multiple",
          "Requested by",
          "Decision",
        ],
        actions: ["Approve", "Decline"],
      },
    },
    pick("principal", "margin"),
    pick("principal", "utilisation"),
    pick("principal", "group-pnl"),
    pick("principal", "vehicle-tco"),
    pick("principal", "loss-making"),
    pick("principal", "contact-log"),
    pick("principal", "audit-log"),
    pick("operations", "reports", { readOnlyBy: "Operations Manager" }),
    {
      slug: "all-modules",
      title: "All Modules (read-only)",
      summary:
        "Open any role's pages to monitor them. Nothing can be edited from here.",
      ref: "Roles doc, p.8",
      phase: "phase1",
      directory: true,
      requirements: [
        r("CEO can open every module in a read-only view", ROLES_DOC),
        r("No edit actions are available to the CEO", ROLES_DOC),
        r(
          "Lists every page of every role, grouped by role, including pages added later",
          ROLES_DOC,
        ),
        r(
          "The CEO's only approval action is on Contract Approvals",
          "decision",
        ),
      ],
      future: [],
      shell: {},
    },
  ],
};
