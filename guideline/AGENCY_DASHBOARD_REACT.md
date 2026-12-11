# Agency + Coin Seller: Admin Dashboard Guide (React + Vite)

> **Status:** Backend ready and tested (`tests/agency/*`, 63 test). Niche er shob path, field, errorType code theke neya.
> **Swagger:** `{{BASE_URL}}/docs` → "Agency" (Super Admin / Sub Admin / Agency group e).
> Ei guide e **duita dashboard area**: (A) Admin pages (SUPER_ADMIN / SUB_ADMIN), (B) Agency owner pages (role `AGENCY` login korle).

- Base: `{{BASE_URL}}/api/v1`, header `Authorization: Bearer <accessToken>` (ba cookie, existing setup er moto)
- List response: `{ success, message, pagination: { page, limit, total, totalPage }, data: [] }`
- Error: `{ success: false, message, errorType, errorMessages: [{ path, message }] }` — toast e `message`, logic e `errorType`.

---

## 0. Login + role routing (shobcheye age)

`POST /auth/admin-login` ekhon **AGENCY** o login korte pare (approve er shomoy email e pawa password diye).

Admin login response (age er motoi):
```json
{ "success": true, "data": { "accessToken": "...", "refreshToken": "...", "role": "SUPER_ADMIN", "permissions": ["DASHBOARD", "..."] } }
```
Agency login response:
```json
{
  "success": true,
  "message": "Admin logged in successfully",
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "role": "AGENCY",
    "permissions": [],
    "agency": { "_id": "6650a1b2c3d4e5f601234501", "name": "Star Agency", "status": "APPROVED", "sellerStatus": "NONE" }
  }
}
```

| Login error | errorType | UI |
|---|---|---|
| 401 | `API_ERROR` | "Invalid email or password" |
| 403 | `AGENCY_SUSPENDED` | "Your agency is suspended / not active" |
| 403 | `USER_BANNED` | account banned |

**Routing:**
- `role === "AGENCY"` → **Agency layout** (Section B sidebar). Admin pages ekদম dekhaben na.
- `role` SUPER_ADMIN / SUB_ADMIN → existing admin layout. Notun page "Agencies" dekhaben jodi `permissions` e `AGENCIES` thake (SUPER_ADMIN shob pay).
- Store: `role`, `permissions`, `agency` (localStorage/zustand jeta use hocche).

Sub admin permission list (`GET /admins/permissions`) e notun key ashbe: `{ key: "AGENCIES", label: "Agencies & Coin Sellers" }` — Sub admin create/edit form e checkbox automatic ashbe jodi list API theke render hoy.

---

## A. Admin pages (permission `AGENCIES`)

Sidebar group: **Agencies**
1. Agency Applications
2. Agencies (list + detail)
3. Coin Sellers (requests)
4. Seller Packages
5. Seller Stock Orders
6. Seller Transfers
7. Commission Settings

Pending Actions card (`GET /dashboard/overview/pending-actions`) e `agencyApplications` ekhon `available: true`; count = pending agency application + pending coin seller request. Click → Agency Applications page.

### A1. Agency list / applications
`GET /agency/admin?page=1&limit=20&status=PENDING&sellerStatus=&searchTerm=`
- `status`: PENDING | APPROVED | REJECTED | SUSPENDED (tabs)
- `sellerStatus`: NONE | PENDING | APPROVED | REJECTED | SUSPENDED
- `searchTerm`: agency name, NID, owner name/email/phone

Row:
```json
{
  "_id": "6650a1b2c3d4e5f601234501",
  "owner": { "_id": "...", "name": "Karim", "email": "karim@example.com", "contact": "01711111111", "profile": "/image/k.png", "country": "bangladesh", "city": "dhaka" },
  "name": "Star Agency",
  "contact": "01711111111",
  "nidNumber": "1990123456789",
  "nidFront": "/agency-docs/3f1c...e2.png",
  "nidBack": "/agency-docs/9ab0...71.png",
  "tinNumber": "123456789012",
  "status": "PENDING",
  "rejectReason": null,
  "sellerStatus": "NONE",
  "memberCount": 0,
  "appliedAt": "2026-12-10T08:00:00.000Z"
}
```
Image URL = `{{FILE_BASE_URL}}` + `nidFront` (existing image er moto).

