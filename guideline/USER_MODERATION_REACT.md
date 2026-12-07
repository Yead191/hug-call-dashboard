# User Moderation (Ban / Suspend / Unban): React + Vite guide

For the dashboard's User Management pages. Builds on `USER_MANAGEMENT_REACT.md` (list, details, activity).

All endpoints: `SUPER_ADMIN` or `SUB_ADMIN`. Base URL: `{API}/api/v1/dashboard/users`. Only app accounts (USER, HOST, AGENCY) can be moderated; admin accounts give 404.

---

## 1. What each action does

| Action | Endpoint | Ends | Login / refresh gets |
|---|---|---|---|
| Ban (permanent) | `POST /:id/ban` | only when an admin unbans | 403 `USER_BANNED` |
| Suspend | `POST /:id/suspend` | by itself at `bannedUntil` (cleared within a minute) | 403 `USER_SUSPENDED` |
| Unban | `POST /:id/unban` | lifts a ban or a suspension at once | – |

While banned or suspended:
- Every app API call gets **401 "Account is suspended"**.
- Open sockets get `account.banned` (`{ banType, reason, bannedUntil }`), then they are closed.
- Banning again **replaces** the ban in force. A suspension can become a permanent ban, and the other way round.

---

## 2. Endpoints

### Ban

```http
POST /api/v1/dashboard/users/:id/ban
{ "reason": "Scam links in live chat" }
```

`reason`: 3 to 500 characters, required.

### Suspend

```http
POST /api/v1/dashboard/users/:id/suspend
{ "reason": "Abusive messages", "durationDays": 7 }
```

`durationDays`: whole number from 1 to 365.

### Unban

```http
POST /api/v1/dashboard/users/:id/unban
{ "reason": "Appeal accepted" }
```

`reason` is optional, so `{}` is fine. Returns 409 `USER_NOT_BANNED` when the account is not banned.

### Response of all three (`data`)

```json
{
  "userId": "665f1c2e8b3a4d0012ab34cd",
  "isBanned": true,
  "banType": "TEMPORARY",
  "banReason": "Abusive messages",
  "bannedAt": "2026-12-07T10:00:00.000Z",
  "bannedUntil": "2026-12-14T10:00:00.000Z",
  "bannedBy": { "_id": "…", "name": "Sarah Admin", "profile": "/image.png", "role": "SUB_ADMIN" }
}
```

- **`banType`:** `PERMANENT`, `TEMPORARY`, or `null` after unban.
- **`bannedUntil`:** `null` for a permanent ban.

### History

```http
GET /api/v1/dashboard/users/:id/moderation?page=1&limit=20
```

```json
{
  "success": true,
  "message": "Moderation history retrieved successfully",
  "pagination": { "page": 1, "limit": 20, "total": 2, "totalPage": 1 },
  "data": [
    {
      "_id": "…", "user": "…", "action": "SUSPEND", "reason": "Abusive messages",
      "durationDays": 7, "bannedUntil": "2026-12-14T10:00:00.000Z",
      "by": { "_id": "…", "name": "Sarah Admin", "profile": "/image.png", "role": "SUB_ADMIN" },
      "createdAt": "2026-12-07T10:00:00.000Z"
    },
    { "_id": "…", "user": "…", "action": "UNBAN", "reason": "Appeal accepted", "by": { "…": "…" }, "createdAt": "…" }
  ]
}
```

- **`action`:** `BAN`, `SUSPEND` or `UNBAN`.
- **`durationDays` / `bannedUntil`:** on `SUSPEND` only.

### Errors

| Status | `errorType` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | missing or short `reason`, `durationDays` outside 1–365, bad id |
| 401 | – | admin not logged in |
| 403 | – | not SUPER_ADMIN / SUB_ADMIN |
| 404 | `USER_NOT_FOUND` | unknown id, or an admin account |
| 409 | `USER_NOT_BANNED` | unban on an account that is not banned |

---

## 3. Changes in the list and details APIs

### New status tab: `suspended`

`GET /users?status=` now takes `all | active | banned | suspended | unverified`. Each user is in exactly one of the last four:
- **`banned`:** permanent bans only. Bans made before this change also count here.
- **`suspended`:** time-limited bans.

`GET /users/status-counts`:

```json
{ "all": 1340, "active": 1204, "banned": 18, "suspended": 6, "unverified": 112 }
```

### New fields on list rows and on `user` in details

`banType`, `banReason`, `bannedAt`, `bannedUntil`, `bannedBy` (`{ name, profile, role }`). They are missing when the user is not banned.

The **Ban List** and **Suspension List** pages need no endpoint of their own. Use `GET /users?status=banned` and `GET /users?status=suspended`; every column (user, reason, officer, time, expiry) is in the rows.

### New activity types (category `account`)

| type | data | otherUser |
|---|---|---|
| `BANNED` | reason | the admin |
| `SUSPENDED` | reason, durationDays, bannedUntil | the admin |
| `UNBANNED` | reason (may be missing) | the admin |

---

## 4. RTK Query endpoints

Add to `usersApi.ts`:

