# LinkOpener — System Architecture & Technical Feasibility

- **Document version:** 2.3
- **Status:** Final Phase 04 Architecture (Pending Approval)
- **Parent documents:**
  - [`docs/product/PRD.md`](PRD.md)
  - [`docs/product/FEATURE-ROADMAP.md`](FEATURE-ROADMAP.md)
  - [`docs/product/SUBSCRIPTION-PLANS.md`](SUBSCRIPTION-PLANS.md)

---

## 1. Architecture Principles

LinkOpener is distributed as a downloadable desktop application through a public GitHub repository and GitHub Releases distribution channel. Users install and run LinkOpener locally on their own machines; it is **not** a mandatory browser-based SaaS product.

The primary architectural principle governing LinkOpener is:

> **Local-first + Account-optional + Free-tier + Paid upgrades + Optional paid cloud services.**

All technical decisions follow these foundational principles:

1. **Local-First & Offline-Capable:** All user data is stored in a local SQLite database on the user's device by default. Ordinary local desktop functionality never depends on cloud availability.
2. **Account-Optional Entry (Guest Mode) with Zero-Loss Progression:** Users can launch LinkOpener and use core URL launching without registration. Guest data is stored locally and can be migrated into an authenticated account via an idempotent, non-destructive cross-system protocol without data loss.
3. **Free-Tier Without Payment Barrier:** Authenticated accounts receive designated free-tier capabilities (including folder management) with no mandatory payment method. Paid capabilities are discoverable with clear, non-intrusive upgrade paths.
4. **Strict Separation of Identity, Plan, and Entitlements:** Identity mode, subscription plan, and effective entitlements are modeled independently and evaluated by a centralized `EntitlementService` at trusted boundaries.
5. **Optional Personal Cloud vs. Cloud-Dependent Teams:** Personal cloud backup and multi-device sync are optional paid services, whereas team collaboration and organization administration require cloud control-plane services. If personal cloud access expires or is unavailable, users retain 100% access to their local data.
6. **Honest Browser Intelligence:** Browser availability and capabilities are verified against actual installed executables and OS/browser policies—never simulated or backed by mock lists.
7. **Strict Administrative & Tenant Isolation:** Customer Organization/Team Administration and internal LinkOpener Platform Administration operate across completely separate authorization boundaries, with least-privilege RBAC and zero exposure of secrets.
8. **Avoid Premature Complexity:** MVP ships with zero cloud infrastructure; V1 introduces a single Modular Monolith API + managed PostgreSQL rather than premature microservices.

---

## 2. Identity, Plan & Entitlement Model

LinkOpener separates three independent concepts so authentication, local profiles, billing, and feature gating never become coupled:

### 2.1 Identity & Operating Modes

1. **Guest Mode (`Identity = Guest`):**
   - No authenticated account.
   - Provides core URL launching functionality.
   - Does **not** include folder management.
   - Stores all records locally on the user's device (`owner_scope = 'guest'`).
2. **Local Personal Profile (`Identity = LocalPersonal`, Unapproved Candidate Option):**
   - A possible local-only profile mode that could support personal workspaces and folders on the device without cloud authentication.
   - Must **not** be described or treated as an authenticated account (no verified cloud identity, no cloud sync, no team collaboration).
   - If approved for MVP, `EntitlementService` would evaluate it locally with personal workspace/folder access and zero cloud/team features.
   - **Status:** Not yet approved in [`docs/product/PRD.md`](PRD.md) or [`docs/product/FEATURE-ROADMAP.md`](FEATURE-ROADMAP.md); retained as an **unresolved product decision** in Section 13.
3. **Authenticated Account (`Identity = Authenticated`):**
   - Verified account identity.
   - Unlocks folder management and designated free-tier capabilities with **no mandatory payment method**.
   - Unlocks paid capabilities according to the active subscription plan and centralized entitlements.

### 2.2 Subscription Plan

- Defined exclusively by [`docs/product/SUBSCRIPTION-PLANS.md`](SUBSCRIPTION-PLANS.md): `Starter`, `Professional`, `Business`, `Enterprise` (plus the baseline free-tier state for authenticated users without a paid subscription).
- `Guest`, `LocalPersonal`, and `Authenticated` are identity/operating modes—**never** subscription plan names.

### 2.3 Entitlements

- Effective capabilities, usage limits, and feature access are derived dynamically by the centralized `EntitlementService`:
  `Entitlements = f(Identity Mode, Subscription Plan, Subscription Status, Feature Flags)`
