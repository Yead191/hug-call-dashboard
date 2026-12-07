# User Management: React (Vite) integration

This page covers the **User Management** screens of the admin dashboard:

1. the user list, with status tabs, search, filters and "Load more" (cursor paging);
2. the user details page: profile, stats, and an activity timeline.

All APIs are admin-only (SUPER_ADMIN, SUB_ADMIN). Admin accounts never appear in the list and cannot be opened here.

Swagger: `{API}/docs`, tag **Super Admin › Dashboard**. Setup (`VITE_API_URL`, the `get` helper, the Bearer token) is the same as in [OVERVIEW_REACT.md](OVERVIEW_REACT.md).

---

## 1. The APIs

| API | What it gives |
|---|---|
| `GET /dashboard/users` | one page of users |
| `GET /dashboard/users/status-counts` | the number on each status tab |
| `GET /dashboard/users/:id` | one user: profile + stats + latest 10 activities |
| `GET /dashboard/users/:id/activity` | that user's full activity, page by page |

### 1.1 User list: `GET /dashboard/users`

| query | values | default | notes |
|---|---|---|---|
| `status` | `all` \| `active` \| `banned` \| `suspended` \| `unverified` | `all` | the status tab |
| `searchTerm` | text, max 100 | | any part of the name, email or phone, not case-sensitive (`rak` finds `Rakib`) |
| `role` | `USER` \| `HOST` \| `AGENCY` | all three | |
| `gender` | `MALE` \| `FEMALE` | | |
| `sortBy` | `createdAt` \| `name` \| `coins` \| `level` | `createdAt` | |
| `sortOrder` | `asc` \| `desc` | `desc` | |
| `limit` | 1 to 100 | 20 | |
| `cursor` | text | | `nextCursor` from the previous page |

**Status tabs.** A user is in exactly one of `active`, `banned`, `suspended`, `unverified`, so those four add up to `all`.

| tab | who |
|---|---|
| All | everyone |
| Active | email verified and not banned |
| Banned | permanently banned by an admin; account stays restricted until an admin unbans |
| Suspended | temporarily banned by an admin until `bannedUntil` |
| Unverified | email not verified yet, not banned |

Response:

```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "pagination": { "limit": 20, "hasMore": true, "nextCursor": "WyIyMDI2LTExLTAy..." },
  "data": [
    {
      "_id": "665f1c2e8b3a4d0012ab34cd",
      "name": "Rakib",
      "email": "rakib@example.com",
      "contact": "01700000000",
      "profile": "/image.png",
      "role": "USER",
      "gender": "MALE",
      "country": "Bangladesh",
      "city": "Dhaka",
      "level": 3,
      "verified": true,
      "isBanned": false,
      "host": false,
      "hostStatus": "pending",
      "coins": 1200,
      "totalFollowers": 42,
      "createdAt": "2026-11-02T08:15:00.000Z"
    }
  ]
}
```

`profile` is a path. Show it as `{API}{profile}`, where `{API}` is the server origin without `/api/v1`.

**How cursor paging works.** This list uses cursor paging, not page numbers:

1. First request: no `cursor`.
2. If `pagination.hasMore` is `true`, the next request sends `cursor=<pagination.nextCursor>` with **exactly the same** `status`, `searchTerm`, `role`, `gender`, `sortBy`, `sortOrder` and `limit`.
3. On the last page `hasMore` is `false` and `nextCursor` is `null`.
4. When any filter, the search or the sort changes, **throw the list away and start again without a cursor**. An old cursor with new filters gives a wrong list.

There is no total and no "page 5 of 12". This fits a **Load more** button or infinite scroll. Use `status-counts` for totals.

A broken cursor returns 400 (`Invalid cursor. Start again without a cursor`). Reload from the first page.

### 1.2 Tab numbers: `GET /dashboard/users/status-counts`

Takes the same `searchTerm`, `role` and `gender` as the list (no `status`, no paging), so the badges match the list.

```json
{ "success": true, "data": { "all": 1340, "active": 1204, "banned": 18, "suspended": 6, "unverified": 112 } }
```