```ts
export type BanType = "PERMANENT" | "TEMPORARY";
export type DashboardUserStatus = "all" | "active" | "banned" | "suspended" | "unverified";

export interface AdminRef { _id: string; name: string; profile?: string | null; role: string }

export interface UserBanState {
  userId: string;
  isBanned: boolean;
  banType: BanType | null;
  banReason: string | null;
  bannedAt: string | null;
  bannedUntil: string | null;
  bannedBy: AdminRef | null;
}

export interface ModerationRecord {
  _id: string;
  user: string;
  action: "BAN" | "SUSPEND" | "UNBAN";
  reason?: string;
  durationDays?: number;
  bannedUntil?: string;
  by: AdminRef | null;
  createdAt: string;
}

// Add to DashboardUser:
//   banType?: BanType; banReason?: string; bannedAt?: string; bannedUntil?: string; bannedBy?: AdminRef | null;
// Add `suspended: number` to DashboardUserStatusCounts.

export const moderationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    banUser: build.mutation<ApiResponse<UserBanState>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/dashboard/users/${id}/ban`, method: "POST", body: { reason } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: API_TAGS.USERS, id }, API_TAGS.USERS],
    }),
    suspendUser: build.mutation<ApiResponse<UserBanState>, { id: string; reason: string; durationDays: number }>({
      query: ({ id, ...body }) => ({ url: `/dashboard/users/${id}/suspend`, method: "POST", body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: API_TAGS.USERS, id }, API_TAGS.USERS],
    }),
    unbanUser: build.mutation<ApiResponse<UserBanState>, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/dashboard/users/${id}/unban`, method: "POST", body: reason ? { reason } : {} }),
      invalidatesTags: (_r, _e, { id }) => [{ type: API_TAGS.USERS, id }, API_TAGS.USERS],
    }),
    getModerationHistory: build.query<
      ApiResponse<ModerationRecord[]> & { pagination: { page: number; limit: number; total: number; totalPage: number } },
      { id: string; page?: number; limit?: number }
    >({
      query: ({ id, page = 1, limit = 20 }) => ({ url: `/dashboard/users/${id}/moderation`, params: { page, limit } }),
      providesTags: (_r, _e, { id }) => [{ type: API_TAGS.USERS, id }],
    }),
  }),
});

export const { useBanUserMutation, useSuspendUserMutation, useUnbanUserMutation, useGetModerationHistoryQuery } =
  moderationApi;
```

Invalidating `USERS` refreshes the list, the status counts and the details page. The cursor list hook from `USER_MANAGEMENT_REACT.md` should restart from the first page when that happens.

---

## 5. UI

### Status badge

```ts
export const banBadge = (u: { isBanned?: boolean; banType?: BanType | null; bannedUntil?: string | null }) => {
  if (!u.isBanned) return null;
  if (u.banType === "TEMPORARY" && u.bannedUntil) {
    return { label: `Suspended until ${formatDateTime(u.bannedUntil)}`, tone: "amber" as const };
  }
  return { label: "Banned", tone: "rose" as const };
};
```

### Actions on the details page

| Account is | Show |
|---|---|
| not banned | **Suspend**, **Ban** |
| suspended | **Unban**, **Ban permanently** |
| banned | **Unban** |

### Dialogs

- **Ban:** reason textarea (3–500, required) and a red confirm button.
- **Suspend:**
  - Reason textarea.
  - Duration buttons for 1, 3, 7, 14 and 30 days, plus a custom number from 1 to 365.
  - Before confirm, show "Ends on <now + days>".
- **Unban:** optional reason, then confirm.

Error handling:
- On 400, show the field message from `errors`.
- On 409, say "Already unbanned" and refetch.

```tsx
const [suspendUser, { isLoading }] = useSuspendUserMutation();

const onSubmit = async (values: { reason: string; durationDays: number }) => {
  try {
    await suspendUser({ id: user._id, ...values }).unwrap();
    toast.success("User suspended");
    close();
  } catch (e) {
    toast.error((e as { data?: { message?: string } }).data?.message ?? "Failed");
  }
};
```

### History tab

Use `useGetModerationHistoryQuery({ id, page })` in a table with these columns:
- **Action:** a badge.
- **Reason.**
- **Duration:** `durationDays`, with "until `bannedUntil`".
- **Admin:** `by.name`.
- **Time:** `createdAt`.

### Ban List / Suspension List pages

Replace the mock data with `useUserList({ status: "banned" })` and `useUserList({ status: "suspended" })` (the cursor hook from `USER_MANAGEMENT_REACT.md`).

| Column | Field |
|---|---|
| User | `name`, `email` |
| Reason | `banReason` |
| Officer | `bannedBy.name` |
| Time | `bannedAt` |
| Expiry (suspensions) | `bannedUntil` |

---

## 6. Checklist

- [ ] `suspended` tab and count added.
- [ ] Badge in the list and on the details page.
- [ ] Ban / Suspend / Unban dialogs, with buttons shown according to the current state.
- [ ] List, counts and details refetch after every action.
- [ ] History tab on the details page.
- [ ] Ban List and Suspension List pages read the real API.
- [ ] Activity: `BANNED`, `SUSPENDED` and `UNBANNED` rendered in `describe()`.
