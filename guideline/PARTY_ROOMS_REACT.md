# Party Rooms (admin): React + Vite guide

The Party Rooms page in the admin dashboard shows every party room with these details:
- who created it (the host);
- who is in a seat now, and everyone who sat before;
- how many people are watching now, the most at once, and how many different people joined;
- gift totals, and the top gifters.

The admin can also **end a live room**.

- **Base URL:** `{API}/api/v1/dashboard/party-rooms`
- **Who:** `SUPER_ADMIN` and `SUB_ADMIN`

| API | For |
|---|---|
| `GET /stats` | the cards on top |
| `GET /` | the room table (live and ended) |
| `GET /:id` | the room page |
| `GET /:id/seats` | seat history tab |
| `GET /:id/viewers` | viewers tab |
| `POST /:id/end` | "End room" button |

---

## 1. Words used here

| Field | Meaning |
|---|---|
| `audienceCount` | people in the room **now** (live from the app's heartbeats; `0` once ended) |
| `seatedCount` | people in a seat **now** (`0` once ended) |
| `peakAudience` | the most people in the room at the same time |
| `uniqueViewers` | how many **different** people joined (a person who joins 3 times counts once) |
| `giftCoins` / `giftCount` | coins spent on gifts in the room / number of gifts |
| `durationSeconds` | from start to end, or until now while live |
| `endReason` | `CREATOR_ENDED` (host ended), `HOST_DISCONNECTED` (host left the app for 60 s), `ADMIN_ENDED` |

`peakAudience`, `uniqueViewers` and the viewer list are recorded from this release on. Rooms from before show `0` and an empty viewer list.

---

## 2. Stats cards

```http
GET /api/v1/dashboard/party-rooms/stats
```

```json
{
  "success": true,
  "message": "Party room stats retrieved successfully",
  "data": {
    "liveRooms": 4,
    "audienceNow": 132,
    "seatedNow": 19,
    "roomsToday": 27,
    "totalRooms": 1840,
    "giftCoinsToday": 56000
  }
}
```

"Today" follows Dhaka time (from 00:00 +06:00). Refresh the cards every 10–15 s while the page is open.

---

## 3. Room table

```http
GET /api/v1/dashboard/party-rooms?status=LIVE&searchTerm=queen&page=1&limit=20
```

| Query | Values |
|---|---|
| `status` | `all` (default), `LIVE`, `ENDED` |
| `searchTerm` | part of the room title **or** the host's name, case-insensitive |
| `hostId` | only this host's rooms (e.g. from the user details page) |
| `page`, `limit` | page from 1, limit 1–100 (default 20) |

Newest first.

```json
{
  "success": true,
  "message": "Party rooms retrieved successfully",
  "pagination": { "page": 1, "limit": 20, "total": 31, "totalPage": 2 },
  "data": [
    {
      "partyRoomId": "6750b1f2c3d4e5f601234567",
      "title": "Friday Night",
      "status": "LIVE",
      "host": { "_id": "…", "name": "Party Queen", "email": "queen@x.com", "profile": "/image/q.png", "role": "HOST" },
      "hostConnected": true,
      "startedAt": "2026-12-07T14:00:00.000Z",
      "endedAt": null,
      "endReason": null,
      "durationSeconds": 3720,
      "seatedCount": 6,
      "audienceCount": 48,
      "peakAudience": 61,
      "uniqueViewers": 140,
      "giftCoins": 23500,
      "giftCount": 87
    }
  ]
}
```

- **`hostConnected: false`:** on a live room, the host's app is gone. The room ends by itself after 60 s unless they come back. Show a "Host away" badge.
- **Refresh:** refetch every 10 s while `status=LIVE` is selected. Ended rooms do not change.

---

## 4. Room page

```http
GET /api/v1/dashboard/party-rooms/:id
```

Everything from the table row, plus:

```json
{
  "roomId": "party_6750b1f2c3d4e5f601234567",
  "pendingRequests": 2,
  "seatHistoryCount": 14,
  "seats": [
    {
      "seatId": "…",
      "user": { "_id": "…", "name": "Alice", "email": "a@x.com", "profile": "/image/a.png", "role": "USER" },
      "seatedAt": "2026-12-07T14:10:00.000Z",
      "seatedSeconds": 3120,
      "connected": true
    }
  ],
  "gifts": {
    "successfulGiftCount": 87,
    "totalGiftValue": 23500,
    "hostGiftValue": 18000,
    "seatGiftValue": 5500,
    "sharedCoins": 3000
  },
  "topGifters": [
    { "user": { "_id": "…", "name": "Bob", "profile": "/image/b.png", "role": "USER" }, "coins": 9000, "gifts": 30 }
  ]
}
```

| Field | Meaning |
|---|---|
| `seats` | people in a seat **now**, in seating order. Empty once the room has ended. `connected: false` means their app is gone; they lose the seat after 60 s. |
| `pendingRequests` | seat requests the host has not answered |
| `seatHistoryCount` | everyone who ever sat (the Seats tab total) |
| `gifts.hostGiftValue` / `gifts.seatGiftValue` | coins of gifts to the host / to seated users |
| `gifts.sharedCoins` | coins the host shared with seated users |
| `topGifters` | top 5 by coins |

`404` "Party room not found" for an unknown id.

---

## 5. Seat history

```http
GET /api/v1/dashboard/party-rooms/:id/seats?page=1&limit=20
```

Everyone who sat in the room, latest first.

```json
{
  "data": [
    {
      "seatId": "…",
      "user": { "_id": "…", "name": "Alice", "profile": "…", "role": "USER" },
      "status": "LEFT",
      "requestedAt": "2026-12-07T14:09:00.000Z",
      "seatedAt": "2026-12-07T14:10:00.000Z",
      "endedAt": "2026-12-07T14:52:00.000Z",
      "seatedSeconds": 2520
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 14, "totalPage": 1 }
}
```

| `status` | Badge |
|---|---|
| `APPROVED` | Sitting now (green) |
| `LEFT` | Left (grey). This includes seats freed when the room ended. |
| `REMOVED` | Removed by host (red) |

---

## 6. Viewers

```http
GET /api/v1/dashboard/party-rooms/:id/viewers?page=1&limit=20
```

One row per person who joined as audience, latest first:

```json
{
  "data": [
    {
      "user": { "_id": "…", "name": "Alice", "profile": "…", "role": "USER" },
      "firstJoinedAt": "2026-12-07T14:05:00.000Z",
      "lastJoinedAt": "2026-12-07T14:31:00.000Z",
      "joinCount": 2
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 140, "totalPage": 7 }
}
```

`total` here equals the room's `uniqueViewers`.

---

## 7. End a room

```http
POST /api/v1/dashboard/party-rooms/:id/end
```

What happens:
- the room ends with `endReason: ADMIN_ENDED`;
- every seat is freed;
- everyone in the room gets the `party.ended` socket event, and the app closes the room.

```json
{
  "success": true,
  "message": "Party room ended",
  "data": {
    "partyRoomId": "…",
    "status": "ENDED",
    "endedAt": "2026-12-07T15:02:00.000Z",
    "endReason": "ADMIN_ENDED",
    "successfulGiftCount": 87,
    "totalGiftValue": 23500,
    "hostGiftValue": 18000,
    "seatGiftValue": 5500,
    "sharedCoins": 3000
  }
}
```

- **409 `PARTY_ROOM_ENDED`:** the room has already ended. Refetch the room.
- **404:** unknown room.

---

## 8. RTK Query

```ts
export interface AdminUserRef { _id: string; name: string; email?: string; profile?: string | null; role: string }
type Paged<T> = { data: T[]; pagination: { page: number; limit: number; total: number; totalPage: number } };

export interface PartyRoomRow {
  partyRoomId: string;
  title: string;
  status: "LIVE" | "ENDED";
  host: AdminUserRef;
  hostConnected: boolean;
  startedAt: string;
  endedAt: string | null;
  endReason: "CREATOR_ENDED" | "HOST_DISCONNECTED" | "ADMIN_ENDED" | null;
  durationSeconds: number;
  seatedCount: number;
  audienceCount: number;
  peakAudience: number;
  uniqueViewers: number;
  giftCoins: number;
  giftCount: number;
}

export interface PartyRoomDetails extends PartyRoomRow {
  roomId: string;
  pendingRequests: number;
  seatHistoryCount: number;
  seats: { seatId: string; user: AdminUserRef; seatedAt: string | null; seatedSeconds: number; connected: boolean }[];
  gifts: { successfulGiftCount: number; totalGiftValue: number; hostGiftValue: number; seatGiftValue: number; sharedCoins: number };
  topGifters: { user: AdminUserRef; coins: number; gifts: number }[];
}

export interface SeatHistoryRow {
  seatId: string;
  user: AdminUserRef;
  status: "APPROVED" | "LEFT" | "REMOVED";
  requestedAt: string;
  seatedAt: string | null;
  endedAt: string | null;
  seatedSeconds: number;
}

export interface ViewerRow { user: AdminUserRef; firstJoinedAt: string; lastJoinedAt: string; joinCount: number }

export interface PartyRoomStats {
  liveRooms: number;
  audienceNow: number;
  seatedNow: number;
  roomsToday: number;
  totalRooms: number;
  giftCoinsToday: number;
}

const BASE = "/dashboard/party-rooms";

export const partyRoomsAdminApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPartyRoomStats: build.query<PartyRoomStats, void>({
      query: () => `${BASE}/stats`,
      transformResponse: (res: { data: PartyRoomStats }) => res.data,
      providesTags: ["PartyRooms"],
    }),
    getPartyRooms: build.query<
      Paged<PartyRoomRow>,
      { status?: "all" | "LIVE" | "ENDED"; searchTerm?: string; hostId?: string; page?: number; limit?: number }
    >({
      query: (params) => ({ url: BASE, params }),
      providesTags: ["PartyRooms"],
    }),
    getPartyRoom: build.query<PartyRoomDetails, string>({
      query: (id) => `${BASE}/${id}`,
      transformResponse: (res: { data: PartyRoomDetails }) => res.data,
      providesTags: (_r, _e, id) => [{ type: "PartyRooms", id }],
    }),
    getPartyRoomSeats: build.query<Paged<SeatHistoryRow>, { id: string; page?: number; limit?: number }>({
      query: ({ id, ...params }) => ({ url: `${BASE}/${id}/seats`, params }),
      providesTags: (_r, _e, { id }) => [{ type: "PartyRooms", id }],
    }),
    getPartyRoomViewers: build.query<Paged<ViewerRow>, { id: string; page?: number; limit?: number }>({
      query: ({ id, ...params }) => ({ url: `${BASE}/${id}/viewers`, params }),
      providesTags: (_r, _e, { id }) => [{ type: "PartyRooms", id }],
    }),
    endPartyRoom: build.mutation<unknown, string>({
      query: (id) => ({ url: `${BASE}/${id}/end`, method: "POST" }),
      invalidatesTags: (_r, _e, id) => ["PartyRooms", { type: "PartyRooms", id }],
    }),
  }),
});

export const {
  useGetPartyRoomStatsQuery,
  useGetPartyRoomsQuery,
  useGetPartyRoomQuery,
  useGetPartyRoomSeatsQuery,
  useGetPartyRoomViewersQuery,
  useEndPartyRoomMutation,
} = partyRoomsAdminApi;
```

Add `"PartyRooms"` to `tagTypes` in `baseApi`.

Live refresh:

```tsx
const [filters, setFilters] = useState({ status: "LIVE" as const, page: 1, limit: 20, searchTerm: "" });
const searchTerm = useDebounce(filters.searchTerm, 400);
const { data } = useGetPartyRoomsQuery(
  { ...filters, searchTerm: searchTerm || undefined },
  { pollingInterval: filters.status === "ENDED" ? 0 : 10_000, skipPollingIfUnfocused: true },
);
```

Duration helper:

```ts
export const formatDuration = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
};
```

---

## 9. Screens

### 9.1 Party Rooms page

**Cards:**

| Card | Field |
|---|---|
| Live rooms | `liveRooms` |
| Watching now | `audienceNow` |
| In seats now | `seatedNow` |
| Rooms today | `roomsToday` |
| Total rooms | `totalRooms` |
| Gift coins today | `giftCoinsToday` |

**Tabs:** Live / Ended / All.

**Search:** "Search by title or host", debounced.

**Table columns:**

| Column | Shows |
|---|---|
| Room | title, plus a LIVE dot or an ENDED badge |
| Host | avatar and name, with a "Host away" badge when `hostConnected === false` on a live room |
| Started | `startedAt` |
| Duration | `formatDuration(durationSeconds)` |
| Watching now | `audienceCount` (live only) |
| Peak | `peakAudience` |
| Viewers | `uniqueViewers` |
| Seats | `seatedCount` |
| Gifts | `giftCoins` coins, with `giftCount` gifts underneath |
| End reason | ended rooms only |
| Actions | View, and End (live only) |

A row click opens the room page.

### 9.2 Room page

**Header:**
- Title, status, host card (click it to go to user details), started time and live duration.
- An **End room** button on live rooms. Confirm first with "End this party room for everyone?", then call `endPartyRoom` and toast "Room ended".

**Stat chips:**
- Watching now
- Peak
- Viewers
- In seats
- Seat requests waiting
- Gift coins, split host / seats
- Coins shared

**Tabs:**
- **Seats now:** a grid of user avatars with "seated 52m" and a red dot when `connected === false`. Poll every 5 s while the room is live.
- **Seat history:** a table with the status badge, seated at, left at and duration.
- **Viewers:** a table with user, first joined, last joined and times joined.
- **Top gifters:** a top-5 list with coins and gift count.

---

## 10. Checklist

- [ ] Stats cards (polling while visible).
- [ ] Room table with Live / Ended / All tabs, search by title or host, and paging.
- [ ] Live counts refresh every 10 s on the Live tab.
- [ ] Room page: header, chips, Seats now, Seat history, Viewers, Top gifters.
- [ ] End room with confirm; 409 handled.
- [ ] Note for old rooms: peak and viewers start from this release.
