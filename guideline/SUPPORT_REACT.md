# Support Tickets (admin): React + Vite guide

The Support page in the admin dashboard: users' tickets, who works on them, internal notes, and resolving a ticket. A resolve emails the user.

**Base URL:** `{API}/api/v1`

| API | Who | For |
|---|---|---|
| `GET /dashboard/support/stats` | SUPER_ADMIN, SUB_ADMIN | cards and tab counts |
| `GET /support` | SUPER_ADMIN, SUB_ADMIN | ticket table |
| `GET /support/:id` | SUPER_ADMIN, SUB_ADMIN | ticket page |
| `PATCH /support/:id/assign` | **SUPER_ADMIN only** | give a ticket to an admin |
| `PATCH /support/:id/status` | see below | In progress / Resolve |
| `POST /support/:id/notes` | see below | add an internal note |
| `GET /support/:id/notes` | SUPER_ADMIN, SUB_ADMIN | the notes |

**Who can work on a ticket** (change its status, add a note):
- `SUPER_ADMIN`: any ticket.
- `SUB_ADMIN`: only tickets assigned to them. Otherwise 403 `NOT_ASSIGNED`.

Every admin can read every ticket and its notes.

**Ticket flow:** `PENDING` (new) → `IN_PROGRESS` → `RESOLVED` (final).
- A resolved ticket cannot be changed, assigned or reopened.
- `PENDING` is only the starting state; an admin cannot set it.

---

## 1. Stats cards

```http
GET /api/v1/dashboard/support/stats
```

```json
{
  "success": true,
  "message": "Support stats retrieved successfully",
  "data": {
    "total": 240,
    "byStatus": { "PENDING": 18, "IN_PROGRESS": 7, "RESOLVED": 215 },
    "open": 25,
    "unassigned": 9,
    "assignedToMe": 4,
    "createdToday": 6,
    "resolvedToday": 5,
    "avgResolutionHours": 13.5,
    "resolvedLast30Days": 61,
    "openIssueTypes": [
      { "issueType": "Payment", "count": 11 },
      { "issueType": "Other", "count": 6 }
    ]
  }
}
```

| Field | Meaning |
|---|---|
| `byStatus` | tab badges |
| `open` | not resolved |
| `unassigned` | open, nobody on it |
| `assignedToMe` | open tickets of the logged-in admin |
| `avgResolutionHours` | average time from creation to resolve, over tickets resolved in the last 30 days. `null` when none. |
| `openIssueTypes` | top 5 issue types among open tickets. `"Other"` = no issue type. |

"Today" is Dhaka time.

---

## 2. Ticket table

```http
GET /api/v1/support?status=PENDING&assignedTo=me&issueType=Payment&search=TK-1&page=1&limit=20
```

| Query | Values |
|---|---|
| `status` | `PENDING`, `IN_PROGRESS`, `RESOLVED`. Leave it out for all. |
| `assignedTo` | `me`, or an admin's `_id` |
| `issueType` | exact issue type, case-insensitive |
| `search` | the **start** of the ticket number or of the user's email |
| `page`, `limit` | page from 1, limit 1–**50** (default 20) |

Newest first.

```json
{
  "success": true,
  "message": "…",
  "pagination": { "page": 1, "limit": 20, "total": 18, "totalPage": 1 },
  "data": [
    {
      "_id": "6750b1f2c3d4e5f601236001",
      "ticketNo": "TK-10234",
      "user": { "_id": "…", "name": "Alice", "profile": "/image/a.png", "email": "alice@x.com" },
      "email": "alice@x.com",
      "issueType": "Payment",
      "subject": "Coins not added",
      "description": "I paid 99 but got no coins…",
      "attachments": [
        { "url": "/support/…/receipt.jpg", "originalName": "receipt.jpg", "mimeType": "image/jpeg", "size": 183422, "kind": "IMAGE" }
      ],
      "status": "PENDING",
      "assignedTo": null,
      "createdAt": "2026-12-07T09:12:00.000Z",
      "updatedAt": "2026-12-07T09:12:00.000Z"
    }
  ]
}
```

- **`assignedTo`:** a filled-in admin (`{ _id, name, email, profile, role }`) or empty.
- **Unassigned filter:** the list has none. Use the "Unassigned" card count, and for now filter the `PENDING` tab on the client by `!assignedTo`.

---

## 3. Ticket page

```http
GET /api/v1/support/:id
```

The same ticket, with these admins filled in as well:
- `assignedTo`, `assignedBy` and `assignedAt`;
- `resolvedBy`, `resolvedAt` and `resolutionMessage` once resolved.