- Subscription status states follow `SUBSCRIPTION-PLANS.md` (`Trial`, `Active`, `Past Due`, `Grace Period`, `Cancelled`, `Expired`, `Suspended`).

---

## 3. Cloud Dependency Classification & System Context

### 3.1 Three-Tier Cloud Dependency Model

| Category | Capabilities | Cloud Dependency |
|---|---|---|
| **A. Local Desktop Capabilities** | URL management; Guest Mode URL launching; local workspaces and folders (for Authenticated accounts, or Local Personal Profile if approved); verified browser detection and launching; local search; import/export; local backups; offline access to existing local data | **None** (100% local, works offline) |
| **B. Optional Personal Cloud Services** | Cloud backup; personal multi-device synchronization; cloud recovery | **Optional** (paid capability; local desktop workflows never require it) |
| **C. Cloud-Dependent Business / Enterprise Services** | Shared team workspaces; invitations and membership; Organization / Team Admin Panel; centralized team permissions and audit history; team collaboration | **Required** (collaborative multi-user state requires the cloud control plane) |

### 3.2 High-Level System Context

```text
+-----------------------------------------------------------------------------+
|                        User Desktop (Windows-first)                         |
|                                                                             |
|  +-----------------------------------------------------------------------+  |
|  |                    LinkOpener Desktop Application                     |  |
|  |  +-------------------------------+  +------------------------------+  |  |
|  |  |   React 19 + TS Frontend      |  |    Rust / Tauri 2 Core       |  |  |
|  |  |   - Views & Virtualization    |<-|    - Domain Services         |  |  |
|  |  |   - Onboarding & UI State     |  |    - SQLite Repository (WAL) |  |  |
|  |  +-------------------------------+  |    - Browser Engine          |  |  |
|  |                                     |    - Local Entitlements      |  |  |
|  |                                     +-------+--------------+-------+  |  |
|  +---------------------------------------------|--------------|----------+  |
|                                                |              |             |
|         +--------------------+-----------------+              v             |
|         v                    v                     +---------------------+  |
|  +---------------+  +--------------------+         | Installed Browsers  |  |
|  | Local SQLite  |  | OS Credential Mgr  |         | Chrome, Edge, FF,   |  |
|  | (app_data_dir)|  | (Auth/Session      |         | Brave, Opera        |  |
|  +---------------+  |  Tokens)           |         +---------------------+  |
|                     +--------------------+                                  |
+--------------------------------------+--------------------------------------+
                                       | HTTPS (V1+ Optional / Team)
                                       v
+-----------------------------------------------------------------------------+
|               LinkOpener Cloud Control Plane (V1+ Modular Monolith)         |
|                                                                             |
|  +--------------------+  +--------------------+  +-----------------------+  |
|  | Auth & Identity    |  | Entitlements &     |  | Optional Sync &       |  |
|  | (OIDC/OAuth2, MFA) |  | Billing Webhooks   |  | Cloud Backup          |  |
|  +--------------------+  +--------------------+  +-----------------------+  |
|  +--------------------+  +--------------------+  +-----------------------+  |
|  | Team / Org Service |  | Org Admin API      |  | Platform Admin        |  |
|  | (RBAC, Guests)     |  | (Tenant-Scoped)    |  | Portal/API (MFA)      |  |
|  +--------------------+  +--------------------+  +-----------------------+  |
|                                       |                                     |
|                                       v                                     |
|                   [Managed PostgreSQL + Object Storage]                     |
+-----------------------------------------------------------------------------+
```

---

## 4. Baseline Assessment & Current Limitations

Inspection of the current repository (`package.json`, `src-tauri/`, `src/`, `.github/workflows/release.yml`) shows:

- **Frontend (`src/App.tsx`):** A 557-line monolithic component holding all state, validation, settings, and launch triggers, with no router, state store, or list virtualization.
- **Mock Browser Fallback (`src/App.tsx` lines 77–94):** Hardcodes Chrome and Edge if `invoke("get_installed_browsers")` fails. **Contradicts PRD Section 6.1** and must be removed in MVP.
- **Persistence (`src/utils/storage.ts`):** Uses unversioned `localStorage` (`multi_browser_launcher_groups`, `multi_browser_launcher_default_browser`), lacking transactions, indexing, migrations, and corruption recovery.
- **Browser Engine (`src-tauri/src/browser/`):** Windows-only registry + path fallback returning `{ id, name, executable_path }` without capabilities, policy checks, private mode, profile selection, or launch queuing.
- **Security (`src-tauri/tauri.conf.json`):** `security.csp` is `null` (disabled), and app identity is `Multi Browser Launcher` (`com.nitin.multi-browser-launcher`).

