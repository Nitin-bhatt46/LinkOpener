# LinkOpener

## Product Requirements Document (PRD)

- **Document version:** 1.0
- **Status:** Initial consolidated draft
- **Product category:** Desktop Productivity & Browser Workflow Management
- **Platform:** Windows first; cross-platform expansion subject to technical validation.

---

## 1. Product Vision

LinkOpener will evolve from a simple multi-browser URL launcher into a professional **URL and Browser Workflow Management Platform**.

It will help individuals, SEO professionals, agencies and teams organize large collections of URLs, launch them efficiently across browsers, manage professional workflows and collaborate securely.

The product should provide more than URL storage and opening. It should become a central workspace for managing browser-based work.

### Product Pillars

1. URL Workspace Management
2. Browser Intelligence
3. Advanced Browser Launch Engine
4. Professional Workflow Management
5. Team Collaboration and Security
6. Productivity and Automation
7. Subscription and Feature Entitlements

---

## 2. Target Customers

| Customer | Primary need |
|---|---|
| Individual professionals | Organize and open frequently used URLs |
| SEO professionals | Manage backlink opportunities and campaigns |
| SEO agencies | Manage multiple clients and campaigns |
| Researchers | Organize research websites and resources |
| Developers | Manage development and testing URLs |
| Teams | Collaborate through shared workspaces |

### Primary Commercial Use Case: SEO Agencies

An agency should be able to:

- Create a workspace for each client.
- Organize backlink opportunities into folders.
- Import opportunities from Excel or CSV.
- Store target URLs, anchor text and submission details.
- Open selected submission websites in browser batches.
- Track submission progress.
- Record published backlink URLs and follow-up dates.
- Generate campaign reports.

> **Important (Scope Boundary):** LinkOpener initially manages and tracks backlink workflows. Opening a submission website does not automatically create a backlink.

---

## 3. Core Product Architecture

### 3.1 Global Navigation

The application should provide:

- Dashboard
- Favorites
- Recently Used
- Workspaces
- Global Search
- Launch History
- Templates
- Reports
- Team Management
- Settings
- Subscription and Billing

*Unresolved decision:* Exact navigation grouping will be finalized during UI/UX design.

### 3.2 Workspace Management

Users can create multiple independent workspaces.

Examples:

- SEO Client A
- SEO Client B
- Development
- Research
- Personal

Each workspace has its own:

- Folder hierarchy
- URL collections
- Advanced workflow records
- Templates and workflow configurations
- Workspace members and permissions
- Workspace activity context

**Confirmed decisions:**

- Global Favorites and Recently Used URLs are shared across workspaces.
- Favorites should reference their original URL records rather than create unnecessary duplicate records.

### 3.3 Folder Management

Requirements:

- Root folders and nested folders.
- Rename, delete, reorder and organize folders.
- Move and copy URLs across folders and workspaces.
- Workspace-specific folder hierarchy.
- Subscription-based folder and nesting entitlements.

*Unresolved decision:* Exact folder quotas and nesting limits remain to be finalized.

### 3.4 Duplicate URL Management

Duplicate handling is configured independently for each folder.

| Mode | Behavior |
|---|---|
| Allow | Accept duplicates without warnings |
| Warn | Accept duplicates and notify the user |
| Prevent | Block duplicate additions |

**Confirmed decisions:**

- **Default:** Warn.
- Duplicate detection operates within the selected folder, not across other folders.
- Provide one-click cleanup while preserving one occurrence of each duplicate.

The duplicate analyzer should report:

- Total URL entries.
- Unique URLs.
- Duplicate occurrences.
- Number of distinct duplicated URLs.

*Example:* 120 entries, 110 unique URLs, 10 duplicate occurrences and 5 distinct duplicated URLs.

*Unresolved decision:* Exact URL normalization rules must be defined before implementation.

---

## 4. URL Management

### 4.1 URL Record Types

Two record types are supported:

**Simple URL**
- URL.
- Optional notes.
- Optional tags.
- Lightweight management.

