import { r, type Role } from "../types";

export const housing: Role = {
  slug: "housing",
  title: "Housing / HR Administrator",
  count: "1–2 users",
  use: "Maintains properties, occupancy, leases and worker documents.",
  layout: "desktop",
  pages: [
    {
      slug: "properties",
      title: "Properties & Units",
      summary: "Register of rented apartments, rooms and beds.",
      ref: "§3.7, §5.3, §7.1c",
      phase: "phase1",
      requirements: [
        r("Property and unit register with capacity and cost", "§7.1c"),
        r(
          "HousingProperty / HousingUnit: address (a Location), capacity, monthly cost, lease dates, lease documents",
          "§5.3",
        ),
        r(
          "Know at all times who lives where, at what cost, under which lease",
          "§3.7",
        ),
        r("Adding a property means adding a Location record", "§3.8"),
      ],
      future: [],
      shell: {
        columns: [
          "Property",
          "Address",
          "Units",
          "Capacity",
          "Monthly cost (KD)",
          "Lease end",
        ],
        actions: ["Add property", "Add unit"],
      },
    },
    {
      slug: "occupancy",
      title: "Occupancy Ledger",
      summary: "Date-ranged record of who occupies which bed.",
      ref: "§3.7, §7.1c",
      phase: "phase1",
      requirements: [
        r("Occupancy assignment with move-in and move-out dates", "§7.1c"),
        r("HousingOccupancy answers 'who lives where' for any date", "§5.3"),
        r("'Who lives where' view by property and by worker", "§7.1c"),
        r("Occupancy and vacancy reporting", "§7.1c"),
        r("Housing cost per head available to margin reports", "§7.1c"),
        r(
          "Connects to accommodation pay status in the earnings engine",
          "§3.7, §7.6",
        ),
      ],
      future: [],
      shell: {
        kpis: ["Occupied beds", "Vacant beds", "Cost per head (KD)"],
        columns: ["Property", "Unit", "Worker", "Move in", "Move out"],
        actions: ["Assign bed", "Move out"],
      },
    },
    {
      slug: "leases",
      title: "Leases & Renewals",
      summary: "Lease documents and renewal alerts through document control.",
      ref: "§7.1c, §7.1a",
      phase: "phase1",
      requirements: [
        r("Lease documents stored against the property", "§7.1c"),
        r("Renewal alerts through document control", "§7.1c"),
        r("Superseded lease versions retained", "§7.1a"),
      ],
      future: [],
      shell: {
        columns: [
          "Property",
          "Lease start",
          "Lease end",
          "Days left",
          "Document",
        ],
        actions: ["Upload lease"],
      },
    },
    {
      slug: "documents",
      title: "Document Control",
      summary: "Storage plus dates. Deliberately not an HR suite.",
      ref: "§2, §5.3a, §7.1a",
      phase: "phase1",
      requirements: [
        r(
          "PDF and image upload against driver, vehicle and contract records",
          "§7.1a",
        ),
        r(
          "Worker documents: civil ID, driving licence, passport, visa and residency, health card",
          "§7.1a",
        ),
        r(
          "Vehicle documents: registration, insurance, inspection certificate",
          "§7.1a",
        ),
        r(
          "Contract documents: employment contracts, warnings, leave records",
          "§7.1a",
        ),
        r(
          "Document carries type, issue and expiry dates, issuing authority, upload audit trail",
          "§5.3a",
        ),
        r(
          "Version retention: a renewal supersedes the prior version and does not delete it",
          "§7.1a",
        ),
        r(
          "Retrieval: current documents for any driver or vehicle in one place",
          "§7.1a",
        ),
        r(
          "Out of scope: statutory filings, WPS, PIFSS, indemnity, ministry returns",
          "§7.1a",
        ),
      ],
      future: [],
      shell: {
        columns: ["Owner", "Type", "Issued", "Expires", "Authority", "Version"],
        actions: ["Upload document"],
      },
    },
    {
      slug: "watchlist",
      title: "Compliance Watchlist",
      summary:
        "Whose documents expire in the next 30 and 60 days, and what is missing.",
      ref: "§5.3a, §7.1a",
      phase: "phase1",
      requirements: [
        r(
          "A single screen answering whose documents expire in the next 30 and 60 days and what is missing entirely",
          "§7.1a",
        ),
        r("Tiered expiry alerting with configurable tiers", "§7.1a"),
        r(
          "Reference tiers: civil ID and licence at 30 days; passport, visa and health card at 60 days",
          "§7.1a",
        ),
        r("DocumentAlert is derived, not stored", "§5.3a"),
        r(
          "Notification centre for alerts, in the app and by email",
          "§10.1, decision",
        ),
      ],
      future: [],
      shell: {
        kpis: ["Expiring ≤30 days", "Expiring ≤60 days", "Missing"],
        columns: ["Owner", "Document", "Expires", "Days left", "Tier"],
      },
    },
  ],
};
