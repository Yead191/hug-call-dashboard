# Coin Packages and Push Notifications: React + Vite guide (admin)

How the admin dashboard:
- adds coin packages and sets their numbers (coins, price, discount);
- sends a push notification to every app user, host or agency.

Base URL: `{API}/api/v1`. Send the admin's `Authorization: Bearer <token>` (or the auth cookie) on every request.

| Feature | Who can use it |
|---|---|
| Packages: create, edit, delete | `SUPER_ADMIN`, `SUB_ADMIN` |
| Packages: read | every logged-in role (the app reads them too) |
| Push notifications | `SUPER_ADMIN` only. `SUB_ADMIN` gets 403, so hide the page for them. |

---

## 1. Coin packages

A package is one item in the app's coin store, for example "1,000 coins for 99".

| Field | Type | Meaning |
|---|---|---|
| `quantity` | number, ≥ 0 | coins the user gets |
| `price` | number, ≥ 0 | what the user pays |
| `disCountPercentage` | number, 0–100, optional | discount shown on the card (note the spelling: capital **C**) |
| `isActive` | boolean | `false` hides the package from the store |

The admin sets these numbers in the create and edit forms. There are no other fields.

### 1.1 Create a package

```http
POST /api/v1/package
Content-Type: application/json

{ "quantity": 1000, "price": 99, "disCountPercentage": 10, "isActive": true }
```

Response `201`:

```json
{
  "success": true,
  "message": "Package created successfully",
  "data": {
    "_id": "6750b1f2c3d4e5f601230001",
    "quantity": 1000,
    "price": 99,
    "disCountPercentage": 10,
    "isActive": true,
    "createdAt": "2026-12-07T10:00:00.000Z",
    "updatedAt": "2026-12-07T10:00:00.000Z"
  }
}
```

- **Required:** `quantity`, `price` and `isActive`. `disCountPercentage` can be left out.
- **Strings accepted:** numbers sent as strings (`"1000"`) work too. `isActive` also accepts `"true"` / `"false"` / `1` / `0`.

### 1.2 List packages

```http
GET /api/v1/package?page=1&limit=10&sort=-createdAt&isActive=true
```

```json
{
  "success": true,
  "message": "Packages retrieved successfully",
  "data": {
    "data": [ { "_id": "…", "quantity": 1000, "price": 99, "disCountPercentage": 10, "isActive": true, "createdAt": "…" } ],
    "pagination": { "page": 1, "limit": 10, "total": 6, "totalPage": 1 }
  }
}
```

- **Shape:** the list and its pagination are inside `data` (`data.data`, `data.pagination`).
- **Defaults:** `page=1`, `limit=10`, `sort=-createdAt`. Sort by price with `sort=price`, or `sort=-price` for highest first.
- **`isActive`:** filters by state. Without it, active and hidden packages both come back. The dashboard shows both; the app should send `isActive=true`.
- **Caching:** a request with no query is cached for 10 minutes. Every create, edit and delete clears the cache.

### 1.3 One package

```http
GET /api/v1/package/:id
```

Returns the same object as create. 404 "Package not found" for an unknown id.

### 1.4 Edit numbers / hide / show

```http
PATCH /api/v1/package/:id
Content-Type: application/json

{ "price": 89, "disCountPercentage": 20 }
```

- **Partial update:** send only the fields that changed.
- **Hide / show:** `{ "isActive": false }` hides the package, `{ "isActive": true }` shows it again.
- **Empty values:** an empty string (`""`) is ignored, so an empty input in the form does not reset a value.

### 1.5 Delete

```http
DELETE /api/v1/package/:id
```

Delete removes the package for good. To take it off the store but keep it, use `isActive: false` instead.

### 1.6 Errors

| Status | When |
|---|---|
| 400 | a number missing or not a number, a negative number, discount above 100, bad id |
| 401 | not logged in |
| 403 | not `SUPER_ADMIN` / `SUB_ADMIN` (create, edit, delete) |
| 404 | package not found |

Validation errors carry the field in `errors[].path`, for example `["body", "price"]`. Show the message under that input.

### 1.7 RTK Query