---

## 5. Component Responsibilities

### 5.1 Desktop Frontend (React 19 + TypeScript)

- **Feature-Modular Structure:** Organize by domain (`onboarding`, `workspaces`, `urls`, `import-export`, `search`, `browser-engine`, `templates`, `workflows`, `entitlements`, `org-admin`, `settings`).
- **UI State Management:** Use a lightweight store (e.g., **Zustand**) for active workspace/folder context, active view (`Compact List`, `Table`, `Card`, `Domain/Group`), filter-aware bulk selection state (`{ selectAllMatchingFilter, excludedIds }`), and transient UI state.
- **Large-Collection Rendering:** Use list/table virtualization (e.g., `@tanstack/react-virtual`) to maintain constant DOM size for 10,000+ URLs.
- **Typed IPC Boundary:** All persistent reads/writes and OS operations pass through a typed Tauri `invoke` client.

### 5.2 Rust / Tauri 2 Core (Trusted Desktop Boundary)

- **Persistence & Migrations:** Owns the SQLite connection pool, WAL mode configuration, foreign-key enforcement, startup integrity checks, and versioned SQL migrations.
- **Domain Invariants:** Enforces canonical URL normalization, per-folder duplicate rules (`Allow | Warn | Prevent`, default `Warn`), Copy vs. Move metadata/history semantics, 30-day `Recently Deleted` lifecycle, and the local phases of guest-to-account migration.
- **Browser Intelligence & Launch Queue:** Performs verified executable detection, policy/capability probing, `http`/`https` URL validation, and bounded-concurrency async launch queuing.
- **Local Security:** Manages OS Credential Manager access (`keyring`) for auth/session tokens and verifies signed entitlement claims offline.

### 5.3 Cloud Control Plane (V1+ Modular Monolith)

- **Recommended Architecture:** A single **Modular Monolith API** backed by **Managed PostgreSQL** and **Object Storage** (for encrypted cloud backups, exports, and optional V1 evidence attachments).
- **Rationale:** Avoids microservices overhead while guaranteeing ACID transactions across accounts, organizations, RBAC permissions, subscriptions, and audit logs.

---

## 6. Data Ownership, Storage Model & Technical Assessment

### 6.1 Local Database Evaluation

| Option | Assessment | Decision |
|---|---|---|
| `localStorage` / JSON files | Lacks indexing, ACID transactions, and crash recovery; ~5–10 MB cap. | **Reject** (migrate legacy data out) |
| IndexedDB | Tied to WebView origin; awkward for Rust browser engine and atomic file backup. | **Reject** |
| `tauri-plugin-sql` (JS SQL) | Scatters SQL in frontend; weak enforcement of atomic local Copy/Move and migration state invariants. | **Reject** |
| **Rust-managed SQLite** | Local ACID transactions, FTS5 search, indexed queries for 50k+ URLs, single-file backup/recovery, clean Rust DAO boundary. | **Recommended** |

### 6.2 SQLite Configuration & Repository/DAO Boundaries

- **WAL Mode (`PRAGMA journal_mode = WAL;`):** Allows concurrent reads during background writes/sync and improves crash resilience.
- **Foreign Keys (`PRAGMA foreign_keys = ON;`):** Enforced on every connection to guarantee referential integrity across workspaces, folders, URLs, launch history, templates, and activity events.
- **FTS5 Full-Text Search:** Virtual FTS5 tables index URLs, domains, titles, notes, and tags for sub-50ms search across current or all workspaces, returning unified results that switch between Flat and Grouped views without re-querying.
- **Repository/DAO Layer:** Isolate all SQL inside Rust modules (`db::workspaces`, `db::folders`, `db::urls`, `db::duplicates`, `db::history`, `db::migrations`, `db::sync_outbox`). Business services never execute raw ad-hoc SQL from UI handlers.

### 6.3 Database Encryption Trade-Offs

- **Secrets & Tokens:** Must be stored in the **OS Credential Manager** (Windows Credential Locker via `keyring`), never in SQLite or `localStorage`.
- **Database File:**
  - *Default (MVP):* Rely on OS user-profile isolation and OS full-disk encryption (e.g., BitLocker). Keeps startup fast and local backup/recovery tools standard.
  - *Optional/Future Hardening:* **SQLCipher** (AES-256) with keys stored in the OS Credential Manager remains an option for privacy-sensitive or Enterprise deployments, trading slight query overhead and third-party DB inspection complexity for at-rest file encryption.

