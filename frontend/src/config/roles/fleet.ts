import {
  accountRequirements,
  notificationsPage,
  pick,
  ROLES_DOC,
} from "../library";
import { r, type Role } from "../types";

export const fleet: Role = {
  slug: "fleet",
  title: "Fleet Manager",
  count: "Small team",
  use: "Owns every vehicle, from acquisition and daily use to service and return to the fleet, including lessor contracts and handover desk users.",
  layout: "desktop",
  pages: [
    {
      slug: "home",
      title: "Home — Fleet Overview",
      summary: "Vehicle status, service work and daily operations.",
      ref: "§7.2, §7.4",
      phase: "phase1",
      requirements: [
        r("Vehicles by status: in service, under repair, off fleet", "§5.3"),
        r("Incoming damaged vehicles and open service jobs", "§7.4"),
        r("Replacement vehicles issued", "§7.4"),
        r("Return-to-fleet dates and service cost", "§7.4"),
        r("Fuel anomalies", "§7.8"),
        r("Vehicle documents expiring", "§7.1a"),
        r("Utilisation by ownership type", "§7.2"),
      ],
      future: [],
      shell: {
        kpis: [
          "In service",
          "Under repair",
          "Open service jobs",
          "Fuel anomalies",
        ],
      },
    },
    pick("operations", "vehicles", {
      extraFuture: [
        "Assets beyond vehicles: SIMs, lockers and devices (P2)",
        "GPS, idle detection and live tracking (P2)",
      ],
      extra: [
        r(
          "Fleet categories: in-house (owned by ITHC) and leased from external lessors",
          "Roles doc p.1",
        ),
        r(
          "In-house maps to cash and leased maps to rented; financed stays in the spec but is not used today",
          "decision",
        ),
        r(
          "Each leased vehicle is linked to its lessor and lessor contract (see Lessors)",
          "Roles doc p.1",
        ),
        r(
          "A leased vehicle is assignable only while its lessor contract is valid; once it expires the vehicle is no longer offered for new assignments",
          "decision",
        ),
        r(
          "Existing assignments on an expired contract are handled manually; the system only notifies the Fleet Manager",
          "decision",
        ),
        r("ITHC-owned vehicles are prefilled at go-live", "decision"),
        r(
          "Leased vehicles are matched by hired drivers with compliance checks (see HR)",
          "Roles doc p.1",
        ),
      ],
    }),
    {
      slug: "lessors",
      title: "Lessors & Lessor Contracts",
      summary: "External companies supplying vehicles under contract.",
      ref: "Roles doc p.1, decision",
      phase: "phase1",
      requirements: [
        r(
          "Lessor record for each supplier of leased vehicles (Max Dash, Swift Link and others)",
          "Roles doc p.1",
        ),
        r(
          "Lessor contract with start and end dates, terms and renewal history",
          "decision",
        ),
        r(
          "Contracts are revised from period to period; a renewed contract makes its vehicles assignable again",
          "decision",
        ),
        r(
          "Leased vehicles are linked to their lessor and contract",
          "Roles doc p.1",
        ),
        r(
          "An expired contract removes its vehicles from the assignable list",
          "decision",
        ),
        r(
          "Assignments already on those vehicles are handled manually; the Fleet Manager is notified in the app and by email",
          "decision",
        ),
        r("Recurring charge and return conditions per rented vehicle", "§3.1"),
        r(
          "Contract documents stored with dates and feeding the Compliance Watchlist",
          "§7.1a",
        ),
        r("Audit log on every change", "§5.5"),
      ],
      future: [],
      shell: {
        kpis: ["Active contracts", "Expiring ≤60 days", "Vehicles affected"],
        columns: ["Lessor", "Contract", "Start", "End", "Vehicles", "Status"],
        actions: ["Add lessor", "Add contract", "Renew"],
      },
    },
    pick("operations", "locations"),
    {
      slug: "vehicle-assignments",
      title: "Vehicle Assignments",
      summary: "Worker-to-vehicle assignments, date-ranged and shared.",
      ref: "§3.3, §3.10, §5.3",
      phase: "phase1",
      requirements: [
        r(
          "Edits worker-to-vehicle assignments; driver-to-client is edited by the Operations Manager",
          ROLES_DOC,
        ),
        r("Time-bounded assignment record, never a foreign key", "§3.3"),
        r(
          "A vehicle has many driver-periods; a driver has many vehicle-periods",
          "§3.3",
        ),
        r(
          "Overlapping assignments detected and surfaced; resolution is a human decision",
          "§3.3, §7.3",
        ),
        r(
          "Pooled cars issued through the handover desk; dedicated bikes assigned for the duration of employment",
          "§3.10",
        ),
        r("Transport vehicles assigned to a route, not a worker", "§3.10"),
        r("Audit log on every assignment mutation", "§5.5"),
        r("A blocked worker cannot be assigned a vehicle", "decision"),
        r(
          "Only vehicles that are in-house or on a valid lessor contract can be assigned",
          "decision",
        ),
      ],
      future: [],
      shell: {
        columns: [
          "Vehicle",
          "Mode",
          "Worker",
          "From",
          "To (inclusive)",
          "Conflict",
        ],
        actions: ["New assignment"],
      },
    },
    {
      slug: "inspections",
      title: "Inspections & Incidents",
      summary: "Review what the handover desk recorded.",
      ref: "§5.3, §7.2, §7.4",
      phase: "phase1",
      requirements: [
        r(
          "Review structured inspections recorded at handover, with checklist grades and photographs",
          "§5.3, §7.2",
        ),
        r(
          "Review incidents: triggering handover, damage assessment, replacement vehicle issued",
          "§5.3, §7.4",
        ),
        r(
          "Handover desk staff record; Fleet Manager reviews and manages",
          ROLES_DOC,
        ),
        r("Damage attributed using photographic evidence", "§6.2"),
        r(
          "Incident routes the vehicle to service and takes it out of the pool",
          "§7.4",
        ),
      ],
      future: [],
      shell: {
        columns: ["Date", "Vehicle", "Driver", "Result", "Incident", "Photos"],
        actions: ["Open incident"],
      },
    },
    pick("fleet", "damaged", {
      extra: [
        r(
          "Damage is recorded in the system; if needed the Fleet Manager reassigns the driver to another vehicle",
          "decision",
        ),
      ],
    }),
    pick("fleet", "jobs"),
    pick("fleet", "return"),
    pick("operations", "fuel"),
    pick("operations", "transport"),
    {
      slug: "documents",
      title: "Vehicle Documents",
      summary: "Registration, insurance and inspection certificates.",
      ref: "§5.3a, §7.1a",
      phase: "phase1",
      requirements: [
        r("PDF and image upload against vehicle records", "§7.1a"),
        r("Types: registration, insurance, inspection certificate", "§7.1a"),
        r(
          "Carries issue and expiry dates, issuing authority, upload audit trail",
          "§5.3a",
        ),
        r(
          "Renewal supersedes the prior version; it does not delete it",
          "§7.1a",
        ),
        r("Expiry feeds the single compliance watchlist", "§7.1a, decision"),
        r("Lease documents for leased vehicles", "Roles doc p.1"),
      ],
      future: [],
      shell: {
        columns: ["Vehicle", "Type", "Issued", "Expires", "Version"],
        actions: ["Upload document"],
      },
    },
    pick("principal", "utilisation"),
    {
      slug: "desk-users",
      title: "Handover Desk Users",
      summary: "Onboard and offboard the staff who run the handover desks.",
      ref: "Roles doc, p.8, decision",
      phase: "phase1",
      requirements: [
        r(
          "Fleet Manager creates and offboards handover desk users",
          "decision",
        ),
        r(
          "Each desk user has an individual account, not a shared desk login",
          "decision",
        ),
        r(
          "Each user is linked to the desk they work at, so they see only vehicles homed there",
          "§6.2",
        ),
        r(
          "Every handover and inspection is attributable to the person who recorded it",
          "§6.2, decision",
        ),
        ...accountRequirements("handover desk users"),
      ],
      future: [],
      shell: {
        columns: ["Name", "Username", "Desk", "Status"],
        actions: ["Add desk user", "Change desk", "Offboard"],
      },
    },
    notificationsPage("lessor contracts and vehicle documents"),
  ],
};