Tab badge: `GET /agency/admin/stats`
```json
{ "data": { "total": 20, "pending": 3, "approved": 15, "rejected": 1, "suspended": 1, "sellers": { "pending": 1, "approved": 4, "suspended": 0 } } }
```

### A2. Agency detail
`GET /agency/admin/{id}` → upor er row + `reviewedBy` + `overview` (approved/suspended hole; shape B2 er moto, `heldCoins` shoho).

Tabs:
- **Hosts:** `GET /agency/admin/{id}/hosts?status=ACTIVE&searchTerm=` (status: ACTIVE | PENDING | LEFT | REMOVED | REJECTED | CANCELLED). Row: `{ _id, host: { _id, name, email, profile, ... }, status, joinedAt, endedAt, thisMonthCoins }`
- **Earnings:** `GET /agency/admin/{id}/earnings` (B6 er moto)
- **Transfers:** `GET /agency/admin/seller-transfers?agency={id}`

### A3. Approve / Reject application
`PATCH /agency/admin/{id}/review`
```json
{ "status": "APPROVED" }
{ "status": "REJECTED", "reason": "NID image is blurry" }
```
✅ 200:
```json
{ "success": true, "message": "Agency approved", "data": { "agency": { "...": "...", "status": "APPROVED" }, "emailSent": true } }
```
- Password **kokhono response e ashe na**. System random 12-char password banay, agency er email e pathay.
- `emailSent: false` hole warning toast: "Approved, but the email failed. Use Reset Password." ar **Reset Password** button highlight.
- ❌ 409 `AGENCY_NOT_PENDING` (already reviewed — list refresh), 409 `AGENCY_OWNER_ROLE_CHANGED`, 404 `AGENCY_NOT_FOUND`.
- Reject modal e `reason` (optional, max 500).

### A4. Suspend / Reactivate
`PATCH /agency/admin/{id}/status` body `{ "status": "SUSPENDED", "reason": "..." }` ba `{ "status": "APPROVED" }`
- Suspended: agency dashboard login bondho, list/top-up helper theke baad, commission HELD thake.
- Reactivate korle HELD commission pay hoye jay.
- ❌ 409 `AGENCY_STATUS_UNCHANGED`.

### A5. Reset password
`POST /agency/admin/{id}/reset-password` → `{ "data": { "emailSent": true } }`. Confirm dialog: "A new password will be emailed; the old one stops working."

### A6. Coin seller requests
List: `GET /agency/admin?sellerStatus=PENDING`
Decision: `PATCH /agency/admin/{id}/seller` body `{ "status": "APPROVED" | "REJECTED" | "SUSPENDED" }`

Allowed change (button dekhaben shudhu eigula):
| Current sellerStatus | Buttons |
|---|---|
| PENDING | Approve, Reject |
| APPROVED | Suspend |
| SUSPENDED | Approve (reactivate) |
| NONE / REJECTED | kichu na |

Onno kichu → 409 `AGENCY_SELLER_INVALID_CHANGE`.

### A7. Seller packages (CRUD)
- `GET /agency/admin/seller-packages` → `data: [{ _id, title, price, diamonds, isActive }]` (pagination nai)
- `POST /agency/admin/seller-packages` `{ "title": "Starter", "price": 1000, "diamonds": 90000, "isActive": true }` (price taka > 0, diamonds int ≥ 1)
- `PATCH /agency/admin/seller-packages/{id}` (je field change)
- `DELETE /agency/admin/seller-packages/{id}` — order thakle delete na hoye inactive hoy.

Note: eta app user er Package theke alada. Dam app package er cheye beshi rakha uchit (seller resale kore).

### A8. Seller stock orders
`GET /agency/admin/seller-orders?status=pending&agency=`
Row: `{ _id, agency: { name }, seller: { name, email, contact }, package: { title, price, diamonds }, price, diamonds, paymentMethod: { name, label, phoneNumber }, paymentReceivedPhoneNumber, transactionId, status, reviewedBy, reviewNote, createdAt }`