### 6.4 Migrations, Backup, Recovery & Integrity

- **Migrations:** Forward-only SQL scripts tracked in `schema_migrations` (`version`, `applied_at`, `checksum`). Before running migrations on startup, create a timestamped pre-migration backup using SQLite's online backup API.
- **Legacy Migration:** On first MVP launch, detect `multi_browser_launcher_groups` and `multi_browser_launcher_default_browser` in `localStorage`, import them into a default local workspace in SQLite, and retain a one-time migration marker.
- **Backup & Export:** Rolling local SQLite snapshots plus user-initiated portable exports (**JSON, CSV, TXT**) available on **all** modes and tiers (including Guest Mode and unsubscribed accounts).
- **Integrity & Recovery:** Run `PRAGMA quick_check;` on startup (`PRAGMA integrity_check;` on demand). If corruption is detected, halt writes and prompt the user to restore from the latest verified local snapshot.

---

## 7. Key Data Flows

### 7.1 First-Launch Experience & Account Timing Boundary

The product direction defines three first-launch choices (**Continue as Guest**, **Create Account**, **Sign In**), while [`docs/product/FEATURE-ROADMAP.md`](FEATURE-ROADMAP.md) (Section 7) schedules authentication and workspace sharing in **V1**. Because the source documents do not explicitly resolve whether minimal account creation or a Local Personal Profile ships in MVP, these boundaries are recorded in Section 13 as **open decisions requiring approval**:

- **Option A — Authentication Deferred to V1 (MVP Purely Local):**
  - MVP operates 100% locally and must **not** present fake or non-functional registration/login flows.
  - Guest Mode provides core URL launching without folders; if **Local Personal Profile** is separately approved for MVP, users can also organize local workspaces and folders without cloud authentication. Otherwise, `Create Account` / `Sign In` are clearly marked as unavailable/coming in V1 while preserving all local data for V1 migration.
- **Option B — Minimal Account Auth in MVP:**
  - MVP includes a minimal Auth API solely for `Create Account` and `Sign In` (unlocking Authenticated free-tier folder management and Guest-to-Account migration), while deferring team collaboration, cloud sync, and billing to V1.

### 7.2 Cross-System Guest-to-Account Migration & Launch History Preservation

When a user with local Guest data creates an account or signs in, authenticated account data may reside in **remote PostgreSQL** while guest data resides in **local SQLite**. A single SQLite transaction cannot atomically commit remote PostgreSQL changes. Therefore, migration uses a **four-phase, non-destructive, idempotent cross-system protocol** with explicit transaction boundaries:

- **Transaction Boundary Separation:**
  - **Local SQLite transactions** are atomic only for local SQLite state transitions (Phase A preparation and Phase C local finalization).
  - **Remote PostgreSQL transactions** are atomic for server-side account record creation, collision resolution, and server-side `launch_history` remapping (Phase B).
  - **Cross-system orchestration** achieves exactly-once logical effect via a stable `migration_batch_id`, idempotent server receipts, and non-destructive local finalization.

#### Phase A — Prepare (Local SQLite)

- Preserve all original guest data in local SQLite (`owner_scope = 'guest'`); never delete or overwrite guest records.
- Generate a stable `migration_batch_id` and persist a local `migration_runs` entry in `preparing` / `pending` state.
- Construct a migration manifest containing the guest URL records, metadata (notes, tags, favorites), and `launch_history` relationships to migrate.
- Preview workspace/folder collisions and duplicate-policy (`Allow`, `Warn`, `Prevent`) outcomes with the user before submission. If the user cancels, no migration is sent and all guest data remains untouched.

#### Phase B — Server-Side Migration (Atomic Remote PostgreSQL Transaction)

- Send the `migration_batch_id` and migration manifest to the authenticated account's backend API.
- Validate authorization and account ownership.
- Execute inside a **single server-side PostgreSQL transaction**:
  1. **Workspace & Folder Collision Handling:** For a new account, create the default personal workspace; for an existing account, never overwrite or delete existing workspaces, folders, or URLs—apply non-destructive suffixes (e.g., `Imported Guest Data`) or merge into the user-selected destination.
  2. **Duplicate Policy Enforcement (`Allow`, `Warn`, `Prevent`):** Under `Allow`/`Warn`, migrate records (flagging warnings under `Warn`); under `Prevent`, skip duplicates without failing the transaction and record them in the outcome.
  3. **Launch History Preservation & Remapping:** Remap `launch_history` foreign keys (`url_id`, `workspace_id`, `folder_id`) to the newly created/remapped account records while keeping timestamps, browser, launch mode, and outcome details intact. Existing account `launch_history` rows remain untouched.
  4. **Idempotency:** Record `migration_batch_id` and the durable receipt in a server-side `migration_receipts` table; if `migration_batch_id` already committed, return the existing receipt without re-creating records.
