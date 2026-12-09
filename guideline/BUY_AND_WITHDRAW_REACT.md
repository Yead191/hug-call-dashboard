# Diamond buy requests and coin withdrawals for the React dashboard

Money moves by hand through bKash, Nagad and similar apps. The server keeps the records and changes balances only when an admin decides.

- **Buy:** the user sends taka to the admin's number. The admin checks it and approves. The user gets diamonds.
- **Withdraw:** the user asks to cash out coins. The admin sends taka to the user's number and approves. The coins were taken when the user asked.

All routes are under `/api/v1` and need an admin token (`SUPER_ADMIN` or `SUB_ADMIN`) unless noted.
Every response is `{ success, message, data }`; lists add `pagination` (`page`, `limit`, `total`, `totalPage`). Errors are `{ success: false, message, errorType }`.

Rates: **100 taka = 10,000 diamonds** (set per package) and **100 coins = 1 taka** (fixed; nothing is cut on withdrawal).

---

## Part A: Buying diamonds

### A1. Flow

1. Admin adds the receiving numbers (**Payment methods**) and the **Packages**.
2. The app shows the active packages and numbers. The user picks a package and sends its `amount` in taka to one number from their own bKash or Nagad.
3. The user enters the phone they paid from and the transaction ID (TrxID) from the bKash/Nagad SMS. The request is `pending`; no diamonds yet.
4. Admin opens **Buy requests** and finds that TrxID, amount and phone in their bKash/Nagad statement.
5. Found: approve, and the user gets the package's diamonds at once. Not found: reject, and nothing is given.

A TrxID can be sent only once (409 "Transaction ID already exists"), so one payment cannot be claimed twice.

### A2. Payment methods (the admin's receiving numbers)

| Action | Route | Body |
|---|---|---|
| List | `GET /payment-method` | Active only; `?isActive=all` adds inactive ones |
| Add | `POST /payment-method` | `{ "name": "bkash", "label": "bKash Personal", "phoneNumber": "01712345678", "isActive": true }` |
| Edit | `PATCH /payment-method/:id` | Any of the fields above |
| Delete | `DELETE /payment-method/:id` | 409 if a payment used it: set `isActive: false` instead |

- `name` is unique and saved in lowercase. `phoneNumber`: 10 to 15 digits, a leading `+` allowed.
- Users see only active methods. Deactivate a number to stop new payments to it.

### A3. Packages

| Action | Route | Body |
|---|---|---|
| List | `GET /package` | |
| One | `GET /package/:id` | |
| Add | `POST /package` | `{ "price": 100, "quantity": 10000, "disCountPercentage": 0, "isActive": true }` |
| Edit | `PATCH /package/:id` | Any of the fields above |
| Delete | `DELETE /package/:id` | |

- `price`: taka. `quantity`: diamonds, a whole number of at least 1. Keep 100 taka = 10,000 diamonds.
- `disCountPercentage` lowers what the user pays (`amount`).
- Only active packages can be bought. Editing a package does not change requests already sent: each request keeps its own price, amount and quantity.

### A4. Buy requests list: `GET /payment/admin`

| Query | Value | Default |
|---|---|---|
| `paymentStatus` (or `status`) | `pending`, `success` or `failed` | all |
| `searchTerm` | Part of the TrxID, the phone paid from, or the buyer's name, email or phone (case is ignored) | none |
| `user` | A buyer's id | none |
| `paymentMethod` | A payment method's id | none |
| `page` | 1 or more | 1 |
| `limit` | 1 to 100 | 10 |

Always newest first. Other query fields are ignored. A bad status, id or `limit` gives 400.

Example: `GET /payment/admin?paymentStatus=pending&searchTerm=BKX9&page=1&limit=10`

```json
{
  "_id": "6650a1…",
  "user": { "_id": "…", "name": "Nadia", "email": "nadia@example.com", "contact": "01898765432", "role": "USER" },
  "package": { "_id": "…", "price": 100, "disCountPercentage": 0, "quantity": 10000, "isActive": true },
  "paymentMethod": { "_id": "…", "name": "bkash", "label": "bKash Personal", "phoneNumber": "01712345678", "isActive": true },
  "packagePrice": 100,
  "disCountPercentage": 0,
  "amount": 100,
  "quantity": 10000,
  "paymentReceivedPhoneNumber": "01898765432",
  "transactionId": "BKX9A1B2C3",
  "paymentStatus": "pending",
  "paymentDate": "2026-12-09T09:30:00.000Z",
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewNote": null
}
```