### 1.3 User details: `GET /dashboard/users/:id`

```json
{
  "success": true,
  "message": "User details retrieved successfully",
  "data": {
    "user": {
      "_id": "665f1c2e8b3a4d0012ab34cd",
      "name": "Rakib",
      "email": "rakib@example.com",
      "role": "USER",
      "verified": true,
      "isBanned": false,
      "coins": 300,
      "totalCoinsSpent": 950,
      "totalCoinsReceived": 200,
      "hostStatus": "pending",
      "totalFollowers": 42,
      "totalFollowing": 10,
      "totalFriends": 6,
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    "stats": {
      "purchases": { "successCount": 3, "coins": 3000, "amount": 270, "pendingCount": 1, "failedCount": 0 },
      "gifts": { "sentCount": 12, "coinsSent": 900, "receivedCount": 0, "coinsReceived": 0 },
      "partyShares": { "coinsSent": 0, "coinsReceived": 0 },
      "adminCredits": { "count": 1, "coins": 200 },
      "calls": { "total": 8, "outgoing": 6, "incoming": 2, "connected": 5, "totalDurationSeconds": 1840 },
      "lives": { "count": 0, "totalDurationSeconds": 0, "giftCoins": 0 },
      "partyRooms": { "hosted": 0 },
      "games": { "bets": 20, "coinsBet": 400, "coinsWon": 350 },
      "supportTickets": 1,
      "referrals": { "referredCount": 2, "referredBy": null },
      "blocks": { "blocked": 1, "blockedBy": 0 }
    },
    "recentActivity": {
      "total": 57,
      "items": [ /* same shape as the activity API, newest 10 */ ]
    }
  }
}
```

`user` has the full profile (everything on the account except the password), so the profile card can show any field you need: `dateOfBirth`, `language`, `location`, `callRate`, `hostAppliedAt` and so on. Fields that were never set are missing, so guard them (`user.city ?? "—"`).

| stat | meaning |
|---|---|
| `purchases` | `coins` and `amount` (৳) count successful payments only |
| `gifts` | gifts sent and received, and their coins |
| `partyShares` | party room coin shares sent / received |
| `adminCredits` | coins an admin added to this account |
| `calls` | `connected` = calls that actually ran (duration > 0) |
| `lives` | lives hosted, total live time, and gift coins earned in them |
| `games` | bets placed, coins bet, coins won |
| `referrals.referredBy` | who invited this user (`{ referrer: { name, profile, role }, status }`), or `null` |
| `blocks` | how many people this user blocked, and how many blocked them |

Durations are in seconds. Format them as `30m 40s` or `1h 2m`.

Errors: 404 (`User not found`) for an unknown id or an admin account. 400 for an id that is not a valid ObjectId.

### 1.4 Activity timeline: `GET /dashboard/users/:id/activity`

| query | values | default |
|---|---|---|
| `category` | `purchase` \| `wallet` \| `call` \| `live` \| `support` \| `social` \| `account` | all |
| `page` | 1+ | 1 |
| `limit` | 1 to 100 | 20 |

This one uses **page numbers** (`pagination: { page, limit, total, totalPage }`), so a normal paginator works.

Every item has the same shape:

```json
{
  "_id": "665f1c2e8b3a4d0012ab9001",
  "type": "GIFT_SENT",
  "at": "2026-12-05T18:20:00.000Z",
  "data": { "coins": 50, "giftName": "Rose", "giftEmoji": "🌹", "quantity": 1, "live": "665f..." },
  "otherUser": { "_id": "665f...", "name": "Star Host", "profile": "/image.png", "role": "HOST" }
}
```