- Return a durable **migration receipt** with record-level outcomes (`migrated`, `skipped_duplicate`, `unresolved`, `requires_user_action`).

#### Phase C — Local Finalization (Atomic Local SQLite Transaction)

- **Only after** receiving a confirmed server migration receipt, execute a **local SQLite transaction** to:
  1. Mark successfully migrated guest records as migrated (or transition them to the local synced cache with their server-assigned IDs/mappings).
  2. Preserve skipped duplicate records (`Prevent`), unresolved records, and their associated `launch_history` in local guest storage or a recoverable `migration_staging` area—**no source record or history row is silently discarded or orphaned**.
  3. Retain `migration_batch_id`, receipt metadata, and record-level outcomes locally to reconcile any interrupted operations.
- Never delete original guest records before successful server confirmation.

#### Phase D — Recovery & Cancellation

- **Network Failure Before Server Commit:** The remote PostgreSQL transaction never committed; local guest data remains 100% intact. The user can retry safely with the same `migration_batch_id` or cancel with zero loss.
- **Server Commit Succeeds, Client Loses Response:** The client retains `migration_batch_id` in local `pending` state. On retry or reconnect, the client resends `migration_batch_id` (or queries the server receipt endpoint), retrieves the exact committed receipt idempotently, and completes Phase C without creating duplicate account records or orphaned `launch_history`.
- **Cancellation & Rollback:** Cancelling before server commit preserves all original guest data and relationships; any failed local or server transaction rolls back cleanly within its respective database boundary.
- **Migration Report:** Surfaces exact counts and details for **successfully migrated records**, **skipped duplicate records** (recoverable in guest storage/staging), **unresolved records**, and **records requiring user action**.

### 7.3 Browser Detection & Queued Launch Flow

1. **Detection:** Rust `BrowserAdapter` inspects OS registry/install paths (Windows `StartMenuInternet`, `App Paths`, standard directories) and verifies executable existence on disk.
2. **Capability Probing:** Evaluates `private_mode`, `multiple_windows`, `grouped_windows`, and `profile_selection`, returning `Supported | Unsupported | DisabledByPolicy | RequiresConfiguration`.
3. **Launch Execution:**
   - `EntitlementService` validates batch size against the active tier's launch limit (without restricting saved URL storage).
   - Rust validates every URL (`http://` or `https://` only), queues the batch with bounded concurrency, spawns browser processes via `Command::new(exec_path).args(&args)` (no shell interpolation), and records actual per-URL/batch success or failure in `launch_history`.

### 7.4 Optional Paid Cloud Synchronization & Conflict Handling (V1+)

Cloud backup and multi-device sync are optional paid capabilities. Local mutations always commit to SQLite first and queue idempotent operations (with client-generated `mutation_id`s) in `sync_outbox`.

1. **Conflict Classification (No Blind Last-Write-Wins):**
   - **Automatically Resolvable:**
     - Idempotent retries of the same `mutation_id`.
     - Disjoint field edits on different attributes of a record.
     - Append-only `activity_events` and `launch_history` (merged chronologically).
   - **Requires User Intervention or Explicit Fallback:**
     - *Simultaneous edits to the same field* (e.g., notes or URL edited offline on two devices): Preserve both versions (server version + conflict copy) and prompt the user to resolve.
     - *Deletes and tombstones (delete vs. edit):* Deleted records use soft-delete tombstones (`deleted_at`). If Device A deletes a record while Device B edits it offline, surface a recovery/restore prompt rather than silently discarding edits.
     - *Folder moves and structural conflicts:* Moving a URL into a folder deleted on another device, or cyclic folder reparenting, is rejected by server structural validation; affected items fall back to a safe recovery/root folder with user notification.
     - *Duplicate record collisions:* When synced additions collide under a folder's `Prevent` or `Warn` duplicate policy, `Warn` surfaces a duplicate notice and `Prevent` flags the conflict for user review rather than silently dropping data.
