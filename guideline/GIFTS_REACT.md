# Gifts and Gift Categories: React + Vite guide (admin)

How the admin dashboard manages the gift store: first **categories**, then **gifts inside a category**. The app shows what is set here, and users send these gifts in lives and party rooms.

- **Base URL:** `{API}/api/v1`. Send the admin's `Authorization: Bearer <token>` (or the auth cookie).
- **Who:** every create, edit, delete and admin list is for `SUPER_ADMIN` and `SUB_ADMIN`.

```
Category (e.g. "Love")         up to 6 gifts each
 ├── 1  Rose      10 coins
 ├── 2  Heart     50 coins
 └── …  (sortOrder 1-6 = position in the category)
```

---

## 1. Rules to know before building the UI

| Rule | What the UI should do |
|---|---|
| A category holds **at most 6 gifts**, counting active and inactive ones (deleted ones do not count). | Disable "Add gift" when `giftCount` is 6. |
| A gift's `sortOrder` is its slot **1 to 6**, unique in the category. | Show the free slots only; leave it empty to take the first free slot. |
| Category names are unique, ignoring case ("Love" = "love"). | Show the 409 message under the name input. |
| Gift names are unique inside a category, ignoring case. | Same. |
| A category with gifts cannot be deleted. | Disable Delete while `giftCount > 0`, or explain the 400. |
| Deleting a gift hides it for good and frees its slot. | To pause a gift, use `isActive: false` instead. |
| The app catalogue shows only active categories that have at least one active gift. | Tell the admin why an empty category is not in the app. |
| Prices are whole coins, 0 to 1,000,000,000. | Number input with `step=1`. |

All create and edit requests are **`multipart/form-data`**, because they carry files. Numbers and booleans are sent as text (`"10"`, `"true"`); the server converts them. An empty field (`""`) means "not sent".

---

## 2. Gift categories

### Object

```json
{
  "_id": "6750b1f2c3d4e5f601234001",
  "name": "Love",
  "icon": "/image/1733565600000-love.png",
  "sortOrder": 1,
  "isActive": true,
  "giftCount": 3,
  "createdBy": "6750b1f2c3d4e5f601230009",
  "createdAt": "2026-12-07T10:00:00.000Z",
  "updatedAt": "2026-12-07T10:00:00.000Z"
}
```

- **`icon`:** a path. Show it as `{API_HOST}{icon}`.
- **`giftCount`:** gifts in the category (at most 6).

### Create

```http
POST /api/v1/gift-categories
Content-Type: multipart/form-data

name=Love
sortOrder=1
isActive=true
image=<file>
```

| Field | Required | Rule |
|---|---|---|
| `name` | yes | 1–50 characters |
| `image` | no | one image: the category icon |
| `sortOrder` | no | whole number 0–10000, lower first (default 0) |
| `isActive` | no | `true` / `false` (default true) |

`201` with the category in `data`.

### List (admin)

```http
GET /api/v1/gift-categories/admin?isActive=true
```

- **Paging:** none. `data` is the whole list (categories are few).
- **Order:** by `sortOrder`, then oldest first.
- **`isActive`:** optional filter.

### Edit

```http
PATCH /api/v1/gift-categories/:id
Content-Type: multipart/form-data

name=Love & Hearts
image=<new file>
```

- **Fields:** any of `name`, `sortOrder`, `isActive`, `image`. Send only what changed.
- **Empty body:** 400 "Nothing to update".
- **New `image`:** replaces the icon.

### Delete

```http
DELETE /api/v1/gift-categories/:id
```

400 "Delete or move the gifts first" while the category still has gifts.

### Errors

| Status | When | `errors[].path` |
|---|---|---|
| 400 | name missing or too long, bad sort order, more than one image, nothing to update, category still has gifts | the field |
| 404 | category not found | – |
| 409 | "Category name already exists" | `name` |

---

## 3. Gifts

### Object (admin)