| type | category | `data` | `otherUser` | suggested text |
|---|---|---|---|---|
| `PURCHASE` | purchase | coins, amount, status, transactionId | null | Bought 1,000 coins for ৳90 (success) |
| `GIFT_SENT` | wallet | coins, giftName, giftEmoji, quantity, live / partyRoom | receiver | Sent 🌹 Rose ×1 (50 coins) to Star Host |
| `GIFT_RECEIVED` | wallet | same, plus credited | sender | Got 🌹 Rose from … |
| `PARTY_SHARE_SENT` | wallet | coins, partyRoom | receiver | Shared 100 coins with … |
| `PARTY_SHARE_RECEIVED` | wallet | coins, partyRoom | sender | Got 100 coins from … |
| `ADMIN_CREDIT` | wallet | coins | null | Admin added 200 coins |
| `GAME_BET` | wallet | coins | null | Bet 20 coins in a game |
| `GAME_WIN` | wallet | coins | null | Won 40 coins in a game |
| `CALL` | call | direction (`OUTGOING` / `INCOMING`), callType, status, durationSeconds | the other person | Video call to Star Host, 2m 0s |
| `LIVE` | live | title, status, startedAt, endedAt, endReason | null | Went live: "…" |
| `PARTY_ROOM` | live | title, status, endedAt, endReason | null | Hosted party room "…" |
| `SUPPORT_TICKET` | support | ticketNo, subject, issueType, status | null | Opened ticket SUP-… |
| `FOLLOWED` | social | isMutual | who they followed | Followed … |
| `BLOCKED` | social | (empty) | who they blocked | Blocked … |
| `REFERRED` | social | status | who they referred | Referred … |
| `HOST_APPLIED` | account | hostStatus | null | Applied to be a host (pending) |
| `SIGNED_UP` | account | loginType | null | Joined with google |

`otherUser` can be `null` even for types that normally have one, for example when that account was deleted. Show "Deleted user" then.

New types may be added later. Show unknown types with a plain fallback text instead of crashing.

---

## 2. Code

### 2.1 Types and API calls: `src/api/users.ts`

Uses the same `get` helper as `src/api/dashboard.ts`. Export it from there, or move it to `src/api/client.ts`.

```ts
import { get } from "./client";

export type UserStatus = "all" | "active" | "banned" | "suspended" | "unverified";

export type UserRow = {
  _id: string;
  name: string;
  email: string;
  contact?: string;
  profile: string;
  role: "USER" | "HOST" | "AGENCY";
  gender: "MALE" | "FEMALE";
  country?: string;
  city?: string;
  level: number;
  verified: boolean;
  isBanned: boolean;
  host: boolean;
  hostStatus: "pending" | "approved" | "rejected";
  coins: number;
  totalFollowers: number;
  createdAt: string;
};

export type UserListFilters = {
  status: UserStatus;
  searchTerm?: string;
  role?: "USER" | "HOST" | "AGENCY";
  gender?: "MALE" | "FEMALE";
  sortBy?: "createdAt" | "name" | "coins" | "level";
  sortOrder?: "asc" | "desc";
  limit?: number;
};

export type CursorPage<T> = {
  data: T[];
  pagination: { limit: number; hasMore: boolean; nextCursor: string | null };
};

export type ActivityItem = {
  _id: string;
  type: string;
  at: string;
  data: Record<string, any>;
  otherUser: { _id: string; name: string; profile?: string; role: string } | null;
};

export type UserDetails = {
  user: UserRow & Record<string, any>;
  stats: Record<string, any>;
  recentActivity: { total: number; items: ActivityItem[] };
};

const API = import.meta.env.VITE_API_URL;

const toQuery = (params: Record<string, string | number | undefined>) =>
  new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "") as [string, string][],
  ).toString();

// The list needs `pagination` from the top of the response, so it reads the body itself.
export async function getUsers(token: string, filters: UserListFilters, cursor?: string | null) {
  const res = await fetch(`${API}/dashboard/users?${toQuery({ ...filters, cursor: cursor ?? undefined })}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.errorMessages?.[0]?.message ?? body.message ?? "Request failed");
  return { data: body.data, pagination: body.pagination } as CursorPage<UserRow>;
}

export const getStatusCounts = (token: string, f: Omit<UserListFilters, "status" | "sortBy" | "sortOrder" | "limit">) =>
  get<Record<UserStatus, number>>(`/dashboard/users/status-counts?${toQuery(f)}`, token);

export const getUserDetails = (token: string, id: string) => get<UserDetails>(`/dashboard/users/${id}`, token);

