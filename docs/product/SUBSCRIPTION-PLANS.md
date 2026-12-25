# LinkOpener — Subscription Plans & Feature Entitlements

- **Document version:** 1.0
- **Status:** Proposed commercial model
- **Parent documents:**
  - [`docs/product/PRD.md`](PRD.md)
  - [`docs/product/FEATURE-ROADMAP.md`](FEATURE-ROADMAP.md)

---

## 1. Purpose

Define the proposed commercial packaging, subscription structure and feature entitlement model for LinkOpener.

This document establishes:

- Subscription plan structure.
- Feature availability by plan.
- Usage-limit categories.
- Entitlement enforcement principles.
- Upgrade and downgrade behavior.
- Data ownership and protection.
- Technical requirements for subscription management.

> **Note:** All prices, exact quotas and final commercial terms remain unapproved until separately validated.

---

## 2. Subscription Plans

LinkOpener will use four proposed subscription tiers.

### 2.1 Starter

**Target:** Individual users and beginners.

**Purpose:** Provide a genuinely useful URL and browser management experience.

*Proposed capabilities:*
- Core URL management.
- Basic personal workspaces.
- Basic folder organization.
- URL import and export.
- Duplicate detection.
- Bulk URL operations.
- Global Favorites.
- Recently Used.
- Basic search.
- Standard browser launching.
- Basic launch history.

### 2.2 Professional

**Target:** SEO professionals, researchers and power users.

**Purpose:** Provide advanced productivity and professional URL workflows.

*Proposed capabilities:*
- Everything in Starter.
- Expanded workspace and folder capabilities.
- Advanced templates.
- Advanced URL records.
- SEO campaign management.
- Workflow configuration.
- Advanced browser launch capabilities where supported.
- Higher launch batch entitlement.
- Advanced reports.
- Expanded history capabilities.

### 2.3 Business

**Target:** Agencies and collaborative teams.

**Purpose:** Support client management and shared professional workflows.

*Proposed capabilities:*
- Everything in Professional.
- Organization / Team Admin Panel:
  - Organization details, member/invitation management, and role assignment.
  - Shared workspace creation, workspace permissions, and guest access management.
  - Team campaigns, workflow oversight, and team-level notifications.
  - Team activity history, basic audit access, and member/guest usage monitoring.
  - Subscription entitlement/usage monitoring, organization security settings, and ownership transfer.
- Team-level reporting.

### 2.4 Enterprise

**Target:** Larger organizations.

**Purpose:** Provide enterprise security, administration and governance.

*Proposed capabilities:*
- Everything in Business.
- Enterprise SSO.
- Advanced Organization / Team Admin capabilities (organization-wide security policies, extended audit governance and retention, enterprise reporting).
- Advanced integrations.
- Enterprise deployment and support capabilities, subject to commercial validation.

---

## 3. Feature Entitlement Matrix

*Proposed matrix (subject to commercial review before launch):*

| Feature | Starter | Professional | Business | Enterprise |
|---|---|---|---|---|
| URL management | Yes | Yes | Yes | Yes |
| Personal workspaces | Yes | Yes | Yes | Yes |
| Multiple workspaces | Limited | Expanded | Expanded | Expanded |
| Nested folders | Limited | Expanded | Expanded | Expanded |
| Import/export | Basic | Advanced | Advanced | Advanced |
| Duplicate detection | Yes | Yes | Yes | Yes |
| Bulk operations | Yes | Yes | Yes | Yes |
| Global search | Basic | Advanced | Advanced | Advanced |
| Browser launching | Standard | Advanced | Advanced | Advanced |
| Advanced templates | No | Yes | Yes | Yes |
| SEO workflows | No | Yes | Yes | Yes |
| Advanced reports | No | Yes | Yes | Yes |
| Team collaboration | No | No | Yes | Yes |
| Guest collaboration | No | No | Yes | Yes |
| Custom roles | No | No | Yes | Yes |
| Organization / Team Admin Panel | No | No | Yes | Yes |
| Advanced audit governance | No | No | Basic | Advanced |
| Enterprise SSO | No | No | No | Yes |

> **Note:** This is a proposed matrix. Exact entitlements must be reviewed before commercial launch. Security protections, data ownership and export access must not be removed from lower plans. The **LinkOpener Platform Admin Panel** is an internal system for the product owner and authorized platform administrators and is not a customer-facing subscription entitlement.

---

## 4. Usage Limit Categories

The entitlement system should support configurable limits for:

1. Maximum URLs per launch batch.
2. Number of workspaces.
3. Root folder count.
4. Nested folder depth.
5. Team member count.
6. Guest count.
7. Template availability.
8. Advanced workflow availability.
9. Audit retention.
10. Reporting capabilities.

### 4.1 Launch Batch Limits

*Illustrative starting values from the PRD (not finalized commercial commitments):*

| Plan | Illustrative maximum URLs per launch |
|---|---:|
| Starter | 10 |
| Professional | 50 |
| Business | 100+ |
| Enterprise | Custom |

**Confirmed decisions:**
- These values are not finalized commercial commitments.
- The launch limit applies to one launch operation, not the number of saved URLs.

