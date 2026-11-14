# HugCall Dashboard - Architecture & Technical Design Document

## 1. Architectural Principles

HugCall Dashboard is architected as an enterprise-grade, multi-role administration and operations platform. It adheres to the following foundational engineering principles:

- **Feature-Based Modularity**: Capabilities are grouped into domain modules under `src/features/` with explicit public interfaces.
- **Single Source of Truth for Server State**: All asynchronous data fetching, caching, optimistic updates, and cache invalidation are governed by a centralized RTK Query `baseApi` instance.
- **Decoupled Business Logic**: Page components only orchestrate views; validation rules, API mutation triggers, and formatters reside in domain-specific hooks and schemas.
- **Defense in Depth**: Route guards and UI permission gates provide a seamless user experience, but all network requests are designed under the assumption of backend-enforced authorization and tenant scoping.

---

## 2. Application Layering

```
┌────────────────────────────────────────────────────────┐
│                      UI & Views                        │
│  (Page Modules, DashboardLayout, AuthLayout, Modals)   │
└───────────────────────────▲────────────────────────────┘
                            │
┌───────────────────────────┴────────────────────────────┐
│              Components & Domain Hooks                 │
│  (DataTable, PermissionGate, useAuth, React Hook Form) │
└───────────────────────────▲────────────────────────────┘
                            │
┌───────────────────────────┴────────────────────────────┐
│               State & API Abstraction                 │
│    (RTK Query Feature Endpoints, authSlice, Cache)     │
└───────────────────────────▲────────────────────────────┘
                            │
┌───────────────────────────┴────────────────────────────┐
│                   Network Boundary                     │
│       (MSW in Dev / Real REST Backend in Prod)         │
└────────────────────────────────────────────────────────┘
```

---

## 3. RBAC & Multi-Tenant Data Scoping

### Role Hierarchy
1. **SUPER_ADMIN**: Global system authority. Has full oversight over financial approvals, agency contracts, platform-wide configurations, audit ledgers, and operator delegations.
2. **ADMIN**: Day-to-day operational scope. Handles creator verification queues, community safety reports, temporary suspensions, and live stream terminations. Notice that sensitive financial disbursements (`withdrawals:approve`) are restricted by default.
3. **AGENCY**: Strictly tenant-scoped access. Agency operators can only read and manage records that belong to their tenant identifier (`agencyId`). They do not have access to platform-wide user lists or platform settings.

### Tenant Isolation Rule
Mock contracts and RTK Query hooks ensure that whenever an `AGENCY` user accesses `/api/v1/hosts` or `/api/v1/dashboard/metrics`, the query is automatically scoped with `agencyId`. The frontend treats client-side tenant parameters as hints and delegates final security assertions to the backend.

---

## 4. API & RTK Query Architecture

- **Base Instance**: Located at `src/services/api/baseApi.ts`.
- **Endpoint Injection**: Feature modules inject their queries and mutations via `baseApi.injectEndpoints({ ... })`.
- **Response Contract**:
  ```json
  {
    "success": true,
    "message": "Operation completed",
    "data": {},
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
  ```
- **Tag Invalidation**: High-risk mutations (e.g. `approveWithdrawal`, `banUser`, `terminateStream`) invalidate specific resource IDs as well as collection list tags (`LIST`), triggering background re-synchronization without page reloads.

---

## 5. Financial & High-Risk Workflow Standard

To eliminate floating-point arithmetic hazards:
1. **Minor Units (Cents)**: All monetary figures are passed as integer minor units (`amountMinor`).
2. **Precision Formatters**: Formatters in `src/lib/formatters.ts` utilize `Intl.NumberFormat` with explicit currency codes (`USD`) and locales (`en-US`).
3. **Audit Trails**: Every destructive or financial decision (Approval, Rejection, Ban, Termination) triggers a structured audit event in `AuditLogEntity`.

---

## 6. Testing Strategy

1. **Unit Tests (Vitest)**: Tests core domain rules, such as `hasPermission`, `hasRole`, currency formatters, and Zod schema validations.
2. **Component Tests (React Testing Library)**: Tests accessible components like `ConfirmDialog` to ensure double-submission prevention and dialog lifecycle callbacks.
3. **Integration & E2E (Playwright)**: Covers role-specific authentication, session restoration, and protected route access control.