```json
{
  "_id": "6750b1f2c3d4e5f601235001",
  "category": { "_id": "6750b1f2c3d4e5f601234001", "name": "Love", "isActive": true },
  "name": "Rose",
  "emoji": "/gift-emoji/1733565600000-rose.png",
  "svga": "/gift-svga/1733565600000-rose.svga",
  "price": 10,
  "sortOrder": 1,
  "isActive": true,
  "createdBy": "6750b1f2c3d4e5f601230009",
  "createdAt": "2026-12-07T10:00:00.000Z",
  "updatedAt": "2026-12-07T10:00:00.000Z"
}
```

- **`category`:** filled in (`_id`, `name`, `isActive`) in the list and single-gift responses. Create and update responses may carry only its id.
- **`emoji`:** the still image, used in the gift picker.
- **`svga`:** the full-screen animation played when the gift is sent.

### Create

```http
POST /api/v1/gifts
Content-Type: multipart/form-data

category=6750b1f2c3d4e5f601234001
name=Rose
price=10
sortOrder=1
isActive=true
giftEmoji=<png/webp/jpg file>
giftSvga=<.svga file>
```

| Field | Required | Rule |
|---|---|---|
| `category` | yes | category `_id` |
| `name` | yes | 1–50 characters, unique in the category |
| `price` | yes | whole number 0–1,000,000,000 (coins) |
| `giftEmoji` | yes | one image: png, webp, jpg, jpeg |
| `giftSvga` | yes | one `.svga` file |
| `sortOrder` | no | 1–6, a free slot; empty = first free slot |
| `isActive` | no | default true |

`201` with the gift in `data`.

### List (admin)

```http
GET /api/v1/gifts/admin?category=<id>&isActive=true&page=1&limit=20
```

- **Filters:** `category` and `isActive`, both optional.
- **Paging:** `limit` at most 100.
- **Order:** by category, then slot.
- **Response:** `data` is the gift list, `pagination` is `{ page, limit, total, totalPage }`.

For the category page, call it with `category=<id>&limit=6`: that is every gift of the category.

### One gift

```http
GET /api/v1/gifts/:id
```

### Edit

```http
PATCH /api/v1/gifts/:id
Content-Type: multipart/form-data

price=15
giftSvga=<new file>
```

- **Fields:** any of `category`, `name`, `price`, `sortOrder`, `isActive`, `giftEmoji`, `giftSvga`. Send only what changed.
- **Empty body:** 400 "Nothing to update".
- **New file:** replaces the old one.
- **Moving to another category** (`category=<other id>`):
  - The target must have fewer than 6 gifts.
  - Without `sortOrder`, the gift keeps its slot if it is free there, otherwise it takes the first free slot.

### Delete

```http
DELETE /api/v1/gifts/:id
```

The gift disappears from the admin lists and the app, and its slot becomes free. Gifts already sent stay in wallet history.

### Errors

| Status | Message | `errors[].path` |
|---|---|---|
| 400 | "Gift emoji image is required" / "Gift svga animation is required" | `giftEmoji` / `giftSvga` |
| 400 | "A category can have maximum 6 gifts" | `category` |
| 400 | "Sort order must be between 1 and 6", bad price, name too long, wrong file type | the field |
| 404 | "Gift not found" / "Gift category not found" | – / `category` |
| 409 | "This sort order is already used in this category" | `sortOrder` |
| 409 | gift name already used in the category | `name` |

---

## 4. What the app gets (for the preview)

```http
GET /api/v1/gifts
```

Any logged-in user can call this. It returns active categories with their active gifts, in `sortOrder`. Categories with no active gift are left out.

```json
{
  "success": true,
  "message": "Gift catalogue retrieved successfully",
  "data": [
    {
      "_id": "6750b1f2c3d4e5f601234001",
      "name": "Love",
      "icon": "/image/…",
      "sortOrder": 1,
      "gifts": [
        { "_id": "…", "name": "Rose", "emoji": "/gift-emoji/…", "svga": "/gift-svga/…", "price": 10, "sortOrder": 1 }
      ]
    }
  ]
}
```

- **Cache:** it is cached for 10 minutes, but every admin change clears it, so the app sees changes at once.
- **Use in the dashboard:** use it for an "App preview" tab that shows exactly what users see.

