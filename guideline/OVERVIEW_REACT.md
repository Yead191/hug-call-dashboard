# Dashboard Overview: React (Vite) integration

This page covers the top of the admin dashboard: the **total cards**, the **monthly bar chart** under them, and the **Pending Actions** list. Both are admin-only (SUPER_ADMIN, SUB_ADMIN).

Swagger: `{API}/docs`, tag **Super Admin › Dashboard**.

---

## 1. Setup

`.env` in the Vite project:

```env
VITE_API_URL=http://192.168.0.103:5001/api/v1
```

Use your API domain in production. Every request sends `Authorization: Bearer <accessToken>`, using the token you already get from login.

The chart example uses Recharts:

```bash
npm i recharts
```

---

## 2. The APIs

### 2.1 Total cards: `GET /dashboard/overview`

No query parameters.

```json
{
  "success": true,
  "message": "Dashboard overview retrieved successfully",
  "data": {
    "totalUsers": 1250,
    "totalHosts": 84,
    "totalAgencies": 6,
    "totalCoinsPurchased": 452000,
    "totalPurchaseAmount": 38900
  }
}
```

| field | meaning |
|---|---|
| `totalUsers` | accounts with role USER |
| `totalHosts` | accounts with role HOST |
| `totalAgencies` | accounts with role AGENCY |
| `totalCoinsPurchased` | coins bought, **successful payments only** |
| `totalPurchaseAmount` | money (৳) paid for those coins |

### 2.2 Monthly chart: `GET /dashboard/overview/monthly`

| query | type | default | notes |
|---|---|---|---|
| `year` | integer | current year | 2020 or later, never in the future |
| `metric` | `revenue` \| `coins` \| `users` | `revenue` | what each bar counts |

- `revenue`: money (৳) paid in successful payments
- `coins`: coins bought in successful payments
- `users`: new app sign-ups (USER + HOST accounts)

```json
{
  "success": true,
  "message": "Monthly overview retrieved successfully",
  "data": {
    "year": 2026,
    "metric": "revenue",
    "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    "data": [1200, 1850, 2400, 3100, 2900, 3600, 4100, 3800, 4500, 5200, 4800, 0],
    "total": 37450
  }
}
```

Rules you can rely on:
- `labels` and `data` **always have 12 items**, Jan to Dec, at the same index. A month with nothing in it is `0`. You never need to fill gaps.
- `total` is the sum of the 12 values.
- Months are counted in Bangladesh time (Asia/Dhaka), so the server already handles late-night payments. Do not shift dates on the client.
- In the current year, months that have not happened yet come back as `0`.

### 2.3 Pending Actions: `GET /dashboard/overview/pending-actions`

No query parameters. `items` is already in display order, and each item carries the card's `label` and `description`, so the list can render straight from the response.

```json
{
  "success": true,
  "message": "Pending actions retrieved successfully",
  "data": {
    "total": 172,
    "items": [
      { "key": "hostVerification", "label": "Host Verification", "description": "Application awaiting review", "available": true, "count": 24 },
      { "key": "withdrawalRequests", "label": "Withdrawal Requests", "description": "Awaiting processing", "available": false, "count": null },
      { "key": "diamondBuyRequests", "label": "Diamond Buy Requests", "description": "Awaiting processing", "available": true, "count": 148 },
      { "key": "agencyApplications", "label": "Agency Applications", "description": "New agency registrations", "available": false, "count": null },
      { "key": "reports", "label": "Reports & Safety Flags", "description": "User violations pending", "available": false, "count": null }
    ]
  }
}
```

| key | counts | click goes to |
|---|---|---|
| `hostVerification` | host applications still pending | host verification list (`GET /user/host-verify`) |
| `diamondBuyRequests` | coin purchases with payment status `pending` | payments list (`GET /payment/admin`) |
| `withdrawalRequests` | not built yet | |
| `agencyApplications` | not built yet | |
| `reports` | not built yet | |

- `available: false` means the feature does not exist on the server yet, and `count` is `null`. Show "Coming soon" (or hide the row). **Do not show `0`**, because 0 would tell the admin that nothing is waiting.
- `total` adds up only the counts that are not `null`. Show it as the "Total" badge.
- When a feature is built, the server flips it to `available: true` and returns a number. The same component then works without a change.

### 2.4 Errors

| status | when | what to show |
|---|---|---|
| 400 | bad `metric`, or `year` before 2020 or in the future | should not happen if you only offer valid options in the dropdowns |
| 401 | token missing or expired | refresh the token or send the user to login |
| 403 | logged in, but not SUPER_ADMIN / SUB_ADMIN | hide the dashboard |

The error message is in `errorMessages[0].message` (or `message`).

---

## 3. Code

### 3.1 Types and API calls: `src/api/dashboard.ts`

```ts
export type Overview = {
  totalUsers: number;
  totalHosts: number;
  totalAgencies: number;
  totalCoinsPurchased: number;
  totalPurchaseAmount: number;
};

export type MonthlyMetric = "revenue" | "coins" | "users";

export type MonthlyOverview = {
  year: number;
  metric: MonthlyMetric;
  labels: string[];
  data: number[];
  total: number;
};

const API = import.meta.env.VITE_API_URL;

async function get<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.errorMessages?.[0]?.message ?? body.message ?? "Request failed");
  }
  return body.data as T;
}

export const getOverview = (token: string) => get<Overview>("/dashboard/overview", token);

export type PendingActionItem = {
  key: "hostVerification" | "withdrawalRequests" | "diamondBuyRequests" | "agencyApplications" | "reports";
  label: string;
  description: string;
  available: boolean;
  count: number | null;
};

export type PendingActions = { total: number; items: PendingActionItem[] };

export const getPendingActions = (token: string) => get<PendingActions>("/dashboard/overview/pending-actions", token);

export const getMonthlyOverview = (token: string, year: number, metric: MonthlyMetric) =>
  get<MonthlyOverview>(`/dashboard/overview/monthly?year=${year}&metric=${metric}`, token);
```