`404` for an unknown id.

**Attachments:** `kind` is `IMAGE`, `VIDEO` or `FILE` (pdf, doc, docx, txt). Show each as `{API_HOST}{url}`:
- images as thumbnails with a lightbox;
- videos in a `<video controls>` player;
- files as download links, with the size.

---

## 4. Assign (SUPER_ADMIN)

```http
PATCH /api/v1/support/:id/assign
{ "adminId": "6750b1f2c3d4e5f601230009" }
```

Gives the ticket to a `SUPER_ADMIN` or `SUB_ADMIN`. Assigning again to another admin moves it.

| Status | `errorType` | When |
|---|---|---|
| 400 | `TICKET_RESOLVED` | ticket already resolved |
| 400 | `NOT_AN_ADMIN` | `adminId` is not an admin |
| 404 | `ADMIN_NOT_FOUND` | no such admin, or banned |
| 409 | `ALREADY_ASSIGNED` | already assigned to this admin |

**The admin picker:** there is **no API that lists admins yet**, so the "Assign to" dropdown needs one first. Ask the backend for it, for example `GET /dashboard/admins`. Until then, offer only "Assign to me" (`adminId` = the logged-in admin's id).

---

## 5. Change status / resolve

```http
PATCH /api/v1/support/:id/status
{ "status": "IN_PROGRESS" }
```

```http
PATCH /api/v1/support/:id/status
{ "status": "RESOLVED", "resolutionMessage": "We added 1,000 coins to your wallet. Sorry for the trouble." }
```

- **`status`:** `IN_PROGRESS` or `RESOLVED`.
- **`resolutionMessage`:** required for `RESOLVED`, at most 2000 characters. It is emailed to the user, so write it for the user.

| Status | `errorType` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | missing `resolutionMessage` on resolve, bad status |
| 400 | `TICKET_RESOLVED` | already resolved |
| 403 | `NOT_ASSIGNED` | a SUB_ADMIN on a ticket that is not theirs |
| 409 | `STATUS_ALREADY_SET` | the ticket already has that status |

---

## 6. Internal notes

Notes are for admins only; the user never sees them.

```http
POST /api/v1/support/:id/notes
{ "text": "Checked the payment gateway: payment succeeded, coins missing." }
```

- **`text`:** 1–2000 characters.
- **Who:** the same rule as status (SUB_ADMIN only on their own tickets).
- **Response:** `201` with the note.

```http
GET /api/v1/support/:id/notes?page=1&limit=50
```

**Oldest first**, like a chat. Each note: `{ _id, ticket, author: { _id, name, email, profile, role }, text, createdAt }`.

---

## 7. RTK Query

```ts
export type TicketStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";
export interface AdminRef { _id: string; name: string; email?: string; profile?: string | null; role: string }
type Paged<T> = { data: T[]; pagination: { page: number; limit: number; total: number; totalPage: number } };

export interface SupportAttachment { url: string; originalName: string; mimeType: string; size: number; kind: "IMAGE" | "VIDEO" | "FILE" }

export interface SupportTicket {
  _id: string;
  ticketNo: string;
  user: { _id: string; name: string; profile?: string | null; email: string };
  email: string;
  issueType?: string;
  subject: string;
  description: string;
  attachments: SupportAttachment[];
  status: TicketStatus;
  assignedTo?: AdminRef | null;
  assignedBy?: AdminRef | null;
  assignedAt?: string;
  resolutionMessage?: string;
  resolvedBy?: AdminRef | null;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportNote { _id: string; ticket: string; author: AdminRef; text: string; createdAt: string }

export interface SupportStats {
  total: number;
  byStatus: Record<TicketStatus, number>;
  open: number;
  unassigned: number;
  assignedToMe: number;
  createdToday: number;
  resolvedToday: number;
  avgResolutionHours: number | null;
  resolvedLast30Days: number;
  openIssueTypes: { issueType: string; count: number }[];
}

export const supportApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSupportStats: build.query<SupportStats, void>({
      query: () => "/dashboard/support/stats",
      transformResponse: (res: { data: SupportStats }) => res.data,
      providesTags: ["Support"],
    }),
    getTickets: build.query<
      Paged<SupportTicket>,
      { status?: TicketStatus; assignedTo?: string; issueType?: string; search?: string; page?: number; limit?: number }
    >({
      query: (params) => ({ url: "/support", params }),
      providesTags: ["Support"],
    }),
    getTicket: build.query<SupportTicket, string>({
      query: (id) => `/support/${id}`,
      transformResponse: (res: { data: SupportTicket }) => res.data,
      providesTags: (_r, _e, id) => [{ type: "Support", id }],
    }),
    assignTicket: build.mutation<SupportTicket, { id: string; adminId: string }>({
      query: ({ id, adminId }) => ({ url: `/support/${id}/assign`, method: "PATCH", body: { adminId } }),
      invalidatesTags: (_r, _e, { id }) => ["Support", { type: "Support", id }],
    }),
    updateTicketStatus: build.mutation<
      SupportTicket,
      { id: string; status: "IN_PROGRESS" | "RESOLVED"; resolutionMessage?: string }
    >({
      query: ({ id, ...body }) => ({ url: `/support/${id}/status`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => ["Support", { type: "Support", id }],
    }),
    getTicketNotes: build.query<Paged<SupportNote>, { id: string; page?: number; limit?: number }>({
      query: ({ id, ...params }) => ({ url: `/support/${id}/notes`, params }),
      providesTags: (_r, _e, { id }) => [{ type: "Support", id: `notes-${id}` }],
    }),
    addTicketNote: build.mutation<SupportNote, { id: string; text: string }>({
      query: ({ id, text }) => ({ url: `/support/${id}/notes`, method: "POST", body: { text } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Support", id: `notes-${id}` }],
    }),
  }),
});

export const {
  useGetSupportStatsQuery,
  useGetTicketsQuery,
  useGetTicketQuery,
  useAssignTicketMutation,
  useUpdateTicketStatusMutation,
  useGetTicketNotesQuery,
  useAddTicketNoteMutation,
} = supportApi;
```

Add `"Support"` to `tagTypes` in `baseApi`.

Which actions to show:

```ts
export const ticketActions = (
  ticket: SupportTicket,
  me: { _id: string; role: "SUPER_ADMIN" | "SUB_ADMIN" },
) => {
  const resolved = ticket.status === "RESOLVED";
  const canWork = me.role === "SUPER_ADMIN" || ticket.assignedTo?._id === me._id;
  return {
    canAssign: me.role === "SUPER_ADMIN" && !resolved,
    canStart: canWork && ticket.status === "PENDING",
    canResolve: canWork && !resolved,
    canNote: canWork && !resolved,
  };
};
```

---

## 8. Screens

### 8.1 Support page

**Cards:**

| Card | Field |
|---|---|
| Open | `open` |
| Unassigned | `unassigned` |
| Assigned to me | `assignedToMe` |
| New today | `createdToday` |
| Resolved today | `resolvedToday` |
| Avg resolution | `avgResolutionHours` h, or "—" when null |

Under the cards, a small "Open by issue type" bar list from `openIssueTypes`.

**Tabs:** All / Pending (`byStatus.PENDING`) / In progress / Resolved, each with its count badge.

**Filters:**
- An "Assigned to me" toggle (`assignedTo=me`).
- An issue type select.
- Search: "Ticket no. or email", matched from the start, debounced.

**Table columns:**
- Ticket no.
- User: avatar, name and email.
- Subject
- Issue type
- Status badge: PENDING amber, IN_PROGRESS blue, RESOLVED green.
- Assigned to: name, or an "Unassigned" chip.
- Created: relative time.

A row click opens the ticket.

### 8.2 Ticket page

**Header:**
- Ticket no., status badge, subject.
- User card: click it to open user details (`/dashboard/users/:id`).

**Body:**
- The description.
- The attachments gallery.

**Side panel:**
- Assigned to, assigned by and assigned at.
- **Assign** button for SUPER_ADMIN.
- **Start working** button (`IN_PROGRESS`).
- **Resolve** button: opens a dialog with a required message (counter out of 2000) and the hint "This is emailed to the user".

**Resolved block:** resolved by, resolved at, and the message.

**Notes:** a chat-style list, oldest first, with author and time, and an input at the bottom (hidden when `canNote` is false). Load the next page with "Load more" when `total` is above what is shown.

On a 403 `NOT_ASSIGNED`, show "Assign this ticket to yourself first" (only a SUPER_ADMIN can assign).

---

## 9. Checklist

- [ ] Stats cards and tab badges from `/dashboard/support/stats`.
- [ ] Ticket table: status tabs, assigned-to-me, issue type, search, paging (max 50).
- [ ] Ticket page with attachments (image, video, file).
- [ ] Assign (SUPER_ADMIN): "Assign to me" now; an admin picker once an admin list API exists.
- [ ] Start working / Resolve with a required message.
- [ ] Internal notes, oldest first.
- [ ] Buttons follow `ticketActions()`; errors mapped by `errorType`.
- [ ] Refetch stats and the list after every action.