**Advanced Record**
- Structured information.
- Template-based fields.
- Workflow status.
- Follow-up details.
- Activity history.

### 4.2 URL Views

Support four views:

1. Compact List
2. Table
3. Card
4. Domain/Group View

**Confirmed decision:** Users should be able to change views without losing their workspace context.

### 4.3 Smart Import

Two import modes:

- **Smart Extraction:** Extract HTTP/HTTPS URLs from arbitrary pasted text.
- **Line-Based Import:** Treat each line as an entry.

Requirements:

- Provide a preview before importing, with the ability to switch modes.
- Support TXT, CSV and JSON imports and appropriate export/backup functionality.

### 4.4 Bulk Selection

Support:

- Checkboxes.
- Shift-click range selection.
- Ctrl-click individual selection.
- Select All.
- Selected-item count.

**Confirmed decision:** Select All must select every record matching active filters, including off-screen or paginated results.

### 4.5 Bulk Operations

**Copy**
- Copy URL and associated metadata, notes, tags, anchor text and category.
- Reset submission status, follow-up dates and activity history.
- Preserve the original record.

**Move**
- Preserve all metadata and workflow information.
- Preserve submission status, follow-up dates and complete activity history.
- Change location only.

**Delete**
- Confirmation showing affected record count.
- Move deleted records into Recently Deleted.
- Allow restoration within 30 days.
- Permanently remove records after 30 days or through explicit manual deletion.

---

## 5. Search

Global search supports:

- Current workspace.
- All workspaces.

Search results support:

- **Flat view:** One unified list with workspace and folder information.
- **Grouped view:** Results organized by workspace and folder.

**Confirmed decision:** Users can switch between these views without rerunning the search.

Search should support URL, domain and relevant record information, with filters appropriate to record type and workspace.

---

## 6. Browser Intelligence

### 6.1 Browser Detection

Automatically detect installed browsers.

Initial browser targets:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Brave
- Opera

Additional browsers can be evaluated later.

**Confirmed decisions:**

- Browser detection must be verified against actual installed executables and operating-system capabilities.
- Never show a browser as available merely because it appears in a mock list.

### 6.2 Browser Capability Model

The application should detect and communicate browser capabilities.

Examples:

- Private/incognito launch support.
- Multiple-window behavior.
- Browser profile selection.
- Launch argument support.
- Executable availability.

Show clear capability states:

- Supported
- Unsupported
- Disabled by browser policy
- Requires configuration

### 6.3 Launch Modes

Support the following launch behaviors:

- **Single Window:** URLs open as tabs in one browser window.
- **Multiple Windows:** URLs open across multiple windows.
- **Grouped Windows:** URL groups open in separate windows.
- **Normal Mode.**
- **Private/Incognito Mode.**

**Confirmed decision:** Browser-specific limitations must be handled honestly.

*Unresolved decision:* Exact window grouping controls and profile behavior require technical validation.

### 6.4 Launch Batch Limits

Subscription limits apply to the maximum number of URLs in one launch batch.

*Proposed starting values (illustrative, not finalized commercial entitlements):*

| Package concept | URLs per launch batch |
|---|---:|
| Starter | 10 |
| Professional | 50 |
| Power/Business | 100+ |

**Confirmed decisions:**

- Saved URL storage is separate from launch batch limits.
- Saved collections should not be deleted or restricted merely because a launch limit is reached.

---

## 7. Templates and Workflow Management

### 7.1 Templates

Support:

- Built-in templates.
- User-created templates.
- Editing and duplication.
- Workspace-specific templates.
- Global templates.

Templates define the structure of advanced records.

**Confirmed scope exclusion:** Custom field creation outside the template system is not currently an approved requirement.

### 7.2 Workflow Statuses

Provide predefined default statuses and allow customization.

Users can:

- Add statuses.
- Rename statuses.
- Reorder statuses.
- Remove statuses.

Each template can have its own workflow.

**Confirmed decision:** Removing a status requires reassignment of affected records. Never silently discard their workflow state.

### 7.3 Workflow Transitions