```ts
export interface CoinPackage {
  _id: string;
  quantity: number;
  price: number;
  disCountPercentage?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PackageInput = Pick<CoinPackage, "quantity" | "price" | "isActive"> & { disCountPercentage?: number };

export const packagesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPackages: build.query<
      { data: CoinPackage[]; pagination: { page: number; limit: number; total: number; totalPage: number } },
      { page?: number; limit?: number; sort?: string; isActive?: boolean }
    >({
      query: (params) => ({ url: "/package", params }),
      transformResponse: (res: { data: { data: CoinPackage[]; pagination: never } }) => res.data,
      providesTags: ["Packages"],
    }),
    createPackage: build.mutation<CoinPackage, PackageInput>({
      query: (body) => ({ url: "/package", method: "POST", body }),
      transformResponse: (res: { data: CoinPackage }) => res.data,
      invalidatesTags: ["Packages"],
    }),
    updatePackage: build.mutation<CoinPackage, { id: string } & Partial<PackageInput>>({
      query: ({ id, ...body }) => ({ url: `/package/${id}`, method: "PATCH", body }),
      transformResponse: (res: { data: CoinPackage }) => res.data,
      invalidatesTags: ["Packages"],
    }),
    deletePackage: build.mutation<void, string>({
      query: (id) => ({ url: `/package/${id}`, method: "DELETE" }),
      invalidatesTags: ["Packages"],
    }),
  }),
});

export const { useGetPackagesQuery, useCreatePackageMutation, useUpdatePackageMutation, useDeletePackageMutation } =
  packagesApi;
```

Add `"Packages"` to `tagTypes` in `baseApi` if it is not there.

### 1.8 Package page UI

**Table columns:**
- Coins (`quantity`)
- Price
- Discount: `disCountPercentage`%, or "—" when missing
- Status: an Active / Hidden switch that sends `PATCH { isActive }`
- Created
- Actions: Edit, Delete

**Create / Edit dialog fields:**
- **Coins:** number, required, min 0.
- **Price:** number, required, min 0.
- **Discount %:** number from 0 to 100, optional.
- **Active:** switch, on by default.

**Card preview in the dialog:** show the card as the app will show it. With a discount, show the price before discount as well: `price / (1 - discount / 100)`, crossed out. This assumes `price` is the final price after discount; agree that with the app team before relying on it.

**Delete:** confirm first, with the text "This removes the package for good. Hide it instead?" and a **Hide** button that sends `isActive: false`.

---

## 2. Push notifications from the admin

A push goes to **every** account in the roles the admin picks (`USER`, `HOST`, `AGENCY`) on all their devices. The server sends it in the background; the dashboard creates the campaign and then shows its progress.

These accounts are skipped:
- banned or suspended accounts;
- users who turned push off in the app (`notificationSettings.push = false`);
- users with no device registered.

### 2.1 Send

`multipart/form-data`, because an image can be attached:

| Field | Required | Rule |
|---|---|---|
| `title` | yes | 1–100 characters |
| `description` | yes | 1–500 characters. The push text shows the first 200; the app gets the full text in `data.description`. |
| `targetRoles` | yes | one or more of `USER`, `HOST`, `AGENCY` |
| `pushImage` | no | one image file |

```http
POST /api/v1/push-notifications
Content-Type: multipart/form-data

title=Weekend bonus
description=Buy any package this weekend and get 10% extra coins!
targetRoles=USER
targetRoles=HOST
pushImage=<file>
```

`targetRoles` can be sent in any of these ways:
- the field repeated: `targetRoles=USER&targetRoles=HOST`;
- a comma list: `USER,HOST`;
- a JSON string: `["USER","HOST"]`.

Response `202`. The campaign is queued, not yet sent:

```json
{
  "success": true,
  "message": "Push notification queued",
  "data": {
    "_id": "6750b1f2c3d4e5f601238001",
    "title": "Weekend bonus",
    "description": "Buy any package this weekend and get 10% extra coins!",
    "image": "/push-image/1733565600000-banner.png",
    "targetRoles": ["USER", "HOST"],
    "status": "QUEUED",
    "stats": { "targetUsers": 0, "targetDevices": 0, "sentCount": 0, "failedCount": 0, "invalidTokensRemoved": 0 },
    "createdBy": "…",
    "createdAt": "2026-12-07T10:00:00.000Z"
  }
}
```

### 2.2 Status and progress

| `status` | Meaning |
|---|---|
| `QUEUED` | waiting for the worker |
| `SENDING` | going out; `stats` grows batch by batch |
| `COMPLETED` | done |
| `FAILED` | stopped; `error` says why (for example "Firebase is not configured"). A failed campaign is never re-sent by itself, because some users may already have it. |

`stats` fields:

| Field | Meaning |
|---|---|
| `targetUsers` | accounts reached |
| `targetDevices` | their devices |
| `sentCount` | pushes delivered to Firebase |
| `failedCount` | pushes Firebase refused |
| `invalidTokensRemoved` | dead devices cleaned up |

### 2.3 History list

```http
GET /api/v1/push-notifications?page=1&limit=20&status=COMPLETED
```

- **Order:** newest first.
- **`status`:** optional.
- **`limit`:** at most 100.

Response: `data` is the list of campaigns and `pagination` is `{ page, limit, total, totalPage }`.