Users send a gift with:
- **Live:** `POST /lives/:liveId/gifts` `{ giftId, quantity, idempotencyKey }`
- **Party room:** `POST /party-rooms/:partyRoomId/gifts` (same body plus an optional `receiverId`)

The server charges `price × quantity` from the database price, so changing a price applies to the next gift sent.

---

## 5. RTK Query

```ts
export interface GiftCategory {
  _id: string;
  name: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
  giftCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Gift {
  _id: string;
  category: { _id: string; name: string; isActive: boolean } | string;
  name: string;
  emoji: string;
  svga: string;
  price: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput { name?: string; sortOrder?: number; isActive?: boolean; image?: File }
export interface GiftInput {
  category?: string;
  name?: string;
  price?: number;
  sortOrder?: number;
  isActive?: boolean;
  giftEmoji?: File;
  giftSvga?: File;
}

// Only fields that are set go into the form, so PATCH sends just what changed.
const toForm = (values: Record<string, unknown>) => {
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    form.append(key, value instanceof File ? value : String(value));
  });
  return form;
};

export const giftsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Categories
    getGiftCategories: build.query<GiftCategory[], { isActive?: boolean } | void>({
      query: (params) => ({ url: "/gift-categories/admin", params: params ?? undefined }),
      transformResponse: (res: { data: GiftCategory[] }) => res.data,
      providesTags: ["GiftCategories"],
    }),
    createGiftCategory: build.mutation<GiftCategory, CategoryInput>({
      query: (body) => ({ url: "/gift-categories", method: "POST", body: toForm({ ...body }) }),
      transformResponse: (res: { data: GiftCategory }) => res.data,
      invalidatesTags: ["GiftCategories"],
    }),
    updateGiftCategory: build.mutation<GiftCategory, { id: string } & CategoryInput>({
      query: ({ id, ...body }) => ({ url: `/gift-categories/${id}`, method: "PATCH", body: toForm(body) }),
      transformResponse: (res: { data: GiftCategory }) => res.data,
      invalidatesTags: ["GiftCategories"],
    }),
    deleteGiftCategory: build.mutation<void, string>({
      query: (id) => ({ url: `/gift-categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["GiftCategories"],
    }),

    // Gifts
    getGifts: build.query<
      { data: Gift[]; pagination: { page: number; limit: number; total: number; totalPage: number } },
      { category?: string; isActive?: boolean; page?: number; limit?: number }
    >({
      query: (params) => ({ url: "/gifts/admin", params }),
      providesTags: ["Gifts"],
    }),
    createGift: build.mutation<Gift, GiftInput>({
      query: (body) => ({ url: "/gifts", method: "POST", body: toForm({ ...body }) }),
      transformResponse: (res: { data: Gift }) => res.data,
      // giftCount changes too.
      invalidatesTags: ["Gifts", "GiftCategories"],
    }),
    updateGift: build.mutation<Gift, { id: string } & GiftInput>({
      query: ({ id, ...body }) => ({ url: `/gifts/${id}`, method: "PATCH", body: toForm(body) }),
      transformResponse: (res: { data: Gift }) => res.data,
      invalidatesTags: ["Gifts", "GiftCategories"],
    }),
    deleteGift: build.mutation<void, string>({
      query: (id) => ({ url: `/gifts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Gifts", "GiftCategories"],
    }),

    // What the app shows
    getGiftCatalogue: build.query<(Pick<GiftCategory, "_id" | "name" | "icon" | "sortOrder"> & { gifts: Gift[] })[], void>({
      query: () => "/gifts",
      transformResponse: (res: { data: never }) => res.data,
      providesTags: ["Gifts", "GiftCategories"],
    }),
  }),
});

export const {
  useGetGiftCategoriesQuery,
  useCreateGiftCategoryMutation,
  useUpdateGiftCategoryMutation,
  useDeleteGiftCategoryMutation,
  useGetGiftsQuery,
  useCreateGiftMutation,
  useUpdateGiftMutation,
  useDeleteGiftMutation,
  useGetGiftCatalogueQuery,
} = giftsApi;
```

- **Tags:** add `"Gifts"` and `"GiftCategories"` to `tagTypes` in `baseApi`.
- **Content-Type:** do not set it for `FormData`; the browser adds the boundary.

Showing field errors from a failed request:

```ts
type ApiErr = { data?: { message?: string; errors?: { path: (string | number)[]; message: string }[] } };

export const fieldErrors = (e: unknown) => {
  const out: Record<string, string> = {};
  for (const err of (e as ApiErr).data?.errors ?? []) {
    const field = String(err.path[err.path.length - 1] ?? "");
    if (field) out[field] = err.message;
  }
  return out; // e.g. { sortOrder: "This sort order is already used in this category" }
};
```

---

## 6. Screens

### 6.1 Categories page

**Table columns:**
- Icon
- Name
- Order (`sortOrder`)
- Gifts: `giftCount` / 6
- Active switch (`PATCH isActive`)
- Actions: Open, Edit, Delete

Sort the rows by `sortOrder`. To reorder, either edit the number or drag rows and send `PATCH { sortOrder }` for each row that moved.

**Delete:** disabled while `giftCount > 0`, with the tooltip "Delete or move its gifts first".

**Create / Edit dialog:**
- Name (counter out of 50)
- Icon upload with a preview
- Order
- Active

### 6.2 Category detail: the 6 slots

Show a 6-card grid, slot 1 to 6, from `useGetGiftsQuery({ category: id, limit: 6 })`:

```tsx
const { data } = useGetGiftsQuery({ category: id, limit: 6 });
const bySlot = new Map((data?.data ?? []).map((g) => [g.sortOrder, g]));

return (
  <div className="grid grid-cols-3 gap-4">
    {[1, 2, 3, 4, 5, 6].map((slot) => {
      const gift = bySlot.get(slot);
      return gift ? (
        <GiftCard key={slot} gift={gift} onEdit={() => openEdit(gift)} />
      ) : (
        <EmptySlot key={slot} slot={slot} onAdd={() => openCreate({ category: id, sortOrder: slot })} />
      );
    })}
  </div>
);
```

**Gift card:**
- `emoji` image, name, price with a coin icon, and an Active switch.
- Inactive gifts are greyed out.
- Menu: Edit, Move to category, Delete.

**Empty slot:** a "+ Add gift" button that opens the create dialog with that slot already chosen.

### 6.3 Create / Edit gift dialog

| Input | Notes |
|---|---|
| Category | Select. In create it is fixed to the current category. In edit, changing it moves the gift; only categories with `giftCount < 6` can be chosen. |
| Name | Required, counter out of 50 |
| Price (coins) | Whole number, required |
| Slot | Select with only the free slots of the category, plus "First free". |
| Emoji image | Required in create; png / webp / jpg. Show a preview. |
| SVGA animation | Required in create; `.svga`. Show the file name, and play it if an SVGA player is added (e.g. `svgaplayerweb`). |
| Active | Switch, on by default |

In edit, the file inputs are optional: leave them empty to keep the current files.

On submit:
1. Disable the button.
2. Call the mutation.
3. On error, map `fieldErrors(e)` onto the inputs and show `message` in a toast.

### 6.4 App preview tab

`useGetGiftCatalogueQuery()` shows category tabs with a gift grid, as the app does. Add a note: "Categories with no active gift are hidden in the app."

---

## 7. Checklist

- [ ] Categories page: list, create, edit, active switch, reorder, delete (disabled while it has gifts).
- [ ] Category detail with 6 slots and "Add gift" on empty slots.
- [ ] Gift create with both files required; edit with files optional.
- [ ] Only free slots offered; 409 on `sortOrder` shown under the input.
- [ ] Moving a gift only to categories with room.
- [ ] Delete gift with confirm; suggest "Make inactive" to pause instead.
- [ ] Field errors mapped from `errors[].path`.
- [ ] App preview tab from `GET /gifts`.
- [ ] Images shown with the API host prefix.