2. **Offline Queue Recovery & Retry:** `sync_outbox` retries with exponential backoff; transient network failures never block local reads, edits, or launches.
3. **Subscription Expiry During Pending Sync:** If a paid cloud subscription expires while `sync_outbox` has unsynced local changes, cloud sync pauses gracefully. **All local data and pending edits remain 100% intact and exportable on the device**; if the user re-subscribes within the cloud retention window, pending outbox mutations can resume cleanly.

---

## 8. Security, Tenant Isolation & Authorization Boundaries

### 8.1 Desktop Application Boundaries

- **Strict CSP:** Replace `"csp": null` in `tauri.conf.json` with a strict Content Security Policy blocking remote scripts and `eval`.
- **Minimal Capabilities:** Grant only required Tauri 2 permissions in `capabilities/default.json` (no unrestricted shell/filesystem access).
- **Command Injection Prevention:** Never pass URLs through `cmd /c` or `powershell`; validate `http`/`https` schemes in Rust before `Command::args()`.

### 8.2 Authentication & Session Management (V1+)

- **Methods:** Verified email/password, Google Sign-In, Microsoft Sign-In (OIDC/OAuth2) in V1; **Enterprise SSO (SAML/OIDC)** in Future.
- **MFA:** Optional for individual users; **mandatory** for Team Owners, Team Admins, and all Platform Administrators.
- **Session Revocation:** Short-lived access tokens + server-revocable refresh tokens stored in the OS Credential Manager. Member or guest removal revokes active sessions immediately.

### 8.3 PostgreSQL Tenant Isolation Evaluation (V1+)

To guarantee strict multi-tenant and workspace isolation in PostgreSQL, five controls are evaluated:

| Control | Role | Status / Trade-Off |
|---|---|---|
| **1. Authorization Checks at Every API Boundary** | Validate `actor_id`, `organization_id`, `workspace_id`, and RBAC permissions before invoking domain logic. | **Mandatory** |
| **2. Tenant-Aware Repository Enforcement** | Require `organization_id` / `workspace_id` on every repository method; disallow unscoped queries. | **Mandatory** |
| **3. Composite Tenant-Aware Foreign Keys** | Include `organization_id` / `workspace_id` in foreign keys (e.g., `(organization_id, workspace_id)`) to prevent cross-tenant linking at the schema level. | **Recommended** |
| **4. Mandatory PostgreSQL Row-Level Security (RLS)** | Enforce `tenant_id` / `organization_id` isolation inside PostgreSQL policies as a database-level backstop. | **Recommended (Pending Phase 05 Approval)** |
| **5. Automated Cross-Tenant Security Tests** | CI integration tests attempting cross-org reads, writes, and guest enumeration. | **Mandatory** |

*Compensating Controls & Residual Risk if RLS is Deferred:* If PostgreSQL RLS is deferred in Phase 05 due to connection-pooling/session-context complexity, tenant-aware repositories, composite tenant foreign keys, API boundary checks, and mandatory cross-tenant CI tests act as compensating controls; the residual risk is that a future developer bypassing the repository layer with raw SQL could query across tenants without a database-level policy backstop.

### 8.4 Two Separate Administration Control Planes

LinkOpener enforces a hard authorization boundary between its two administration systems:

| Dimension | Organization / Team Admin Panel (V1) | LinkOpener Platform Admin Panel (V1 Core / Future Adv.) |
|---|---|---|
| **Audience** | Customer Organization Owners & Authorized Admins (`Business` & `Enterprise`) | Internal LinkOpener Product Owner & Authorized Platform Admins |
| **Scope** | Single authorized organization (`organization_id`) | Global platform (users, organizations, plans, ops) |
| **V1 Capabilities** | Org details, members, invitations, roles, guests, shared workspaces/permissions, team campaigns/workflows, team audit/activity, usage/entitlements, security settings, ownership transfer, team notifications | **Core Operations (`FEATURE-ROADMAP.md` 4.10):** User management (view, search/filter, status, suspend/reinstate, support requests, subscription info), Organization management (view, details, status, investigation, authorized support access), Subscription management (plans, pricing, entitlements, limits, billing status), Core platform audit logs, Platform admin management (mandatory MFA, least privilege) |
| **Future Capabilities** | Extended enterprise policies & retention | **Advanced Operations (`FEATURE-ROADMAP.md` 5.5):** Platform-wide analytics & usage dashboards, feature availability & feature flags, system announcements & notifications, advanced security monitoring, maintenance & service configuration |
| **Auth & Isolation** | Org-scoped RBAC; **cannot** access global platform admin or other organizations | Dedicated internal auth scope, **mandatory MFA**, explicit least-privilege permissions |
| **Secrets Exposure** | Never exposes passwords, tokens, or secrets | Never exposes passwords, tokens, or secrets |