Template creators configure allowed status transitions.

Support both flexible and restrictive workflows.

### 7.4 Bulk Workflow Updates

Validate every selected record independently.

Results should distinguish:

- Successfully updated.
- Skipped.
- Failed.

**Confirmed decision:** Ineligible records remain unchanged, with a clear reason.

### 7.5 Activity History

Activity history is available for advanced records.

Record events such as:

- Creation.
- Status changes.
- Metadata edits.
- Notes.
- Follow-up changes.
- Moves and copies.

**Confirmed decisions:**

- History is chronological and immutable. Corrections create new events rather than rewriting historical events.
- Simple URL records do not automatically receive advanced-record activity history.

---

## 8. Collaboration and Team Management

### 8.1 Collaboration Model

Support both individual and team usage.

- Individual users have private workspaces.
- Teams can collaborate through shared workspaces.

### 8.2 Team Roles

Built-in roles:

- Owner
- Admin
- Editor
- Viewer

Also support custom roles with individually configured permissions.

### 8.3 Workspace Access

Support:

- Organization-wide workspace access.
- Selective workspace access.

**Recommended default:** Selective access should be the recommended default for agencies managing multiple clients.

### 8.4 Role Assignment

Use global default roles with workspace-specific overrides.

**Confirmed decisions:**

- A workspace override takes precedence over the member's global default role.
- Removing the override restores the global default.

### 8.5 Invitations

Support:

- Direct email invitations.
- Secure configurable invitation links.

Invitation links should support:

- Single-use and multiple-use modes.
- Usage limits.
- Expiration.
- Revocation.
- Role assignment.
- Workspace restrictions.

Eligibility rules should support:

- Anyone with a valid link.
- Approved email domains.
- Specific permitted email addresses.
- Mandatory administrator approval.

**Confirmed decision:** Team invitations must be associated with verified identities.

### 8.6 Authentication

Planned authentication methods:

- Verified LinkOpener account/email.
- Google sign-in.
- Microsoft sign-in.
- Enterprise SSO.

*Phasing / validation note:* Enterprise SSO can be introduced progressively after provider and implementation feasibility are validated.

### 8.7 Multi-Factor Authentication

- Optional MFA for individual users.
- Mandatory MFA for team owners and administrators.

Potential methods include authenticator apps, email codes and passkeys/security keys.

### 8.8 Ownership

Each workspace has:

- One primary owner.
- Multiple co-owners.

**Confirmed decisions:**

- Primary ownership must be identifiable and transferable.
- Before removing a member who owns critical resources, mandatory ownership transfer must occur.
- The replacement owner must be selected before access is revoked.

### 8.9 Member Removal

Support immediate and scheduled removal.

When removal takes effect:

- Revoke workspace access.
- Revoke active sessions.
- Preserve records and activity history.
- Record the removal in audit history.

---

## 9. Guest Access

### 9.1 Guest Permissions

Support configurable guest access.

Permission examples:

- View.
- Comment.
- Provide feedback.
- Launch URLs.
- Other explicitly granted actions.

**Confirmed decisions:**

- Guests can only access explicitly assigned workspaces.
- They cannot see other clients' workspaces.
- Guest activity must be tracked.

### 9.2 Guest Access Duration

Support both:

- Permanent access until manually revoked.
- Temporary access with a custom expiration date.

### 9.3 Guest Notifications

- Notification recipients are configurable: Administrators, Guests, or Both.
- Reminder timing is configurable.
- Notification channels are configurable: Email or In-app notifications.
- Administrators can enforce security-critical notifications.

### 9.4 Guest Audit History

Record complete permitted guest activity, including:

- Invitations.
- Acceptance.
- Expiration.
- Revocation.
- Login activity.
- Workspace views.
- URL launches.
- Comments.
- Permitted modifications.
- Downloads.
- Other permitted actions.

Include actor, timestamp, workspace and action details.

---

## 10. Audit and Security Governance

### 10.1 Audit Retention

- Retention periods are configurable according to organizational requirements and subscription entitlements.
- Support audit export and safeguards against accidental deletion.