`PATCH /agency/admin/seller-orders/{id}/status` `{ "status": "success" | "failed", "note": "..." }`
- success → seller er stock (`sellerDiamonds`) e diamond jay, ekbar.
- ❌ 409 `SELLER_ORDER_ALREADY_REVIEWED`.

### A9. Seller transfers
`GET /agency/admin/seller-transfers?agency=&page=` → row `{ _id, sender: { name, email }, receiver: { _id, name, profile, email, role }, amount, currency: "DIAMOND", note, createdAt }`

### A10. Commission settings
`GET /agency/admin/settings`
```json
{ "data": { "slabs": [{ "minHosts": 1, "percent": 3 }, { "minHosts": 11, "percent": 5 }, { "minHosts": 31, "percent": 7 }, { "minHosts": 51, "percent": 8 }, { "minHosts": 101, "percent": 10 }], "updatedBy": null, "updatedAt": null } }
```
`PATCH /agency/admin/settings` `{ "slabs": [...] }`
- Rule: prothom `minHosts` = 1, `minHosts` upore uthbe, `percent` 0–50, max 20 slab.
- UI: table "From N hosts → %". Range text banan: 1–10, 11–30 ... (porer slab er minHosts − 1).

### A11. Manual settle (SUPER_ADMIN only)
`POST /agency/admin/settle` `{ "month": "2026-11" }` → `{ "data": { "month": "2026-11", "agencies": 20, "settled": 20, "alreadySettled": 0, "creditedCoins": 31000 } }`
- Auto job protita mash er 1 tarikh 00:05 (Bangladesh time) e chole. Ei button shudhu backup. Bar bar chaplem o double pay hoy na.
- ❌ 400 `AGENCY_MONTH_NOT_OVER` (cholti mash).
- SUB_ADMIN er jonno button hide (403).

---

## B. Agency owner pages (role `AGENCY`)

Sidebar:
1. Overview
2. Join Requests
3. My Hosts
4. Earnings
5. Coin Seller (sellerStatus onujayi)
6. Settings (password change)

Suspended agency: `/agency/me` chara shob 403 `AGENCY_SUSPENDED` dey (login o bondho). Global interceptor e `AGENCY_SUSPENDED` pele logout + message.

### B1. Me
`GET /agency/me` → agency + `owner: { _id, name, email, profile }`, `coins`, `sellerDiamonds`.

### B2. Overview
`GET /agency/me/overview`
```json
{
  "data": {
    "status": "APPROVED",
    "sellerStatus": "APPROVED",
    "activeHosts": 12,
    "pendingRequests": 2,
    "currentMonth": { "month": "2026-12", "hostCount": 13, "totalHostCoins": 52000, "percent": 5, "estimatedCoins": 2600, "percentWithActiveHosts": 5 },
    "lastEarning": { "month": "2026-11", "hostCount": 31, "percent": 7, "totalHostCoins": 31000, "agencyCoins": 2170, "status": "CREDITED" },
    "totalEarnedCoins": 2170,
    "heldCoins": 0,
    "coins": 170,
    "sellerDiamonds": 45000,
    "slabs": [{ "minHosts": 1, "percent": 3 }, { "minHosts": 11, "percent": 5 }]
  }
}
```
Cards: Active hosts · Pending requests · This month host income (`totalHostCoins`) · Estimated commission (`estimatedCoins`, `percent`%) · Coin balance · Seller stock. Slab table dekhan (current slab highlight).
Text: "Commission is paid by the admin on the 1st of next month. Hosts' coins are not reduced."

### B3. Join requests
- `GET /agency/me/requests?page=` → `{ _id, host: { _id, name, profile, email, country, level }, status: "PENDING", requestedAt }`
- `PATCH /agency/me/requests/{_id}` `{ "status": "APPROVED" | "REJECTED" }` · ❌ 404 `AGENCY_REQUEST_NOT_FOUND`