### 2.4 One campaign

```http
GET /api/v1/push-notifications/:id
```

Poll this every 3 seconds while `status` is `QUEUED` or `SENDING` to show live progress, then stop.

### 2.5 Errors

| Status | When |
|---|---|
| 400 | missing title or description, text too long, no target role, an unknown role, more than one image |
| 401 | not logged in |
| 403 | not `SUPER_ADMIN` |
| 404 | campaign not found |

### 2.6 RTK Query

```ts
export type PushRole = "USER" | "HOST" | "AGENCY";
export type PushStatus = "QUEUED" | "SENDING" | "COMPLETED" | "FAILED";

export interface PushCampaign {
  _id: string;
  title: string;
  description: string;
  image?: string;
  targetRoles: PushRole[];
  status: PushStatus;
  stats: { targetUsers: number; targetDevices: number; sentCount: number; failedCount: number; invalidTokensRemoved: number };
  error?: string;
  createdBy: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export const pushApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendPush: build.mutation<PushCampaign, { title: string; description: string; targetRoles: PushRole[]; image?: File }>({
      query: ({ title, description, targetRoles, image }) => {
        const form = new FormData();
        form.append("title", title);
        form.append("description", description);
        targetRoles.forEach((role) => form.append("targetRoles", role));
        if (image) form.append("pushImage", image);
        return { url: "/push-notifications", method: "POST", body: form };
      },
      transformResponse: (res: { data: PushCampaign }) => res.data,
      invalidatesTags: ["PushCampaigns"],
    }),
    getPushCampaigns: build.query<
      { data: PushCampaign[]; pagination: { page: number; limit: number; total: number; totalPage: number } },
      { page?: number; limit?: number; status?: PushStatus }
    >({
      query: (params) => ({ url: "/push-notifications", params }),
      providesTags: ["PushCampaigns"],
    }),
    getPushCampaign: build.query<PushCampaign, string>({
      query: (id) => `/push-notifications/${id}`,
      transformResponse: (res: { data: PushCampaign }) => res.data,
    }),
  }),
});

export const { useSendPushMutation, useGetPushCampaignsQuery, useGetPushCampaignQuery } = pushApi;
```

Live progress on the details view:

```tsx
const { data: campaign } = useGetPushCampaignQuery(id, {
  pollingInterval: 3000,
  skipPollingIfUnfocused: true,
});
// Stop polling once finished:
const done = campaign?.status === "COMPLETED" || campaign?.status === "FAILED";
// Pass `pollingInterval: done ? 0 : 3000` (keep it in state).
```

Do not set `Content-Type` yourself for `FormData`; the browser adds the boundary.

### 2.7 Push page UI

**Compose form:**
- Title, with a counter out of 100.
- Description, with a counter out of 500, and a note that the first 200 characters show in the push.
- Audience checkboxes: Users, Hosts, Agencies. At least one is required.
- Optional image picker.
- **Preview:** a phone-style card with title, body (cut at 200 characters) and image.
- **Send:** confirm first with "Send to all Users and Hosts?". After success:
  - open the campaign's details view, which polls for progress;
  - disable Send while the request is running, so a double click does not send twice.

**History table:**
- Title
- Audience (role badges)
- Status badge (QUEUED grey, SENDING blue, COMPLETED green, FAILED red)
- Sent / Failed
- Created at

Row click opens details.

**Details view:**
- Every field of the campaign, and the image (prefix with the API host: `{API_HOST}{image}`).
- A progress bar: `sentCount + failedCount` out of `targetDevices`. The total grows while the campaign sends, so show the numbers as they come.
- `error` when the campaign failed.

### 2.8 What the app receives

FCM push with `notification: { title, body, image }`, plus this data:

```json
{ "type": "ADMIN_BROADCAST", "campaignId": "…", "title": "…", "description": "…", "image": "/push-image/…" }
```

The app opens its notification screen (or the campaign text) when `type` is `ADMIN_BROADCAST`. The image appears in the push only when the server has a public base URL configured; otherwise the push goes out without it.

---

## 3. Checklist

**Packages**
- [ ] Package list with Active / Hidden filter and sort by price.
- [ ] Create / Edit dialog: coins, price, discount %, active.
- [ ] Hide / Show switch in the table (`PATCH isActive`).
- [ ] Delete with a "Hide instead" option.
- [ ] Field errors shown under inputs.

**Push**
- [ ] Push page shown to `SUPER_ADMIN` only.
- [ ] Compose form with counters, audience checkboxes, image and preview.
- [ ] Send sends `multipart/form-data` with repeated `targetRoles`.
- [ ] Campaign details poll until `COMPLETED` / `FAILED`.
- [ ] History table with a status filter.
