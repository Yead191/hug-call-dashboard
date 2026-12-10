# Sub Admin Management and Page Permissions: Dashboard Implementation Guide

This guide covers everything the admin dashboard needs for this feature. Read it from top to bottom, then build every item in [Section 8](#8-frontend-tasks). When [the checklist](#9-acceptance-checklist) passes, the feature is done.

**Backend status:** implemented and tested. Every endpoint, field and error below comes from the backend code. Swagger at `/docs` (server root, not under `/api/v1`) shows the same endpoints under **Super Admin › Admins**.

---

## 1. What the feature does

- A **SUPER_ADMIN** creates **SUB_ADMIN** accounts and chooses which dashboard pages each one can open (its **permissions**).
- A sub admin sees only those pages in the sidebar and can call only those pages' APIs. For example, a sub admin given 5 of the 11 pages sees and uses only those 5.
- The SUPER_ADMIN can list, search, filter, view, edit, block, unblock and delete sub admins, and see counts: total, active and blocked.
- The backend enforces this. If a sub admin calls an API for a page they don't have, the backend returns **403**. The frontend hides pages to give a clean UI; it is not what keeps the data safe.

## 2. Roles

| Role | Dashboard access |
|---|---|
| `SUPER_ADMIN` | Every page, plus the **Sub Admins** page. Never checked for permissions. |
| `SUB_ADMIN` | Only the pages in their `permissions`. Never the **Sub Admins** page. |

## 3. Permission keys and the pages they open

| Key | Label (from API) | Dashboard page(s) | APIs the page uses |
|---|---|---|---|
| `DASHBOARD` | Dashboard | Overview | `GET /dashboard/overview`, `/dashboard/overview/monthly`, `/dashboard/overview/pending-actions` |
| `USER_MANAGEMENT` | User Management | Users list and user details | `/dashboard/users/*` (list, status-counts, details, activity, moderation, ban, suspend, unban) |
| `HOST_VERIFICATION` | Host Verification | Host verification queue | `GET/PATCH/DELETE /user/host-verify*` |
| `PACKAGES_PAYMENTS` | Diamond Packages & Buy Requests | Diamond packages, Buy requests | `POST/PATCH/DELETE /package*`, `GET /payment/admin`, `PATCH /payment/admin/:id/status` |
| `PAYMENT_METHODS` | Payment Methods | Payment methods | `POST/PATCH/DELETE /payment-method*` |
| `WITHDRAWALS` | Withdrawals & Wallet Settings | Withdrawals, Withdrawal settings, Wallet settings | `/withdrawals/admin*`, `PATCH /withdrawals/settings`, `GET/PATCH /wallet/settings` |
| `GIFTS` | Gifts & Gift Categories | Gifts, Gift categories, Gift settings | `/gifts/admin`, `/gifts/settings`, `POST/PATCH/DELETE /gifts*`, `GET /gifts/:id`, `/gift-categories/*` |
| `PUSH_NOTIFICATIONS` | Push Notifications | Push notifications | `POST/GET /push-notifications`, `GET /push-notifications/:id` |
| `PARTY_ROOMS` | Party Rooms | Party rooms | `/dashboard/party-rooms/*` |
| `GAMES` | Games | Games (config, stats, rounds, bets, blocks) | Writes: `PATCH /games/admin/:gameType/config`, game image, `POST/DELETE /games/admin/blocks*` |
| `SUPPORT` | Support | Support tickets | `GET /dashboard/support/stats`, `GET /support`, `GET /support/:id`, `PATCH /support/:id/status`, `GET/POST /support/:id/notes` |

**Rules to know:**

1. **APIs the app also uses are not checked.** These stay open to every signed-in admin, so the frontend may call them from any page:
   - `GET /package`, `GET /package/:id`, `GET /gifts`, `GET /payment-method`, `GET /withdrawals/settings`
   - The game reads under `/games/admin/*` (configs, stats, rounds, bets, block list)

   The **Games** page itself is still hidden unless the sub admin has `GAMES`.
2. **These actions stay SUPER_ADMIN only**, whatever permissions a sub admin has. Hide these buttons for sub admins:
   - `POST /wallet/admin/credit` (manual diamond/coin top-up on the user page)
   - `PATCH /support/:id/assign` (assign a ticket)
   - Everything under `/admins`
3. **Support for sub admins:** a sub admin with `SUPPORT` can change status and add notes only on tickets assigned to them. This was already the rule.
4. Notifications (bell icon), `GET /user/profile` and the profile media upload are open to every admin and need no permission.

## 4. Changes to existing APIs

### 4.1 `POST /auth/admin-login`: response now includes `permissions`

```json
{
  "success": true,
  "message": "Admin logged in successfully",
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "role": "SUB_ADMIN",
    "permissions": ["DASHBOARD", "GIFTS", "SUPPORT"]
  }
}
```

- For a `SUPER_ADMIN`, `permissions` lists **all 11 keys**.
- **New:** a blocked sub admin cannot log in. The response is **403**:
  ```json
  { "success": false, "message": "Account is banned", "errorType": "USER_BANNED", "errorMessages": [{ "path": "", "message": "Account is banned" }] }
  ```
  Show: "Your account has been blocked. Contact the administrator."

### 4.2 `GET /user/profile`: `data.permissions`

The profile response includes `permissions` for both admin roles, with the same values as login. **Use the profile as the source of truth on app load and after a page refresh**, because the SUPER_ADMIN can change permissions at any time.

### 4.3 New 403 from page APIs

If a sub admin calls an API for a page they don't have, the response is:

```json
{
  "success": false,
  "message": "You don't have access to this page",
  "errorType": "PERMISSION_DENIED",
  "errorMessages": [{ "path": "", "message": "You don't have access to this page" }],
  "data": { "permission": "GIFTS" }
}
```

- This is **not** an auth error. **Do not** request a token refresh and do not log the user out.
- A 403 with `errorType: "API_ERROR"` and message `"You don't have permission to access this api"` means the role is not allowed at all, for example a sub admin calling `/admins`. Treat it the same way.

### 4.4 Blocked or deleted sub admin while signed in

After a block or delete, the sub admin's **next request** returns **401**:
- Blocked: message `"Account is suspended"`
- Deleted: message `"User not found"`

The token refresh then fails as well (a blocked account gets 403 `USER_BANNED`; a deleted one gets 401). The existing 401 → refresh → logout flow already handles this. Make sure it ends on the login page with a message.

### 4.5 Replace `GET /user?role=SUB_ADMIN`

The Support page currently loads assignable admins with `GET /user?role=SUB_ADMIN&limit=20`. **That route does not exist in the backend.** Use this instead (assigning is SUPER_ADMIN only, so this call is allowed):

```
GET /admins?status=active&permissions=SUPPORT&limit=100&sortBy=name&sortOrder=asc
```

Each item has `_id` and `name`, which you can use for the assign dropdown. Send `_id` as `adminId` to `PATCH /support/:id/assign`.

## 5. New API: `/admins` (SUPER_ADMIN only)

Base: `${VITE_API_URL}/admins`. Every call sends `Authorization: Bearer <accessToken>`. A non-SUPER_ADMIN caller gets **403**.

### The `SubAdmin` object (returned by every endpoint below)

```ts
type AdminPermission =
  | "DASHBOARD" | "USER_MANAGEMENT" | "HOST_VERIFICATION" | "PACKAGES_PAYMENTS"
  | "PAYMENT_METHODS" | "WITHDRAWALS" | "GIFTS" | "PUSH_NOTIFICATIONS"
  | "PARTY_ROOMS" | "GAMES" | "SUPPORT";

type SubAdmin = {
  _id: string;
  name: string;
  email: string;
  profile: string | null;        // image path, e.g. "/image.png"
  permissions: AdminPermission[];
  status: "active" | "blocked";
  banReason: string | null;      // only when blocked
  bannedAt: string | null;       // ISO date, only when blocked
  createdAt: string;
  updatedAt: string;
};
```

The password is never returned.

### 5.1 `GET /admins/permissions`: checkbox list

```json
{
  "success": true,
  "message": "Permissions retrieved successfully",
  "data": [
    { "key": "DASHBOARD", "label": "Dashboard" },
    { "key": "USER_MANAGEMENT", "label": "User Management" },
    { "key": "HOST_VERIFICATION", "label": "Host Verification" },
    { "key": "PACKAGES_PAYMENTS", "label": "Diamond Packages & Buy Requests" },
    { "key": "PAYMENT_METHODS", "label": "Payment Methods" },
    { "key": "WITHDRAWALS", "label": "Withdrawals & Wallet Settings" },
    { "key": "GIFTS", "label": "Gifts & Gift Categories" },
    { "key": "PUSH_NOTIFICATIONS", "label": "Push Notifications" },
    { "key": "PARTY_ROOMS", "label": "Party Rooms" },
    { "key": "GAMES", "label": "Games" },
    { "key": "SUPPORT", "label": "Support" }
  ]
}
```

The order matches the sidebar. Build the checkboxes from this response rather than hard-coding them.

### 5.2 `GET /admins/stats`: the three cards

```json
{ "success": true, "message": "Sub admin stats retrieved successfully", "data": { "total": 8, "active": 6, "blocked": 2 } }
```

### 5.3 `POST /admins`: create

Request (JSON):

| Field | Type | Rules |
|---|---|---|
| `name` | string | Required, 2–60 characters after trimming |
| `email` | string | Required, valid email; the backend trims and lowercases it |
| `password` | string | Required, 6–72 characters |
| `permissions` | string[] | Optional, default `[]`; keys from 5.1; duplicates are dropped |

```json
{ "name": "Rahim", "email": "rahim@example.com", "password": "secret123", "permissions": ["DASHBOARD", "GIFTS", "SUPPORT"] }
```

Returns **201** with `data: SubAdmin`.

Errors:
- **400** validation (`errorType: "VALIDATION_ERROR"`, see `errorMessages[].path`)
- **409** `EMAIL_TAKEN` on path `email`. Show it under the email field.

The new sub admin signs in on the normal admin login page with this email and password.

### 5.4 `GET /admins`: list

| Query | Values | Default |
|---|---|---|
| `searchTerm` | Text; matches name **or** email, case-insensitive, treated as plain text | — |
| `status` | `all`, `active`, `blocked` | `all` |
| `permissions` | Comma-separated keys (`GIFTS,SUPPORT`) or repeated (`permissions=GIFTS&permissions=SUPPORT`). Returns only sub admins with **all** the listed keys. | — |
| `sortBy` | `createdAt`, `name` | `createdAt` |
| `sortOrder` | `asc`, `desc` | `desc` |
| `page` | ≥ 1 | `1` |
| `limit` | 1–100 | `20` |

```json
{
  "success": true,
  "message": "Sub admins retrieved successfully",
  "pagination": { "page": 1, "limit": 20, "total": 3, "totalPage": 1 },
  "data": [ { "_id": "...", "name": "Rahim", "email": "rahim@example.com", "profile": "/image.png", "permissions": ["GIFTS"], "status": "active", "banReason": null, "bannedAt": null, "createdAt": "...", "updatedAt": "..." } ]
}
```

- Omit empty filters, or send them empty; the backend ignores empty values.
- An unknown status or permission key returns **400**.
- Unknown query parameters also return **400** (strict validation), so send only the parameters above.

### 5.5 `GET /admins/:id`: one sub admin

Returns `data: SubAdmin`. Returns **404** `SUB_ADMIN_NOT_FOUND` if the id is not a sub admin, and **400** if the id is malformed.

### 5.6 `PATCH /admins/:id`: update

Send any of `name`, `email`, `password`, `permissions`, at least one of them. The validation rules are the same as for create.

- `permissions` **replaces** the whole list. Always send the full selected list.
- Permission changes apply on the sub admin's **next request**. They do not need to log in again; their sidebar updates the next time the profile is fetched.
- If `password` is empty, leave it out. Only send a password when the admin types a new one.
- An empty body returns **400** `"Give at least one field to update"`. An email used by another account returns **409** `EMAIL_TAKEN`.

Returns `data: SubAdmin`.

### 5.7 `PATCH /admins/:id/status`: block or unblock

```json
{ "status": "blocked", "reason": "Left the team" }
{ "status": "active" }
```

- `reason` is optional, up to 500 characters, and kept with a block.
- Blocking takes effect immediately. The sub admin's next API call fails, and they cannot log in.
- Blocking a sub admin who is already blocked returns **409** `ALREADY_BLOCKED`. Unblocking one who is not blocked returns **409** `NOT_BLOCKED`.

Returns `data: SubAdmin`. The message is `"Sub admin blocked successfully"` or `"Sub admin unblocked successfully"`.

### 5.8 `DELETE /admins/:id`: delete

Permanently deletes the account, and the sub admin is signed out on their next request. Their support tickets that are not resolved go back to **PENDING** with no assignee.

```json
{ "success": true, "message": "Sub admin deleted successfully", "data": { "_id": "...", "unassignedTickets": 2 } }
```

If `unassignedTickets > 0`, show a toast such as "2 support tickets were moved back to the queue."

## 6. Not in scope

- A sub admin cannot edit their own permissions, and the backend has no API for that.
- Changing a sub admin's password does **not** sign out their current sessions. They continue until their token expires. To cut access immediately, **block** the sub admin.
- Profile editing and change-password for admins on the Profile Settings page are still not available.

## 7. Where the frontend code lives

| What | Where |
|---|---|
| Endpoint declarations | `src/api/*.ts` |
| Backend/mock routing, 401 refresh | `src/api/baseApi.ts` (`REAL_API_PATHS`) |
| Response / pagination types | `src/api/api.types.ts` |
| Mock toggle | `.env` (`VITE_ENABLE_MOCK_API=true`) |

## 8. Frontend tasks

### 8.1 Types and API module

1. Add `AdminPermission` and `SubAdmin` (from [Section 5](#5-new-api-admins-super_admin-only)) to the types.
2. Create `src/api/adminApi.ts` with RTK Query endpoints:
   - `getAdminPermissions`: `GET /admins/permissions`
   - `getSubAdminStats`: `GET /admins/stats`
   - `getSubAdmins(params)`: `GET /admins`
   - `getSubAdmin(id)`: `GET /admins/:id`
   - `createSubAdmin(body)`: `POST /admins`
   - `updateSubAdmin({ id, body })`: `PATCH /admins/:id`
   - `setSubAdminStatus({ id, status, reason? })`: `PATCH /admins/:id/status`
   - `deleteSubAdmin(id)`: `DELETE /admins/:id`
3. Tags: give the list, stats and detail queries a `SubAdmin` tag. Every mutation invalidates the list **and** the stats.
4. Add `/admins` to `REAL_API_PATHS` in `src/api/baseApi.ts`, so it reaches the backend even when the mock toggle is on.

### 8.2 Store permissions

1. After admin login, save `role` and `permissions` from the response with the tokens.
2. On app load or refresh, call `GET /user/profile` and replace the stored `permissions` with `data.permissions`.
3. Add one helper and use it everywhere:
   ```ts
   const can = (perm: AdminPermission) => role === "SUPER_ADMIN" || permissions.includes(perm);
   ```

### 8.3 Sidebar and routes

1. Add `permission: AdminPermission` to every sidebar item and route, using the table in [Section 3](#3-permission-keys-and-the-pages-they-open). Give the new **Sub Admins** item `superAdminOnly: true`.
2. Show only items where `can(item.permission)` is true. Show **Sub Admins** only to `SUPER_ADMIN`.
3. Add a route guard. If the user opens a URL they don't have, render a **No access** page with a link to their first allowed page. Don't call that page's APIs.
4. After login, send the user to the **first allowed page**, not always to Overview. A sub admin without `DASHBOARD` must not land on Overview.
5. If a sub admin has **no** permissions, show "You have no pages assigned. Contact the administrator." and a logout button.

### 8.4 Error handling in `baseApi.ts`

1. **403** (`PERMISSION_DENIED` or `API_ERROR`): show the No access state or a toast with `message`. **Do not** refresh the token or log the user out. Refetch `GET /user/profile` so the sidebar shows current permissions, because the SUPER_ADMIN may have just removed this page.
2. **401**: keep the current refresh flow. If the refresh fails, log out and show the message (blocked or deleted).
3. **Login 403 `USER_BANNED`**: show "Your account has been blocked."

### 8.5 Hide SUPER_ADMIN-only actions from sub admins

- User page: **Credit diamonds/coins** button (`POST /wallet/admin/credit`)
- Support: **Assign** control (`PATCH /support/:id/assign`)
- Support: load the assign dropdown from `GET /admins?status=active&permissions=SUPPORT&limit=100&sortBy=name&sortOrder=asc` instead of `GET /user?role=SUB_ADMIN` ([Section 4.5](#45-replace-get-userrolesub_admin))

### 8.6 New page: **Sub Admins** (`/sub-admins`, SUPER_ADMIN only)

**Top: three stat cards** from `GET /admins/stats`: **Total**, **Active**, **Blocked**. Refetch them after every create, block, unblock and delete.

**Toolbar:**
- Search input for name or email. Debounce it by about 400 ms, send it as `searchTerm`, and reset to page 1 when it changes.
- Status select: All, Active, Blocked → `status`.
- Permission multi-select built from `GET /admins/permissions`. Join the selected keys with commas → `permissions`. Label it "Has all of".
- **+ Add Sub Admin** button.

**Table columns:**
- Avatar and name
- Email
- Permissions: chips with labels, at most 3 plus "+N more"
- Status badge (Active in green, Blocked in red, with `banReason` as a tooltip)
- Created date
- Actions

Add pagination using `pagination.totalPage`. Page size defaults to 20.

**Row actions:**
- **View:** a drawer or page from `GET /admins/:id` showing every field and the full permission list.
- **Edit:** the same modal as create, pre-filled.
  - The password field is empty, with the hint "Leave empty to keep the current password".
  - Send only the fields that changed. Always send `permissions` as the full list.
- **Block:** a confirm dialog with an optional reason textarea (max 500) → `PATCH /admins/:id/status { status: "blocked", reason }`.
- **Unblock:** shown instead of Block when `status === "blocked"` → `{ status: "active" }`.
- **Delete:** a confirm dialog: "Delete {name}? This cannot be undone. Their open support tickets go back to the queue." → `DELETE /admins/:id`, then show a toast with `unassignedTickets`.

**Create/Edit modal:**
- Fields: Name, Email, Password (required only for create, with a show/hide toggle).
- Permissions: a checkbox grid with **Select all** and **Clear**.
- Client checks should match the backend rules: name 2–60, valid email, password 6–72.
- Show server errors: **409 `EMAIL_TAKEN`** under Email, and **400** `errorMessages[].path`/`message` under the matching field.

**Empty states:** "No sub admins yet" with an Add button, and "No sub admins match these filters" with a Clear filters button.

### 8.7 Mock store (optional)

If you keep the mock API for local work, add mock handlers for `/admins` that return the same shapes. Because `/admins` is in `REAL_API_PATHS`, the real backend is used by default.

## 9. Acceptance checklist

- [ ] SUPER_ADMIN sees every page plus **Sub Admins**.
- [ ] Create a sub admin with 5 permissions, then log in as them: the sidebar shows exactly those 5 pages.
- [ ] As that sub admin, typing the URL of another page shows **No access**, and no data loads.
- [ ] A sub admin with no `DASHBOARD` permission lands on their first allowed page after login.
- [ ] As SUPER_ADMIN, remove a permission. The sub admin's next action on that page shows No access without logging them out, and after a refresh the sidebar no longer shows it.
- [ ] Search by part of a name, and by part of an email: both find the sub admin.
- [ ] Status filter (All/Active/Blocked) and permission filter (one key, and two keys meaning "has both") give the right rows.
- [ ] The stat cards match the list and update after create, block, unblock and delete.
- [ ] A duplicate email on create or edit shows the error under Email.
- [ ] Blocking a signed-in sub admin logs them out on their next action, and their login shows "blocked". Unblock lets them log in again.
- [ ] Deleting a sub admin shows the unassigned-ticket toast, and those tickets show as PENDING with no assignee on the Support page.
- [ ] A sub admin never sees the Credit button or the Assign control.
- [ ] The support assign dropdown loads from `GET /admins?status=active&permissions=SUPPORT…`.
- [ ] A 403 never triggers a token refresh or a logout.
