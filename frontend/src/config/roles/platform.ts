import { r, type Role } from "../types";

export const platform: Role = {
  slug: "platform",
  title: "Platform-wide",
  count: "All roles",
  use: "Cross-cutting rules, technical requirements and what is out of scope.",
  layout: "desktop",
  pages: [
    {
      slug: "rules",
      title: "Cross-cutting Rules",
      summary: "Rules every module must honour.",
      ref: "§0, §3, §4, §8.2",
      phase: "phase1",
      requirements: [
        r(
          "Currency is KD with three decimals throughout, including database column types",
          "§0, §8.2",
        ),
        r("Driver bonus rates quoted in fils; one KD = 1,000 fils", "§0"),
        r(
          "Access control is scoped by company, even though ITHC is the only company today; checks resolve on employing company, contract-owning company and client independently so a second company can be added later",
          "§4, decision",
        ),
        r(
          "Max Dash and Swift Link are external lessors supplying vehicles under contract, not ITHC operating companies",
          "decision",
        ),
        r(
          "Each person holds exactly one role and signs in to that role's pages",
          "decision",
        ),
        r(
          "Usernames are generated as Latin name plus a unique number and never change",
          "decision",
        ),
        r(
          "Accounts are created and offboarded by the owning role: Admin for managers, HR for workers, Fleet Manager for handover desk users, Housing Manager for site supervisors",
          "decision",
        ),
        r(
          "Credentials, password resets and alerts are sent by email; the only manual route is HR copying credentials for a worker with no email",
          "decision",
        ),
        r(
          "No one deletes or deactivates an account by hand; it follows offboarding or Admin's termination of a manager",
          "decision",
        ),
        r("All assignments are date-ranged with inclusive end dates", "§3.5"),
        r("Optimistic locking on all edit forms", "§8.2"),
        r(
          "Audit log on all compensation, contract and assignment mutations",
          "§5.5",
        ),
        r(
          "Timezone Asia/Kuwait; dates are business dates, not UTC timestamps",
          "§8.2",
        ),
        r("English and Arabic with RTL (phase to be confirmed)", "§8.2"),
        r(
          "Configuration-driven contract types and rates; no hard-coded pricing_model branches",
          "§0, §3.4",
        ),
        r(
          "Capacity: ~10 concurrent internal users, ~260 driver accounts, 1,500–3,000 orders per month",
          "§8.2",
        ),
      ],
      future: [
        "Arabic and RTL, to be added at the end (phase to be confirmed)",
        "Data residency and retention rules, to be defined later",
      ],
      shell: {},
    },
    {
      slug: "sign-in",
      title: "Sign-in",
      summary:
        "One sign-in page; each person lands on the pages of their own role.",
      ref: "decision",
      phase: "phase1",
      requirements: [
        r("Sign in with username and password", "decision"),
        r(
          "After sign-in the person lands on the home page of their one role (Workers have no home page and land on their shift)",
          "decision",
        ),
        r(
          "No self-registration; only accounts created through the onboarding workflow can sign in",
          "decision",
        ),
        r("Deactivated accounts cannot sign in", "decision"),
        r("A link to Forgot Password", "decision"),
        r(
          "A person who signs in with a temporary password is taken to First Login before anything else",
          "decision",
        ),
      ],
      future: [],
      shell: {
        columns: ["Username", "Password"],
        actions: ["Sign in", "Forgot password"],
      },
    },
    {
      slug: "forgot-password",
      title: "Forgot Password",
      summary: "The only password recovery route, done by the user.",
      ref: "decision",
      phase: "phase1",
      requirements: [
        r(
          "Self-service only; no staff member resets another person's password",
          "decision",
        ),
        r(
          "The person is verified by email, then chooses a new password",
          "decision",
        ),
        r(
          "The verification goes to the email address on the profile",
          "decision",
        ),
        r(
          "A worker with no email on file cannot use email recovery; HR supplies new credentials manually (to be confirmed)",
          "decision",
        ),
        r("Reset attempts are recorded in the audit log", "§5.5"),
      ],
      future: [],
      shell: {
        columns: ["Username or email"],
        actions: ["Send verification", "Set new password"],
      },
    },
    {
      slug: "first-login",
      title: "First Login",
      summary:
        "Forced password change after signing in with a temporary password.",
      ref: "decision",
      phase: "phase1",
      requirements: [
        r(
          "Shown before anything else when the person signs in with a temporary password",
          "decision",
        ),
        r("The person must choose a new password to continue", "decision"),
        r(
          "The temporary password expires and can be used once (proposed safeguard)",
          "decision",
        ),
        r(
          "After the change the person lands on their role's pages",
          "decision",
        ),
      ],
      future: [],
      shell: {
        columns: ["New password", "Confirm password"],
        actions: ["Set password"],
      },
    },
    {
      slug: "account",
      title: "My Account",
      summary: "What a person can manage on their own profile.",
      ref: "decision",
      phase: "phase1",
      requirements: [
        r(
          "Shows the profile created at onboarding: name, username, role, email",
          "decision",
        ),
        r(
          "Username and role are read-only; role changes are made by the owning role",
          "decision",
        ),
        r("The person can change their own password", "decision"),
        r(
          "The person cannot deactivate or delete their own account",
          "decision",
        ),
        r("Appears for every role", "decision"),
      ],
      future: [],
      shell: {
        columns: ["Name", "Username", "Role", "Email"],
        actions: ["Change password"],
      },
    },
    {
      slug: "technical",
      title: "Technical & Integration",
      summary: "Stack, integration boundary and governance.",
      ref: "§8, §9, §10",
      phase: "phase1",
      requirements: [
        r(
          "Stack: Next.js frontend; Supabase (PostgreSQL, Auth, Storage) with a TypeScript server layer for payroll, imports and exports. The spec's NestJS and AWS stack was acceptable but not required",
          "§8.1, decision",
        ),
        r(
          "One integration, one direction, once per month, to the accounting system",
          "§8.3",
        ),
        r(
          "Export a structured file (CSV or JSON), driver-identified, with the full component breakdown",
          "§8.3",
        ),
        r(
          "Platform is master for driver, vehicle and document records; nothing writes back",
          "§8.3",
        ),
        r("No live bidirectional synchronisation in Phase 1", "§8.3"),
        r(
          "Earnings engine reproduces the agreed April 2026 reference figures within 0.001 KD gross and net",
          "§9.1",
        ),
        r(
          "Seventy automated test scenarios passing as a condition of milestone acceptance",
          "§9.2",
        ),
        r(
          "Handover flow validated by real desk staff, timed under 60 seconds",
          "§9.3",
        ),
        r(
          "Protected main branch, pull requests with review, CI with tests, type checking and linting",
          "§10.2",
        ),
        r(
          "Documentation: README, schema, API docs, architecture decision record, runbooks, operator guide",
          "§10.4",
        ),
      ],
      future: [],
      shell: {},
    },
    {
      slug: "roadmap",
      title: "Phase Roadmap & Exclusions",
      summary:
        "What is recorded but not built, and what is excluded permanently.",
      ref: "§10.1",
      phase: "p2",
      requirements: [
        r("Attendance dashboards", "§10.1", "p2"),
        r("Keeta VDA suite", "§10.1", "p2"),
        r("Heatmaps", "§10.1", "p2"),
        r("Full driver mobile application", "§10.1", "p2"),
        r("GPS, idle detection and live tracking", "§10.1", "p2"),
        r("Shift management", "§10.1", "p2"),
        r("Hourly platform APIs", "§10.1", "p2"),
        r("Assets beyond vehicles (SIMs, lockers, devices)", "§10.1", "p2"),
        r("Multi-supervisor views", "§10.1", "p2"),
        r("AI-assisted import and schedule extraction", "§10.1", "p2"),
        r("Recruitment analytics", "§10.1", "p2"),
      ],
      future: [
        "Notification centre moved from P2 to Phase 1 (decision): expiry alerts in the app and by email",
        "Excluded permanently: payroll disbursement, WPS and PIFSS submission, indemnity calculation, general ledger and financial statements (§10.1)",
        "Shift intake mechanism is a pending decision: manual entry, client spreadsheet, or AI extraction (§7.13)",
      ],
      shell: {},
    },
  ],
};