| Column | Field |
|---|---|
| Buyer | `user.name`, `user.email` |
| Paid to (admin's number) | `paymentMethod.label`, `paymentMethod.phoneNumber` |
| Paid from (buyer's phone) | `paymentReceivedPhoneNumber` |
| TrxID | `transactionId` |
| Taka to check | `amount` |
| Diamonds to give | `quantity` |
| Date | `paymentDate` |
| Status | `paymentStatus` |
| Reviewed by | `reviewedBy.name`, `reviewedAt`, `reviewNote` |

Add a search box that sends `searchTerm`: the admin pastes the TrxID from the bKash SMS.

### A5. Approve or reject: `PATCH /payment/admin/:id/status`

```json
{ "status": "success", "note": "Found in bKash statement" }
```
```json
{ "status": "failed", "note": "No payment with this TrxID" }
```

| Result | Message | What happens |
|---|---|---|
| `success` | "Payment approved and diamonds credited" | The buyer's diamonds go up by `quantity` |
| `failed` | "Payment rejected" | Nothing is credited |

- `note`: optional, at most 500 characters. Saved as `reviewNote` with `reviewedBy` and `reviewedAt`.
- Only a `pending` request can be reviewed. Otherwise you get 409 `PAYMENT_ALREADY_REVIEWED`, so a double click or two admins cannot credit twice. Hide the buttons once it is not `pending`.
- 404: no such payment. 400: bad id, bad status or an unknown field.
- A decision is final.

---

## Part B: Withdrawing coins

### B1. Flow

1. A `USER` or `HOST` earns coins from gifts, party shares and game wins. Agency and admin accounts cannot withdraw.
2. In the app they enter the coins, choose a method from the admin's list, and enter their own account number.
3. The coins are **taken from their balance at once**, and the request is `pending`. One pending request per user.
4. Admin opens **Withdrawals** and sends `amount` taka (coins ÷ 100) to that number.
5. Admin approves with the payout TrxID. If the number is wrong or the request looks bad, the admin rejects it, and **the coins go back**.

### B2. Withdrawal settings: `GET /withdrawals/settings`, `PATCH /withdrawals/settings`

```json
{
  "minCoins": 1000,
  "methods": ["bkash", "nagad", "rocket", "upay"],
  "updatedBy": "…",
  "updatedAt": "…"
}
```

| Field | Meaning | Rules |
|---|---|---|
| `minCoins` | Smallest withdrawal (1000 coins = 10 taka) | Whole number, at least 1 |
| `methods` | Where users can ask to be paid | 1 to 20 names, no duplicates; each 2–30 lowercase letters, digits, `_` or `-` (saved in lowercase) |

- Send one or both fields: `{ "minCoins": 5000 }`, `{ "methods": ["bkash", "nagad", "cellfin"] }`. An empty body or an unknown field gives 400.
- Any signed-in role may read the settings; only admins may change them. The app shows `methods` as the choices.
- Removing a method stops new requests with it. Requests already sent keep their method.
- Suggested UI: a number input for the minimum and a tag list for methods (add, remove, save).

### B3. Withdrawals list: `GET /withdrawals/admin`

| Query | Value | Default |
|---|---|---|
| `status` | `pending`, `approved` or `rejected` | all |
| `user` | One user's id | none |
| `page` | 1 or more | 1 |
| `limit` | 1 to 100 | 20 |

Newest first.

```json
{
  "_id": "6651b2…",
  "user": { "_id": "…", "name": "Nadia", "email": "nadia@example.com", "role": "HOST", "profile": "/image/n.png", "contact": "01712345678" },
  "reviewedBy": null,
  "coins": 10000,
  "amount": 100,
  "method": "bkash",
  "accountNumber": "01712345678",
  "status": "pending",
  "reviewedAt": null,
  "reviewNote": null,
  "payoutTransactionId": null,
  "createdAt": "2026-12-09T10:00:00.000Z"
}
```

| Column | Field |
|---|---|
| User | `user.name`, `user.role` |
| Coins | `coins` |
| **Taka to send** | `amount` |
| Send to | `method` + `accountNumber` |
| Date | `createdAt` |
| Status | `status` |
| Reviewed by | `reviewedBy.name`, `reviewedAt`, `payoutTransactionId` |

### B4. Approve or reject: `PATCH /withdrawals/admin/:id/status`

Approve after you have sent the money:
```json
{ "status": "approved", "payoutTransactionId": "BKX123ABC", "note": "Sent" }
```
Reject (the coins are returned):
```json
{ "status": "rejected", "note": "Wrong account number" }
```

| Result | Message | What happens |
|---|---|---|
| `approved` | "Withdrawal approved" | Nothing more moves; the coins were already taken |
| `rejected` | "Withdrawal rejected and coins returned" | The coins come back to the user |

- `payoutTransactionId`: optional, at most 100 characters. Fill it so the user can match the payment.
- `note`: optional, at most 500 characters. On rejection the user sees it as the reason.
- Only a `pending` request can be reviewed. Otherwise you get 409 `WITHDRAWAL_ALREADY_REVIEWED`.
- 404: no such request. 400: bad id, bad status or an unknown field.

---

## Part C: Overview badges

- `GET /dashboard/overview/pending-actions`: `diamondBuyRequests` (pending buys) and `withdrawalRequests` (pending withdrawals).
- `GET /dashboard/overview`: `totalDiamondsPurchased` (diamonds from approved buys) and `totalWithdrawnAmount` (taka sent in approved withdrawals).

Refresh them after every approve or reject.

## Part D: Pages to build

1. **Payment methods:** table with add, edit, active toggle and delete.
2. **Packages:** table with add, edit, active toggle and delete.
3. **Buy requests:** Pending / Approved / Failed tabs, a search box for the TrxID, the columns from A4, and Approve / Reject with an optional note.
4. **Withdrawals:** Pending / Approved / Rejected tabs, the columns from B3, Approve (asks for the payout TrxID) and Reject (asks for a reason).
5. **Settings:** the withdrawal minimum and methods (B2), next to the commission settings in `WALLET_REACT.md`.