### 4.2 Saved URL Storage

**Confirmed decisions:**
- Saved URL storage must remain separate from launch batch limits.
- Do not delete, overwrite or silently hide saved URL records when a launch limit is reached.
- Storage quotas, if introduced, must have clear rules and data-preservation safeguards.

### 4.3 Workspace and Folder Limits

- Workspace and folder quotas should be configurable through entitlements.
- *Unresolved decision:* Exact quotas and nesting depth remain open commercial decisions.

### 4.4 Team and Guest Limits

- Business and Enterprise plans should support configurable member and guest limits.
- Administrators must be able to see current usage and remaining capacity.

---

## 5. Entitlement Architecture

**Confirmed architectural decisions:**
- The application must use a centralized entitlement system.
- Do not scatter hardcoded subscription checks throughout the frontend or backend.

The entitlement service should provide:

- Plan identification.
- Feature availability.
- Usage limits.
- Current usage.
- Remaining capacity.
- Subscription status.
- Effective entitlement state.
- Upgrade requirements.

- Every restricted action must be checked at the appropriate trusted application boundary.
- Frontend checks are for user experience, not security enforcement.
- Backend or trusted application services must independently enforce relevant entitlements.

---

## 6. Subscription Lifecycle

Support the following subscription states:

- Trial, if introduced.
- Active.
- Past Due.
- Grace Period.
- Cancelled.
- Expired.
- Suspended.

> **Unresolved decisions:** Exact payment provider, billing intervals and grace-period durations remain unresolved.

The system must handle subscription state transitions without damaging user data.

---

## 7. Upgrade Behavior

When users upgrade:

- Apply newly available entitlements.
- Preserve existing workspaces and records.
- Unlock eligible features.
- Update applicable usage limits.
- Communicate the effective plan clearly.

Upgrades must not require users to recreate existing data.

---

## 8. Downgrade Behavior

**Confirmed decision:** Downgrading must never silently delete existing user data.

When current usage exceeds the new plan:

- Preserve existing records.
- Preserve workspace contents.
- Preserve existing team and guest records.
- Prevent new actions that exceed the downgraded limits where appropriate.
- Explain which restrictions apply.
- Offer upgrade and export options.
- Provide a clear recovery path if the user upgrades again.

Do not automatically delete folders, URLs, campaigns or team history.

Security-related restrictions must not be bypassed through downgrade behavior.

---

## 9. Feature Restriction Experience

When a user attempts to access a restricted feature:

1. Explain which feature is restricted.
2. Identify the required plan.
3. Explain what the upgrade unlocks.
4. Show the current plan.
5. Provide an upgrade path.
6. Preserve the user's current work.

- Do not use misleading error messages.
- Avoid interrupting unrelated workflows with unnecessary upgrade prompts.

---

## 10. Subscription Administration

Provide a subscription and usage area showing:

- Current plan.
- Subscription status.
- Billing information.
- Current usage.
- Available capacity.
- Enabled features.
- Upgrade and downgrade options.
- Renewal or expiration information.

Business and Enterprise administrators should also see relevant team usage and entitlements.

---

## 11. Security and Data Ownership Principles

The following principles apply to every subscription tier:

- Users retain ownership of their saved data.
- Subscription limits cannot bypass workspace isolation.
- Frontend-only entitlement enforcement is insufficient.
- Downgrades must not silently delete records.
- Users must have appropriate data export options.
- Authentication and authorization protections are not optional paid upgrades.
- Guest and team permissions must remain enforced.
- Expired or revoked access must be respected.
- Critical security controls must not be weakened by subscription changes.

---

## 12. Technical Requirements

The future subscription architecture should include:

1. Centralized plan definitions.
2. Centralized feature entitlement definitions.
3. Configurable usage limits.
4. Subscription state management.
5. Usage tracking.
6. Trusted entitlement enforcement.
7. Billing integration abstraction.
8. Upgrade and downgrade handling.
9. Subscription event history.
10. Testing for entitlement boundaries.

- Plan definitions should be configurable without rewriting business logic.
- The architecture should avoid coupling the product to a single payment provider unnecessarily.

---

## 13. Open Commercial Decisions

The following remain unresolved:

- Final subscription prices.
- Monthly and annual billing.
- Free trial availability.
- Exact workspace quotas.
- Exact folder quotas.
- Exact team member quotas.
- Exact guest quotas.
- Exact audit retention entitlements.
- Final launch batch limits.
- Payment provider.
- Taxes and regional billing.
- Refund and cancellation policies.
- Enterprise support commitments.

> **Important:** These decisions require commercial validation and must not be invented during implementation.

---

## 14. Relationship to Other Documents

| Document | Responsibility |
|---|---|
| `PRD.md` | Product requirements |
| `FEATURE-ROADMAP.md` | Release prioritization |
| `SUBSCRIPTION-PLANS.md` | Commercial packaging and entitlements |
| `SYSTEM-ARCHITECTURE.md` | Technical architecture |
| `DATABASE-DESIGN.md` | Data model and persistence |
| `DESIGN-SYSTEM.md` | UI/UX design standards |

---

**End of Subscription Plans & Feature Entitlements**
