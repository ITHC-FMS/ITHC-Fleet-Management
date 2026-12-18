import { r, type Role } from "../types";

export const client: Role = {
  slug: "client",
  title: "Client & Deployment Manager",
  count: "1 user",
  use: "Owns the pipeline, contact log, seat-fill and bench redeployment. Reports seats; does not approve contracts.",
  layout: "desktop",
  pages: [
    {
      slug: "placements",
      title: "Labour Placements",
      summary:
        "Place workers at client sites under fixed-labour or hourly contracts.",
      ref: "§3.6, §5.3, §7.1b",
      phase: "phase1",
      requirements: [
        r(
          "Create and manage labour placements against fixed-labour and hourly contracts",
          "§7.1b",
        ),
        r(
          "LabourPlacement is date-ranged and links a worker to a client placement site",
          "§5.3",
        ),
        r(
          "Counterpart of DriverClientAssignment for non-driving roles",
          "§5.3",
        ),
        r(
          "A worker may be assigned only to a contract that exists in the system; no 'internal project' type",
          "§7.14",
        ),
        r(
          "Role determines which modules apply (picker, security, barista, warehouse...)",
          "§3.6",
        ),
      ],
      future: [],
      shell: {
        columns: ["Worker", "Role", "Client", "Site", "Contract", "From", "To"],
        actions: ["New placement"],
      },
    },
    {
      slug: "pipeline",
      title: "Commercial Pipeline",
      summary: "Opportunities expressed in seats. Deliberately not a CRM.",
      ref: "§5.4, §7.14",
      phase: "p1",
      requirements: [
        r(
          "Opportunity: client, contract type, number of heads, expected revenue per head, expected start date, stage, owner",
          "§5.4",
          "p1",
        ),
        r(
          "Pipeline in seats: N heads at X revenue per head from date D",
          "§7.14",
          "p1",
        ),
        r(
          "Signed-not-started seats are the only justification for hiring ahead of deployment",
          "§7.14",
          "p1",
        ),
        r(
          "Contract economics gate: revenue per head against break-even cost per head",
          "§7.14",
          "p1",
        ),
        r(
          "Below 2.0× requires written approval; below 1.6× escalated weekly; both thresholds configurable",
          "§7.14",
          "p1",
        ),
        r(
          "Marking an opportunity signed hands it to the Operations Manager, who creates the client and contract",
          "§5.4",
          "p1",
        ),
      ],
      future: [],
      shell: {
        columns: [
          "Client",
          "Contract type",
          "Heads",
          "Revenue/head (KD)",
          "Break-even (KD)",
          "Multiple",
          "Start",
          "Stage",
          "Owner",
        ],
        actions: ["New opportunity"],
      },
    },
    {
      slug: "seat-fill",
      title: "Seat-Fill",
      summary: "Seats contracted versus seats filled today.",
      ref: "§5.4, §7.14",
      phase: "p1",
      requirements: [
        r(
          "Per contract: seats contracted, seats filled today, gap",
          "§7.14",
          "p1",
        ),
        r("Target 95% or above", "§7.14", "p1"),
        r(
          "A contract below its client minimum is an escalation",
          "§7.14",
          "p1",
        ),
        r(
          "SeatRequirement: heads contracted for a period and volume floor, compared daily against filled assignments",
          "§5.4",
          "p1",
        ),
        r(
          "Contracts carry a minimum seat count or volume floor; the view shows it",
          "§7.14",
          "p1",
        ),
      ],
      future: [],
      shell: {
        kpis: ["Overall seat-fill", "Contracts below minimum", "Open seats"],
        columns: [
          "Contract",
          "Contracted",
          "Filled today",
          "Gap",
          "Fill %",
          "Minimum",
        ],
      },
    },
    {
      slug: "bench",
      title: "Bench",
      summary: "Workers with no active assignment or placement.",
      ref: "§7.14",
      phase: "p1",
      requirements: [
        r("Who is on the bench and for how many days", "§7.14", "p1"),
        r(
          "Daily carrying cost per head: housing, food, insurance, permit amortisation, base pay where applicable",
          "§7.14",
          "p1",
        ),
        r("Bench as a percentage of deployed; target 10–15%", "§7.14", "p1"),
        r("Redeployment to signed seats only", "§7.14", "p1"),
      ],
      future: [],
      shell: {
        kpis: ["Bench size", "Bench % of deployed", "Daily carrying cost (KD)"],
        columns: ["Worker", "Role", "Days on bench", "Daily cost (KD)"],
      },
    },
    {
      slug: "contact-log",
      title: "Client Contact Log",
      summary: "A dated record of every visit, call or meeting.",
      ref: "§5.4, §7.14",
      phase: "p1",
      requirements: [
        r(
          "ClientContact: dated record of every visit, call or meeting, with outcome",
          "§5.4",
          "p1",
        ),
        r("Every live contract has a contact log", "§7.14", "p1"),
        r(
          "Any contract without a logged contact in 30 days is flagged to the principal",
          "§7.14",
          "p1",
        ),
        r(
          "Each contract shows its last contact date and the days since",
          "§7.14",
          "p1",
        ),
        r(
          "Contracts nearing the 30-day limit are visible before they breach it",
          "§7.14",
          "p1",
        ),
      ],
      future: [],
      shell: {
        columns: ["Date", "Client", "Contract", "Type", "Outcome"],
        actions: ["Log contact"],
      },
    },
    {
      slug: "renewals",
      title: "Renewal Calendar",
      summary: "Twelve months out.",
      ref: "§7.14",
      phase: "p1",
      requirements: [
        r("Renewal calendar twelve months out", "§7.14", "p1"),
        r("Contract versions and end dates drive the calendar", "§5.4", "p1"),
        r(
          "Each renewal shows the heads at stake under that contract",
          "§7.14",
          "p1",
        ),
        r(
          "Each renewal links to the contract and its seat-fill",
          "§7.14",
          "p1",
        ),
        r(
          "Operations Manager is notified, in the app and by email, before a client contract expires",
          "decision",
          "p1",
        ),
      ],
      future: [],
      shell: {
        columns: ["Month", "Contract", "Client", "Renewal date", "Heads"],
      },
    },
  ],
};