### 8.5 Platform Admin Exceptional Support Access

Any exceptional Platform Admin support access to customer data must satisfy five mandatory invariants:

1. **Explicitly Authorized:** Requires documented authorization (not ambient access).
2. **Scoped:** Restricted strictly to the target organization and specific resources needed for investigation.
3. **Time-Limited:** Bound to a short, explicit expiration window.
4. **Immutably Audited:** Every grant, action, and termination is recorded in immutable platform and/or organization audit logs with actor, timestamp, and reason.
5. **Automatically Revoked:** Access terminates automatically when the approved period expires.

*Unresolved Policy Decisions (Section 13):* Customer-consent workflow, break-glass approval rules, and emergency-access escalation policy remain open decisions requiring formal approval.

---

## 9. Subscription & Centralized Entitlement Architecture

- **Centralized `EntitlementService`:** Evaluates `(Identity Mode, Subscription Plan, Subscription Status, Feature Flags)` to return effective capabilities, usage limits, current usage, and remaining capacity.
- **Trusted Enforcement:**
  - Frontend uses entitlements strictly for UX (discoverable paid features, clear restriction explanations preserving current work, upgrade paths).
  - Rust desktop services and the V1 backend API enforce limits at trusted boundaries.
  - V1+ desktop clients cache a short-lived, server-signed entitlement token for offline enforcement.
- **Billing Provider Abstraction:** Encapsulate payment/webhook logic behind a `BillingProvider` interface in the V1 Modular Monolith so business logic is never coupled to a single payment processor.
- **Data Preservation:** Launch batch limits never delete or hide saved URLs; downgrades preserve all local and workspace data while blocking only new actions exceeding downgraded limits.

---

## 10. Distribution, Packaging & Update Security

- **Public GitHub Distribution:** Signed Windows desktop installers (NSIS/MSI) built via GitHub Actions and distributed through GitHub Releases.
- **Identity Alignment:** Rename `productName` and `identifier` from `Multi Browser Launcher` to `LinkOpener` before MVP release.
- **Signed Update Manifests & Verification:** Use `tauri-plugin-updater` with Ed25519-signed update manifests; the desktop client **must** verify update signatures before staging or installing any update.
- **Release Artifact Handling & Code Signing:** Publish SHA-256 checksums and build provenance alongside GitHub Release artifacts, and apply Windows Authenticode code signing in CI/CD to prevent SmartScreen warnings and tampering.
- **Update Failure Recovery & Offline Safety:**
  - Preserve existing `app_data_dir` and create a pre-migration database snapshot before launching an updated binary.
  - If an update download or signature verification fails, abort installation cleanly and continue running the current version.
  - If update servers/GitHub Releases are unreachable, fail silently/non-blockingly so normal offline desktop usage is never interrupted.
- **Platform Operations (Future):** Feature flags and system announcements (`FEATURE-ROADMAP.md` 5.5) use versioned, cacheable endpoints with safe offline defaults.

---

## 11. Important Technical Trade-Offs

| Decision | Chosen Approach | Alternative | Trade-Off & Rationale |
|---|---|---|---|
| **Local Storage** | Rust-managed SQLite (WAL + FTS5) | `localStorage` / IndexedDB / `tauri-plugin-sql` | Slightly more Rust DAO code in exchange for local ACID transactions, 50k+ URL performance, idempotent local migration staging, and clean sync readiness. |
| **Backend Topology (V1+)** | Single Modular Monolith + Postgres | Microservices | Trades independent service scaling for transactional consistency across orgs, RBAC, billing, and audit logs with low ops cost. |
| **Sync Conflict Model (V1+)** | Hybrid: Auto-resolve safe ops; user/fallback for destructive/structural conflicts | Naive Last-Write-Wins everywhere | Avoids silent data loss on simultaneous note edits, delete-vs-edit, and folder structural conflicts. |
| **Local DB Encryption** | OS disk encryption + OS Keyring for secrets (SQLCipher optional later) | Mandatory SQLCipher in MVP | Keeps MVP startup fast and local backup/recovery simple while protecting all auth/session tokens in OS Credential Manager. |
| **Admin Separation** | Separate API/auth boundaries for Org Admin vs. Platform Admin | Shared admin endpoints with role flag | Eliminates privilege-escalation paths between customer tenants and internal platform operations. |