export async function getUserActivity(token: string, id: string, page: number, category?: string) {
  const res = await fetch(`${API}/dashboard/users/${id}/activity?${toQuery({ page, limit: 20, category })}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.errorMessages?.[0]?.message ?? body.message ?? "Request failed");
  return body as { data: ActivityItem[]; pagination: { page: number; limit: number; total: number; totalPage: number } };
}
```

### 2.2 List hook with "Load more": `src/hooks/useUserList.ts`

This holds the cursor rules in one place: reset when the filters change, append on Load more, and ignore late answers from old filters.

```ts
import { useCallback, useEffect, useRef, useState } from "react";
import { getUsers, type UserListFilters, type UserRow } from "../api/users";

export function useUserList(token: string, filters: UserListFilters) {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const version = useRef(0); // bumps on every filter change

  const key = JSON.stringify(filters);

  // Filters changed: start again from the first page.
  useEffect(() => {
    const v = ++version.current;
    setRows([]);
    setCursor(null);
    setLoading(true);
    setError("");
    getUsers(token, filters)
      .then((page) => {
        if (v !== version.current) return; // an older request finished late
        setRows(page.data);
        setCursor(page.pagination.nextCursor);
        setHasMore(page.pagination.hasMore);
      })
      .catch((e) => v === version.current && setError(e.message))
      .finally(() => v === version.current && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, key]);

  const loadMore = useCallback(() => {
    if (!cursor || loading) return;
    const v = version.current;
    setLoading(true);
    getUsers(token, filters, cursor)
      .then((page) => {
        if (v !== version.current) return;
        setRows((old) => [...old, ...page.data]);
        setCursor(page.pagination.nextCursor);
        setHasMore(page.pagination.hasMore);
      })
      .catch((e) => v === version.current && setError(e.message))
      .finally(() => v === version.current && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, key, cursor, loading]);

  return { rows, hasMore, loading, error, loadMore };
}
```

Small helper for the search box, so the API is not called on every key press:

```ts
// src/hooks/useDebounce.ts
import { useEffect, useState } from "react";
export function useDebounce<T>(value: T, ms = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
```

### 2.3 User list page: `src/pages/UserManagement.tsx`

```tsx
import { useEffect, useState } from "react";
import { getStatusCounts, type UserStatus } from "../api/users";
import { useUserList } from "../hooks/useUserList";
import { useDebounce } from "../hooks/useDebounce";

const TABS: { key: UserStatus; label: string }[] = [
  { key: "all", label: "All Users" },
  { key: "active", label: "Active" },
  { key: "banned", label: "Banned" },
  { key: "unverified", label: "Unverified" },
];

const FILE_BASE = import.meta.env.VITE_API_URL.replace(/\/api\/v1\/?$/, "");
const fmt = new Intl.NumberFormat("en-US");

export function UserManagement({ token, onOpen }: { token: string; onOpen: (id: string) => void }) {
  const [status, setStatus] = useState<UserStatus>("all");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"" | "USER" | "HOST" | "AGENCY">("");
  const searchTerm = useDebounce(search.trim());

  const filters = { status, searchTerm: searchTerm || undefined, role: role || undefined, limit: 20 };
  const { rows, hasMore, loading, error, loadMore } = useUserList(token, filters);

  const [counts, setCounts] = useState<Record<UserStatus, number> | null>(null);
  useEffect(() => {
    getStatusCounts(token, { searchTerm: searchTerm || undefined, role: role || undefined })
      .then(setCounts)
      .catch(() => setCounts(null));
  }, [token, searchTerm, role]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setStatus(t.key)}
            className={`px-3 py-2 text-sm ${status === t.key ? "border-b-2 border-black font-semibold" : "text-gray-500"}`}
          >
            {t.label}
            {counts && <span className="ml-1 rounded-full bg-gray-100 px-2 text-xs">{fmt.format(counts[t.key])}</span>}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email or phone"
          className="w-72 rounded-lg border px-3 py-2"
        />
        <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="rounded-lg border px-2">
          <option value="">All roles</option>
          <option value="USER">User</option>
          <option value="HOST">Host</option>
          <option value="AGENCY">Agency</option>
        </select>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <table className="w-full text-left text-sm">
        <thead className="text-gray-500">
          <tr>
            <th className="py-2">User</th>
            <th>Role</th>
            <th>Coins</th>
            <th>Status</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u._id} onClick={() => onOpen(u._id)} className="cursor-pointer border-t hover:bg-gray-50">
              <td className="flex items-center gap-2 py-2">
                <img src={`${FILE_BASE}${u.profile}`} className="h-8 w-8 rounded-full object-cover" />
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
              </td>
              <td>{u.role}</td>
              <td>{fmt.format(u.coins ?? 0)}</td>
              <td>
                {u.isBanned ? (
                  <span className="text-red-600">Banned</span>
                ) : u.verified ? (
                  <span className="text-green-600">Active</span>
                ) : (
                  <span className="text-amber-600">Unverified</span>
                )}
              </td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {!loading && rows.length === 0 && <p className="py-10 text-center text-gray-400">No users found</p>}
      {hasMore && (
        <button onClick={loadMore} disabled={loading} className="w-full rounded-lg border py-2">
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
```

For infinite scroll instead of the button, call `loadMore()` when a sentinel `<div>` at the end of the table becomes visible (`IntersectionObserver`). The hook does not change.

### 2.4 User details page: `src/pages/UserDetails.tsx`

```tsx
import { useEffect, useState } from "react";
import { getUserActivity, getUserDetails, type ActivityItem, type UserDetails as Data } from "../api/users";

const fmt = new Intl.NumberFormat("en-US");
const duration = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
};

const CATEGORIES = [
  { key: "", label: "All" },
  { key: "purchase", label: "Purchases" },
  { key: "wallet", label: "Coins & Gifts" },
  { key: "call", label: "Calls" },
  { key: "live", label: "Live & Party" },
  { key: "support", label: "Support" },
  { key: "social", label: "Social" },
  { key: "account", label: "Account" },
];

function describe(a: ActivityItem): string {
  const who = a.otherUser?.name ?? "Deleted user";
  const d = a.data;
  switch (a.type) {
    case "PURCHASE": return `Bought ${fmt.format(d.coins)} coins for ৳${fmt.format(d.amount)} (${d.status})`;
    case "GIFT_SENT": return `Sent ${d.giftEmoji ?? ""} ${d.giftName ?? "gift"} ×${d.quantity ?? 1} (${d.coins} coins) to ${who}`;
    case "GIFT_RECEIVED": return `Got ${d.giftEmoji ?? ""} ${d.giftName ?? "gift"} (${d.coins} coins) from ${who}`;
    case "PARTY_SHARE_SENT": return `Shared ${d.coins} coins with ${who}`;
    case "PARTY_SHARE_RECEIVED": return `Got ${d.coins} coins from ${who}`;
    case "ADMIN_CREDIT": return `Admin added ${fmt.format(d.coins)} coins`;
    case "GAME_BET": return `Bet ${d.coins} coins in a game`;
    case "GAME_WIN": return `Won ${d.coins} coins in a game`;
    case "CALL": return `${d.callType} call ${d.direction === "OUTGOING" ? "to" : "from"} ${who}, ${d.status}${d.durationSeconds ? `, ${duration(d.durationSeconds)}` : ""}`;
    case "LIVE": return `Went live: "${d.title}" (${d.status})`;
    case "PARTY_ROOM": return `Hosted party room "${d.title}" (${d.status})`;
    case "SUPPORT_TICKET": return `Opened ticket ${d.ticketNo}: ${d.subject} (${d.status})`;
    case "FOLLOWED": return `Followed ${who}`;
    case "BLOCKED": return `Blocked ${who}`;
    case "REFERRED": return `Referred ${who} (${d.status})`;
    case "HOST_APPLIED": return `Applied to be a host (${d.hostStatus})`;
    case "SIGNED_UP": return `Joined with ${d.loginType ?? "email"}`;
    default: return a.type; // a type added later
  }
}

export function UserDetails({ token, id }: { token: string; id: string }) {
  const [details, setDetails] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [activity, setActivity] = useState<{ items: ActivityItem[]; totalPage: number } | null>(null);

  useEffect(() => {
    getUserDetails(token, id).then(setDetails).catch((e) => setError(e.message));
  }, [token, id]);

  useEffect(() => {
    getUserActivity(token, id, page, category || undefined)
      .then((r) => setActivity({ items: r.data, totalPage: r.pagination.totalPage }))
      .catch((e) => setError(e.message));
  }, [token, id, page, category]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!details) return <p>Loading…</p>;
  const { user, stats } = details;

  const tiles = [
    { label: "Coin balance", value: fmt.format(user.coins ?? 0) },
    { label: "Coins bought", value: fmt.format(stats.purchases.coins) },
    { label: "Spent (৳)", value: `৳${fmt.format(stats.purchases.amount)}` },
    { label: "Gifts sent", value: `${stats.gifts.sentCount} (${fmt.format(stats.gifts.coinsSent)} coins)` },
    { label: "Gifts received", value: `${stats.gifts.receivedCount} (${fmt.format(stats.gifts.coinsReceived)} coins)` },
    { label: "Calls", value: `${stats.calls.total} · ${duration(stats.calls.totalDurationSeconds)}` },
    { label: "Lives", value: `${stats.lives.count} · ${duration(stats.lives.totalDurationSeconds)}` },
    { label: "Game bets", value: `${stats.games.bets} (won ${fmt.format(stats.games.coinsWon)})` },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border p-4">
        <h2 className="text-xl font-semibold">{user.name}</h2>
        <p className="text-sm text-gray-500">{user.email} · {user.role} · joined {new Date(user.createdAt).toLocaleDateString()}</p>
        <p className="mt-1 text-sm">
          {user.isBanned ? "Banned" : user.verified ? "Active" : "Unverified"} · Followers {user.totalFollowers} · Following {user.totalFollowing}
        </p>
        {stats.referrals.referredBy && <p className="text-sm text-gray-500">Invited by {stats.referrals.referredBy.referrer?.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border p-3">
            <p className="text-xs text-gray-500">{t.label}</p>
            <p className="mt-1 font-semibold">{t.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border p-4">
        <div className="mb-3 flex flex-wrap gap-1">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => { setCategory(c.key); setPage(1); }}
              className={`rounded-lg px-3 py-1 text-sm ${category === c.key ? "bg-black text-white" : "bg-gray-100"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <ul className="divide-y">
          {activity?.items.map((a) => (
            <li key={`${a.type}-${a._id}`} className="flex justify-between py-2 text-sm">
              <span>{describe(a)}</span>
              <span className="text-gray-400">{new Date(a.at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
        {activity && activity.items.length === 0 && <p className="py-6 text-center text-gray-400">No activity</p>}
        {activity && activity.totalPage > 1 && (
          <div className="mt-3 flex items-center justify-end gap-2 text-sm">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
            <span>{page} / {activity.totalPage}</span>
            <button disabled={page >= activity.totalPage} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
```

`details.recentActivity` (the latest 10) is there for a small "Recent activity" box elsewhere, such as a side drawer. The full page above loads the activity API directly.

Use `` `${a.type}-${a._id}` `` as the React key. Items come from different collections, and the type makes the key safe.

---

## 3. Checklist

- [ ] Changing the tab, search, role, gender or sort resets the list and drops the cursor. `useUserList` does this.
- [ ] "Load more" sends the same filters plus `cursor`. Hide the button when `hasMore` is false.
- [ ] Debounce the search box (about 400 ms).
- [ ] Tab badges come from `status-counts` with the same search and role, and refresh when those change.
- [ ] Status text: `isBanned` → Banned, else `verified` → Active, else Unverified (same rule as the server).
- [ ] Show profile images as `{API}{profile}`.
- [ ] Activity: unknown `type` shows a fallback text, and `otherUser: null` shows "Deleted user".
- [ ] Durations are seconds. Money is ৳. Coins are plain numbers.
- [ ] 404 on the details page means the user does not exist or is an admin. Go back to the list.
