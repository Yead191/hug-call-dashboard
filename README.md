# HugCall Dashboard

Enterprise-grade, multi-role administration and operations platform for **HugCall Live**. Built with modern React 19, TypeScript strict mode, Vite, Tailwind CSS v4, RTK Query, and Mock Service Worker (MSW).

---

## 🚀 Product Overview & Roles

HugCall Dashboard provides a dark-only, high-performance operations interface for managing live streaming broadcasts, talent networks, financial payout settlements, in-app diamond economics, community moderation, and security auditing.

The application enforces strict **Role-Based Access Control (RBAC)** across three primary roles:

1. **SUPER_ADMIN**: Full platform-level operational and financial authority. Manages admins, agency contracts, platform settings, diamond economics, and high-risk payout disbursements.
2. **ADMIN**: Operational community safety, ID verification approvals, content moderation, user suspensions, and live stream overseer desk.
3. **AGENCY**: Multi-tenant scoped portal for talent agencies to oversee contracted hosts, monitor stream milestones, calculate monthly commission shares, and distribute wholesale diamonds.

---

## 🛠️ Technology Stack

- **Core**: React 19, TypeScript (Strict mode), Vite, React Router v7, Tailwind CSS v4, Radix UI Primitives, Lucide React icons.
- **State & Data Fetching**: Redux Toolkit (RTK), React-Redux, RTK Query (`fetchBaseQuery`, centralized tag invalidation, endpoint injection).
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`.
- **Data Presentation**: TanStack Table v8 (server-side pagination, sorting, search, column state), Recharts.
- **Mock Service Worker**: MSW v3 (network-level interception under `/api/v1/*` with realistic response latency and contracts).
- **Notifications & Error Boundaries**: Sonner, `react-error-boundary`.
- **Testing**: Vitest, React Testing Library, `@testing-library/jest-dom`, JSDOM, Playwright E2E.

---

## 🔑 Demo Login Credentials

For demonstration and local development, the login screen provides 1-click quick-fill buttons for each role:

| Role | Email Address | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **SUPER_ADMIN** | `superadmin@hugcall.com` | `Password123!` | Platform-wide root access, financial payouts, admin setup |
| **ADMIN** | `admin@hugcall.com` | `Password123!` | Safety moderation, verification queue, bans, suspensions |
| **AGENCY** | `agency@hugcall.com` | `Password123!` | Scoped to **Royal Stars Media** (`agn-001`) hosts & earnings |

---

## ⚙️ Prerequisites & Installation

### Requirements
- Node.js `>= 20` (Tested on Node.js `v24.22.1`)
- npm `>= 10`

### Setup Steps
```bash
# 1. Clone repository and navigate into project directory
cd d:/Projects/hug-call/hug-call-dashboard

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Start development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Development & Verification Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite local development server on port 3000 |
| `npm run build` | Compiles TypeScript strictly (`tsc`) and builds production bundle (`vite build`) |
| `npm run preview` | Locally previews the optimized production build |
| `npm run lint` | Runs ESLint analysis across all source modules |
| `npm test` | Executes Vitest test suite for RBAC, formatters, and component logic |
| `npm run test:watch` | Runs Vitest in interactive watch mode |
| `npm run test:e2e` | Runs Playwright end-to-end integration tests |

---

## 🎨 Design System & Brand Palette

The dashboard is strictly dark-themed (no theme toggle):
- **Main Dashboard Background**: `#130538`
- **Sidebar Surface**: `#1F1142`
- **Card / Table Surface**: `#2A1A50`
- **Primary Accent**: `#6DF8FB` (Cyan)
- **Secondary Accent**: `#A78BFA` (Violet)
- **Status Indicators**:
  - Success: `#22C55E`
  - Warning: `#F59E0B`
  - Danger: `#F87171`
  - Live broadcast: `#6DF8FB` (Pulsing ring)

---

## 📂 Architecture & Directory Structure

```
src/
├── app/                  # Application root, Redux store, and providers
│   ├── store/            # Redux Toolkit store, root reducer, middleware
│   ├── providers/        # ErrorBoundary, Redux Provider, Toaster
│   └── App.tsx           # Session resolution & RouterProvider entry
├── assets/               # Branding assets (favicon, flame logo)
├── components/
│   ├── common/           # Shared reusable components
│   │   ├── AppLogo/      # Favicon + HugCall branding
│   │   ├── DataTable/    # TanStack Table engine with loading & empty states
│   │   ├── DataTablePagination/ # Server-side pagination controls
│   │   ├── ConfirmDialog/ # Accessible destructive/financial modal
│   │   ├── PermissionGate/ # Declarative action-level permission wrapper
│   │   ├── PageHeader/   # Standardized page title, actions & description
│   │   ├── StatCard/     # KPI card with trend indicator & badges
│   │   ├── StatusBadge/  # Visual status badges (Active, Banned, etc.)
│   │   ├── SearchInput/  # Debounced remote search control
│   │   └── PageLoader/   # Brand-styled loading spinner
│   └── ui/               # Headless primitive wrappers
├── config/               # App configuration, validated environment, navigation
├── features/             # Feature-based business modules
│   ├── auth/             # Login, Forgot Password, sessions, schemas
│   ├── dashboard/        # Role-specific executive telemetry dashboards
│   ├── users/            # User directory, profile inspection, bans
│   ├── hosts/            # Host broadcaster directory
│   ├── verification/     # Government ID verification queue
│   ├── agencies/         # Agency partnerships & contracts
│   ├── host-management/  # Agency talent roster management
│   ├── withdrawals/      # Financial payout review & approval
│   ├── buy-requests/     # Diamond purchase approval
│   ├── reports/          # Moderation & community safety incidents
│   ├── live-streams/     # Real-time stream monitor & termination
│   ├── party-rooms/      # Multi-seat audio/voice rooms
│   ├── games/            # Mini-games & gift multipliers
│   ├── diamond-packages/ # Diamond store denominations & tiers
│   ├── earnings-commissions/ # Agency earnings & settlement records
│   ├── diamonds-sell/    # Wholesale diamond distribution
│   ├── help-center/      # Operations & escalation desk
│   ├── audit-logs/       # Immutable security audit ledger
│   └── settings/         # Platform, security, and account preferences
├── hooks/                # useAuth, useDebounce, usePermissions
├── layouts/              # AuthLayout and DashboardLayout (Navbar, Sidebar, GlobalSearch)
├── lib/                  # Utilities, date formatters, precision currency formatters
├── mocks/                # MSW browser worker, Node test server, mock fixtures
├── routes/               # Centralized routes, route guards (Protected, Public, Role, Permission)
├── services/             # Centralized baseApi RTK Query, tag invalidations, error normalizer
└── types/                # Domain models, RBAC permission matrix types
```

---

## 🔒 Security & RBAC Implementation

### 1. Granular Resource:Action Permissions
All capabilities are modeled as `resource:action` strings (e.g., `withdrawals:approve`, `users:ban`, `live_streams:moderate`, `agency_hosts:view`).

### 2. Multi-Tenant Agency Scoping
Agency users are strictly confined to their own `agencyId` in mock contracts and selectors. Client-supplied agency parameters are treated as untrusted tenant boundaries.

### 3. Declarative Permission Gates
Buttons and destructive controls are wrapped with `<PermissionGate>`:
```tsx
<PermissionGate permission="withdrawals:approve">
  <button onClick={handleApprove}>Approve Payout</button>
</PermissionGate>
```

---

## 🔄 Backend Migration (Replacing MSW with Real API)

When migrating from MSW to a live production backend:
1. Update `.env`:
   ```env
   VITE_ENABLE_MOCK_API=false
   VITE_API_URL=https://api.hugcall.com/api/v1
   ```
2. MSW will automatically stay dormant in browser startup (`src/main.tsx`).
3. RTK Query (`src/services/api/baseApi.ts`) is pre-configured with `credentials: "include"` for production HttpOnly cookie authorization.
4. No page components or feature APIs need to be rewritten, because all endpoints conform to `/api/v1/*` response envelopes (`{ success, data, meta, message }`).

---

## 📄 License
Commercial enterprise application &copy; HugCall HQ.