### 10.2 Audit Permissions

- Owners and administrators receive default audit access.
- Additional viewing and export permissions can be granted through custom roles or individual member permissions.

### 10.3 Audit Visibility

Support configurable visibility:

- Organization-wide.
- Selected workspaces.

**Recommended default:** Assigned-workspace access is the recommended default for non-admin members.

### 10.4 Security Alerts

**Recommended default:** Critical security alerts enabled.

Administrators should be able to configure:

- Event types.
- Recipients.
- Severity.
- Delivery channels.

Important events include member removal, ownership transfer, guest revocation, administrator assignment and suspicious access patterns.

*Unresolved decision:* Suspicious-access detection requires separate technical and security design.

---

## 11. Administration Systems

LinkOpener must provide two distinct administration systems with strict authorization boundaries.

### 11.1 Organization / Team Admin Panel

Available to customers with eligible Business/Team or Enterprise subscriptions.

The organization owner or authorized administrators can:

- Manage organization details.
- Manage members and invitations.
- Assign and manage roles.
- Manage guest access.
- Create and manage shared workspaces.
- Configure workspace permissions.
- Manage team campaigns and workflows.
- View team activity and audit history.
- Monitor member and guest usage.
- Monitor subscription entitlements and usage limits.
- Manage organization security settings.
- Transfer organization ownership.
- Configure team-level notifications.

**Confirmed decisions:**

- Organization administration must respect all role, permission, guest, ownership, and audit requirements defined in Sections 8, 9, and 10.
- Organization administrators must only manage organizations and resources they are explicitly authorized to access.

### 11.2 LinkOpener Platform Admin Panel

This is an internal administration system for the LinkOpener product owner and authorized platform administrators.

*Proposed capabilities:*

**User Management**
- View registered users.
- Search and filter users.
- View account status.
- Suspend and reinstate accounts.
- Manage account support requests.
- View relevant account and subscription information.

**Organization Management**
- View all organizations.
- View organization details.
- Manage organization status.
- Investigate organization-level issues.
- Provide controlled support access where authorized.

**Subscription Management**
- Create and manage subscription plans.
- Configure plan pricing.
- Configure feature entitlements.
- Configure usage limits.
- Manage subscription status.
- View billing and payment status.

**Platform Management**
- Platform analytics and usage.
- Feature availability and feature flags.
- System announcements and notifications.
- Security monitoring.
- Platform audit logs.
- Platform administrator management.
- Maintenance and service configuration.

### 11.3 Administrative Security and Isolation

**Confirmed security requirements:**

- The Organization / Team Admin Panel and LinkOpener Platform Admin Panel must have separate authorization boundaries.
- Organization administrators cannot access global platform administration.
- Organization administrators cannot manage other organizations.
- Platform administrators require explicitly assigned permissions.
- Sensitive administrative actions must be audited.
- Multi-Factor Authentication (MFA) is required for platform administrators.
- Support least-privilege permissions across both administration systems.
- Never expose passwords, secrets, or authentication tokens in either admin panel.
- Any exceptional support access to customer data must be explicitly authorized, scoped, time-bounded, and audited.

---

## 12. Subscription and Commercial Model

LinkOpener is intended to be a commercial product with subscription-based feature entitlements.

*Proposed package concepts:*

- Starter
- Professional
- Power/Business
- Enterprise

*Proposed entitlement dimensions:*

- URLs per launch batch.
- Folder and nesting limits.
- Workspaces.
- Team members.
- Guest access.
- Advanced templates.
- Workflow capabilities.
- Audit history and retention.
- Browser launch features.
- Reports.
- Automation.
- Enterprise authentication.

*Unresolved decisions:* Exact prices, package names, quotas and entitlement matrices are not finalized.

**Confirmed architectural decision:** The entitlement system should be centralized rather than scattering plan-specific checks throughout the application.

---

## 13. Non-Functional Requirements

### Performance

