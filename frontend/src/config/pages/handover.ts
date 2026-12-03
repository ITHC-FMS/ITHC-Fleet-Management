import { r, type Role } from "../types";

export const handover: Role = {
  slug: "handover",
  title: "Handover Desk Staff",
  count: "2 per desk, 12-hour shifts, continuous cover",
  use: "Vehicle out / in events and inspections. Tablet-based, standing, high-speed, repetitive.",
  layout: "tablet",
  pages: [
    {
      slug: "handover",
      title: "Vehicle Handover",
      summary: "Highest-risk interface. Routine handover in under 60 seconds.",
      ref: "§3.2, §6.2, §9.3",
      phase: "phase1",
      requirements: [
        r(
          "Routine handover completed in under 60 seconds, validated by real desk staff",
          "§6.2, §9.3",
        ),
        r("Large touch targets; no dense forms; no small dropdowns", "§6.2"),
        r(
          "Usable standing and one-handed, by staff whose first language is likely not English",
          "§6.2",
        ),
        r(
          "HandoverEvent: direction, vehicle, driver, timestamp, operator, odometer, fuel level, inspection result, photographs, notes",
          "§5.3",
        ),
        r(
          "Pooled vehicles: issue and return events; a pooled car cannot be issued without one",
          "§3.10",
        ),
        r(
          "Dedicated bikes: handover only at issue and at return, no daily handover",
          "§3.10",
        ),
        r(
          "Transport vehicles are assigned to a route, not issued to a worker",
          "§3.10",
        ),
        r(
          "Interface behaves according to the vehicle's assignment_mode",
          "§3.10",
        ),
        r("Each operator sees only vehicles homed at their desk", "§6.2"),
        r("Multiple desks in multiple buildings", "§3.8, §6.2"),
        r(
          "Arabic and English with right-to-left layout (phase to be confirmed)",
          "§6.2, §8.2",
        ),
        r(
          "Clickable prototype tested by desk staff before backend development",
          "§6.2",
        ),
      ],
      future: ["Arabic / RTL if not confirmed in Phase 1"],
      shell: {
        kpis: ["Vehicles at this desk", "Out now", "Handovers today"],
        actions: ["Issue vehicle", "Return vehicle"],
      },
    },
    {
      slug: "inspection",
      title: "Inspection & Photos",
      summary: "Structured condition record with photographic evidence.",
      ref: "§5.3, §6.2, §7.2",
      phase: "phase1",
      requirements: [
        r("Structured inspection at every handover event", "§7.2"),
        r("Itemised checklist with condition grades", "§5.3"),
        r("Photographic evidence attached", "§5.3"),
        r(
          "Camera capture is first-class, not an afterthought; photographs are the evidence base for damage disputes",
          "§6.2",
        ),
        r("Failed inspection raises an incident", "§7.4"),
      ],
      future: [],
      shell: {
        columns: ["Checklist item", "Grade", "Photo"],
        actions: ["Take photo", "Raise incident"],
      },
    },
    {
      slug: "offline",
      title: "Offline Queue",
      summary: "A handover must never be blocked by the network dropping.",
      ref: "§6.2, §8.2",
      phase: "phase1",
      requirements: [
        r(
          "Tolerate intermittent connectivity; events queue locally and sync",
          "§6.2",
        ),
        r(
          "Handover desk runs 24 hours and degrades gracefully offline",
          "§8.2",
        ),
        r("Show queued, syncing and failed events", "§6.2"),
        r("Optimistic locking when queued edits sync", "§8.2"),
      ],
      future: [],
      shell: {
        columns: ["Event", "Vehicle", "Queued at", "Sync status"],
        actions: ["Retry sync"],
      },
    },
    {
      slug: "incident",
      title: "Incident & Replacement",
      summary: "Damage found at handover or accident in service.",
      ref: "§7.4",
      phase: "phase1",
      requirements: [
        r(
          "Incident recorded against the vehicle and the handover event",
          "§7.4",
        ),
        r(
          "Vehicle routed to the Fleet Manager for service; status changes; leaves the available pool",
          "§7.4",
        ),
        r(
          "A replacement vehicle is issued immediately so the shift does not stop",
          "§7.4",
        ),
        r(
          "Damage assessment and replacement vehicle recorded on VehicleIncident",
          "§5.3",
        ),
        r("Photographic evidence attached", "§6.2"),
      ],
      future: [],
      shell: {
        columns: [
          "Vehicle",
          "Triggering handover",
          "Damage",
          "Replacement",
          "Status",
        ],
        actions: ["Record incident", "Issue replacement"],
      },
    },
  ],
};