---

## 12. MVP / V1 / Future Implementation Boundaries

- **MVP (Local Desktop Core — `FEATURE-ROADMAP.md` Section 3):**
  - Guest Mode (core URL launching, no folder management); local workspaces & folders (pending Section 7.1 / Section 13 resolution on Local Personal Profile vs. MVP Minimal Auth), Simple URLs, 4 views with virtualization, Smart Import/Export (TXT, CSV, JSON), folder-scoped Duplicate Management (`Warn` default), Bulk Copy/Move/Delete (`Recently Deleted` 30-day restore), FTS5 Global Search (Flat/Grouped), verified Browser Detection & Launch Engine + Launch History, SQLite persistence + migrations + local backups, updated `LinkOpener` packaging & signed updater.
  - *Excluded from MVP:* Cloud sync, billing/payments, team collaboration, Organization Admin Panel, Platform Admin Panel.
- **V1 (Professional, Accounts, Teams, Admin & Commercial — `FEATURE-ROADMAP.md` Section 4):**
  - Account registration/OIDC login + non-destructive Guest-to-Account migration (unless minimal auth is approved for MVP), free-tier vs. paid plans, Advanced Records & Templates, SEO Backlink Workflows & Reports, Immutable Activity History, Advanced Browser Modes (private mode, profiles, grouped windows where verified), Team & Guest Collaboration (RBAC, selective access, invitations), **Organization / Team Admin Panel** (`Business` & `Enterprise`), **LinkOpener Platform Admin Panel (Core Operations)**, Centralized Entitlements & Billing Integration, Optional Paid Cloud Backup/Sync.
- **Future (Enterprise & Platform Scale — `FEATURE-ROADMAP.md` Section 5):**
  - Enterprise SSO (SAML/OIDC), Advanced Audit Governance (custom retention, export, suspicious-access alerts), **LinkOpener Platform Admin Panel (Advanced Operations: analytics, feature flags, announcements, maintenance)**, Browser Workflow Automation & Integrations, macOS & Linux platform expansion.

---

## 13. Unresolved Decisions & Approval Register

| Item | Target Phase | Open Question / Action Required |
|---|---|---|
| **MVP Account Timing** | Phase 02 / 05 | Approve Option A (MVP purely local; accounts in V1) vs. Option B (minimal Auth API in MVP for `Create Account` / `Sign In` + Guest migration). |
| **Local Personal Profile in MVP** | Phase 02 / 05 | Decide whether MVP includes an unauthenticated Local Personal Profile for local workspaces/folders when auth is deferred to V1. |
| **PostgreSQL RLS Enforcement** | Phase 05 | Approve mandatory PostgreSQL Row-Level Security vs. compensating repository/FK/API controls. |
| **Platform Support-Access Policy** | Phase 05 / 10 | Define customer-consent workflow, break-glass approval rules, and emergency-access escalation policy. |
| **SQLite Rust Crate** | Phase 05 | Select `rusqlite` (with connection pool / `spawn_blocking`) vs. `sqlx` (async). |
| **Canonical URL Normalization** | Phase 05 | Define exact rules for trailing slashes, `www.`, query param ordering, fragments, and casing. |
| **Browser Capability Matrix** | Phase 04 / 08 | Verify exact CLI flags and policy keys for private mode, profiles, and grouped windows per browser/OS. |
| **V1 Backend & Auth/Billing Stack** | Phase 03 / 09 / 10 | Select Modular Monolith language/framework, OIDC provider, email service, and payment processor. |
| **Cloud Retention Grace Period** | Phase 03 / 10 | Define retention duration and export notifications after cloud subscription expiration. |
| **Code Signing & Update Hosting** | Phase 12 / 13 | Provision Windows Authenticode certificate and finalize `tauri-plugin-updater` release manifest hosting. |

---

## 14. Relationship to Other Documents

| Document | Responsibility |
|---|---|
| [`docs/product/PRD.md`](PRD.md) | Authoritative product requirements |
| [`docs/product/FEATURE-ROADMAP.md`](FEATURE-ROADMAP.md) | Release prioritization (MVP, V1, Future) |
| [`docs/product/SUBSCRIPTION-PLANS.md`](SUBSCRIPTION-PLANS.md) | Commercial packaging and entitlements |
| [`docs/product/SYSTEM-ARCHITECTURE.md`](SYSTEM-ARCHITECTURE.md) | Technical architecture, boundaries, and trade-offs |

---

**End of System Architecture & Technical Feasibility**