- Efficient handling of large URL collections.
- Virtualized lists where appropriate.
- Stable record identities.
- Responsive filtering and search.
- Optimized bulk operations.
- Launch queue for large batches.

### Reliability

- Clear launch success and failure reporting.
- No simulated success when browser launching fails.
- Graceful handling of missing browsers.
- Safe persistence and recovery.
- Reliable imports and exports.

### Security

- Secure team and guest authentication.
- Enforced workspace isolation.
- Least-privilege permissions.
- Protected audit records.
- Secure session revocation.
- Safe storage of sensitive credentials and tokens.
- Review of Tauri permissions and application security configuration.

### Usability

- Premium, polished desktop interface.
- Clear information hierarchy.
- Responsive layouts.
- Keyboard accessibility.
- Consistent interaction patterns.
- Understandable error and empty states.

### Maintainability

- Modular architecture.
- Clear separation between UI, domain logic and persistence.
- Centralized entitlements and permission checks.
- Testable browser capability abstractions.
- Versioned data migrations.

---

## 14. Existing Application Baseline

The existing LinkOpener application uses:

- React 19.
- TypeScript.
- Vite.
- Tauri 2.
- Rust.
- Windows registry-based browser detection.
- Local storage for current URL groups and default browser.

Existing functionality includes basic URL entry, groups, browser selection and launching.

The current launch implementation does not yet provide the full capability model, private-mode management, configurable window strategies or professional workflow system described in this PRD.

The current application is the starting point—not the final architecture.

---

## 15. Proposed Delivery Roadmap

| Phase | Scope | Deliverable |
|---|---|---|
| 01 | Product requirements | Approved PRD |
| 02 | Feature prioritization | MVP, V1 and future roadmap |
| 03 | Commercial model | Plans and entitlements |
| 04 | Technical feasibility | Browser capability and platform research |
| 05 | System architecture | Approved architecture and data model |
| 06 | UI/UX design | Complete Google Stitch design |
| 07 | Core implementation | Workspace and URL management |
| 08 | Browser engine | Detection and launch capabilities |
| 09 | Professional workflows | Templates, SEO records and reports |
| 10 | Collaboration | Teams, guests and permissions |
| 11 | Security and commercial system | Audit, licensing and billing |
| 12 | Quality assurance | Testing and release validation |
| 13 | Production release | Packaged commercial product |

---

## 16. Acceptance Principles

The product will not be considered ready merely because screens are implemented.

Every major capability must have:

1. Clear business requirements.
2. Defined user flows.
3. Permission and entitlement rules.
4. Error and edge-case handling.
5. Acceptance criteria.
6. Automated tests where applicable.
7. Manual validation of critical workflows.

Security, data isolation and browser launch behavior must be verified rather than assumed.

---

## 17. Open Decisions and Validation Register

These are not reasons to stop the PRD. They are items to resolve during the appropriate phase.

| Item | Required action |
|---|---|
| URL normalization | Define exact duplicate comparison rules |
| Subscription limits | Finalize quotas and entitlements |
| Pricing | Conduct commercial research |
| Browser capabilities | Verify behavior per browser and operating system |
| Window grouping | Define detailed launch behavior |
| Browser profiles | Verify technical feasibility |
| Cross-platform support | Assess Windows, macOS and Linux |
| Authentication and SSO | Select providers and architecture |
| Notification delivery | Select email and in-app infrastructure |
| Audit retention | Define supported retention periods |
| Suspicious activity | Define detection rules and false-positive handling |
| Data architecture | Finalize persistence and synchronization strategy |
| Platform support access | Define customer consent, scoping, and time-bound audit rules for exceptional support access |
| Feature flags & announcements | Select delivery mechanism for platform feature flags and system announcements |

---

## PRD Completion Status

**Initial consolidated draft completed.**

This document captures the current approved product direction and the major decisions from discovery. It does not silently finalize commercial values or technical details that still require validation.

**Next phase:** Feature Prioritization — MVP vs V1 vs Future.

The objective is to decide what must exist in the first commercially usable release, what follows immediately, and what should wait until later versions.