### B4. My hosts
- `GET /agency/me/hosts?page=&searchTerm=` → `{ _id, host: {...}, status: "ACTIVE", joinedAt, thisMonthCoins }`
- Detail: `GET /agency/me/hosts/{hostUserId}` → `{ member, month, thisMonth: { total, byType: { GIFT, CALL_CHARGE, PARTY_SHARE, GAME_WIN } }, sinceJoined: {...} }`
- Remove: `DELETE /agency/me/hosts/{hostUserId}` (confirm dialog). **Ban / inactive button rakhben na** — agency ei permission pay na.

### B5. Earnings
`GET /agency/me/earnings?page=` → `{ month, hostCount, percent, totalHostCoins, agencyCoins, status: "CREDITED" | "HELD", creditedAt, hosts: [{ host: { _id, name, profile }, coins, from, to }] }`
Row expand → per-host breakdown.

Withdraw: agency app theke (`POST /withdrawals`) kore. Dashboard e chaile existing withdrawal form reuse korte paren (same API, AGENCY allowed).

### B6. Coin seller
`agency.sellerStatus` onujayi:
| sellerStatus | UI |
|---|---|
| NONE / REJECTED | "Become a Coin Seller" → `POST /agency/me/seller/apply` (409 `AGENCY_SELLER_APPLY_NOT_ALLOWED`) |
| PENDING | "Request under review" |
| SUSPENDED | "Coin seller access suspended" |
| APPROVED | Niche er tab gula |

APPROVED tabs:
1. **Profile note:** `PATCH /agency/me/seller/profile` `{ "sellerNote": "100 tk = 9,000 diamonds" }` (max 300; app er Top-up Helper e dekhay)
2. **Buy stock:** `GET /agency/me/seller/packages` → card list. Buy → payment method select (`GET /payment-method`, existing), admin er number e pay, form: `paymentReceivedPhoneNumber`, `transactionId` → `POST /agency/me/seller/orders` `{ package, paymentMethod, paymentReceivedPhoneNumber, transactionId }` · ❌ 409 `TRANSACTION_ID_USED`, 400 `SELLER_PACKAGE_INACTIVE`, 400 `PAYMENT_METHOD_INACTIVE`
3. **My orders:** `GET /agency/me/seller/orders?status=`
4. **Send diamonds:**
   - Step 1: user ID input → `GET /agency/me/seller/lookup?userId=` → naam/photo confirm card. ❌ 404 `USER_NOT_FOUND`, 400 `SELLER_RECEIVER_NOT_ALLOWED` (admin/banned/nije)
   - Step 2: diamonds (integer) + note → `POST /agency/me/seller/transfer` `{ userId, diamonds, idempotencyKey, note }`
   - `idempotencyKey`: form open howar shomoy ekটা `crypto.randomUUID()` banan; retry te **same key** pathan; success er por notun key. Same key → 200 `replayed: true` (double send hoy na).
   - ✅ 201 `{ data: { transaction: {...}, sellerDiamonds: 36000, replayed: false } }` → stock update.
   - ❌ 400 `INSUFFICIENT_SELLER_STOCK`, 409 `IDEMPOTENCY_KEY_REUSED`, 429 rate limit (30/min).
5. **Transfer history:** `GET /agency/me/seller/transfers`

### B7. Settings
`PATCH /agency/me/password` `{ "currentPassword": "...", "newPassword": "..." }` (6–72, different) · ❌ 400 `AGENCY_WRONG_PASSWORD`. First login e banner: "Please change the password we emailed you."

---

## C. Checklist
- [ ] Login: role AGENCY → agency layout; AGENCY_SUSPENDED handle
- [ ] Sub admin permission list e `AGENCIES`
- [ ] Pending Actions card → Agency Applications
- [ ] A1–A11 admin pages (permission `AGENCIES`; settle shudhu SUPER_ADMIN)
- [ ] Approve e `emailSent:false` warning + Reset Password
- [ ] Seller decision button gula sellerStatus onujayi
- [ ] B1–B7 agency pages; ban/inactive kono button nai
- [ ] Transfer form e idempotencyKey + lookup confirm