If the project already has an axios instance with the token interceptor, use that instead of `get`. The paths and types stay the same.

### 3.2 Total cards: `src/components/OverviewCards.tsx`

```tsx
import { useEffect, useState } from "react";
import { getOverview, type Overview } from "../api/dashboard";

const fmt = new Intl.NumberFormat("en-US");

export function OverviewCards({ token }: { token: string }) {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOverview(token).then(setData).catch((e) => setError(e.message));
  }, [token]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p>Loading…</p>;

  const cards = [
    { label: "Total Users", value: fmt.format(data.totalUsers) },
    { label: "Total Hosts", value: fmt.format(data.totalHosts) },
    { label: "Total Agencies", value: fmt.format(data.totalAgencies) },
    { label: "Coins Purchased", value: fmt.format(data.totalCoinsPurchased) },
    { label: "Purchase Amount", value: `৳${fmt.format(data.totalPurchaseAmount)}` },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl border p-4">
          <p className="text-sm text-gray-500">{c.label}</p>
          <p className="mt-1 text-2xl font-semibold">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
```

### 3.3 Monthly bar chart: `src/components/MonthlyChart.tsx`

A metric toggle and a year dropdown sit above the chart. Changing either one calls the API again.

```tsx
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getMonthlyOverview, type MonthlyMetric, type MonthlyOverview } from "../api/dashboard";

const METRICS: { key: MonthlyMetric; label: string }[] = [
  { key: "revenue", label: "Revenue" },
  { key: "coins", label: "Coins" },
  { key: "users", label: "New Users" },
];

const FIRST_YEAR = 2020; // match the server's minimum, or use your launch year
const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, i) => thisYear - i);

const fmt = new Intl.NumberFormat("en-US");
const formatValue = (metric: MonthlyMetric, v: number) =>
  metric === "revenue" ? `৳${fmt.format(v)}` : fmt.format(v);

export function MonthlyChart({ token }: { token: string }) {
  const [metric, setMetric] = useState<MonthlyMetric>("revenue");
  const [year, setYear] = useState(thisYear);
  const [result, setResult] = useState<MonthlyOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false; // ignore a slow old response after a quick toggle
    setLoading(true);
    setError("");
    getMonthlyOverview(token, year, metric)
      .then((r) => !cancelled && setResult(r))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [token, year, metric]);

  // Recharts wants an array of objects.
  const rows = result ? result.labels.map((month, i) => ({ month, value: result.data[i] })) : [];

  return (
    <div className="rounded-xl border p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {METRICS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMetric(m.key)}
              className={`rounded-lg px-3 py-1 text-sm ${metric === m.key ? "bg-black text-white" : "bg-gray-100"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border px-2 py-1">
          {YEARS.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {result && (
        <p className="mb-2 text-sm text-gray-500">
          {year} total: <b>{formatValue(metric, result.total)}</b>
        </p>
      )}

      {error ? (
        <p className="text-red-600">{error}</p>
      ) : result && result.total === 0 && !loading ? (
        <p className="py-16 text-center text-gray-400">No data for {year}</p>
      ) : (
        <div style={{ opacity: loading ? 0.5 : 1 }}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(v) => fmt.format(v)} />
              <Tooltip formatter={(v: number) => formatValue(metric, v)} />
              <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
```

### 3.4 Pending Actions: `src/components/PendingActions.tsx`

```tsx
import { useEffect, useState } from "react";
import { getPendingActions, type PendingActions as Data } from "../api/dashboard";

export function PendingActions({ token, onOpen }: { token: string; onOpen?: (key: string) => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getPendingActions(token).then(setData).catch((e) => setError(e.message));
  }, [token]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p>Loading…</p>;

  return (
    <div className="rounded-xl border p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Pending Actions</h3>
          <p className="text-sm text-gray-500">Workflows requiring operational or executive sign-off</p>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{data.total} Total</span>
      </div>
      <ul className="divide-y">
        {data.items.map((item) => (
          <li
            key={item.key}
            onClick={() => item.available && onOpen?.(item.key)}
            className={`flex items-center justify-between py-3 ${item.available ? "cursor-pointer" : "opacity-50"}`}
          >
            <div>
              <p className="font-medium">{item.label}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>
            {item.available ? (
              <span className="text-lg font-semibold">{item.count}</span>
            ) : (
              <span className="text-xs text-gray-400">Coming soon</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

Refresh it after an admin approves or rejects something (call the API again), so the counts drop right away.

### 3.5 Page

```tsx
<OverviewCards token={token} />
<div className="mt-6">
  <MonthlyChart token={token} />
</div>
<div className="mt-6">
  <PendingActions token={token} onOpen={(key) => navigate(`/pending/${key}`)} />
</div>
```

The examples use Tailwind classes. Swap them for your own styles if the project does not use Tailwind.

---

## 4. Checklist

- [ ] Show the dashboard only to SUPER_ADMIN and SUB_ADMIN. The server returns 403 for other roles anyway.
- [ ] The metric toggle and year dropdown only offer valid values (`revenue` / `coins` / `users`, 2020 to the current year).
- [ ] Revenue shows `৳`. Coins and users are plain numbers.
- [ ] Show a "No data" message when `total` is 0. Do not render an empty chart.
- [ ] Pending Actions: show "Coming soon" for `available: false`, never `0`.
- [ ] Keep the old chart on screen, dimmed, while the next one loads. Do not blank it on every toggle.
