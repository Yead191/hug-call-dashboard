# Host applications for the React dashboard: list, approve or reject, delete

A `USER` applies from the app to become a host. An admin reviews the application here.
All routes are under `/api/v1`. They need an admin token (`SUPER_ADMIN` or `SUB_ADMIN`).
Every response is `{ success, message, data }`; the list adds `pagination`. Errors are `{ success: false, message, errorType }`.

## 1. Statuses

| `hostStatus` | Role | Meaning | Buttons |
|---|---|---|---|
| `pending` | `USER` | Waiting for review | Approve, Reject, Delete |
| `approved` | `HOST` | Now a host | None (cannot be deleted) |
| `rejected` | `USER` | Turned down; may apply again | Delete |

Only accounts that sent an application are listed (`hostAppliedAt` is set). Admin and agency accounts never appear.

## 2. List: `GET /user/host-verify`

| Query | Value | Default |
|---|---|---|
| `status` | `pending`, `approved` or `rejected`; leave out for all | all |
| `searchTerm` | Part of name, email or phone (case is ignored) | none |
| `page` | 1 or more | 1 |
| `limit` | 1 to 100 | 20 |

`hostStatus` still works as the older name of `status`.

Example: `GET /user/host-verify?status=pending&searchTerm=sab&page=1&limit=20`

```json
{
  "success": true,
  "message": "Host verification requests retrieved successfully",
  "pagination": { "page": 1, "limit": 20, "total": 1, "totalPage": 1 },
  "data": [
    {
      "_id": "665f1c2e8b3a4d0012ab3456",
      "name": "Sabbir Ahmed",
      "email": "sabbir@example.com",
      "contact": "01712345678",
      "profile": "/image/sabbir.png",
      "gender": "MALE",
      "dateOfBirth": "2000-01-01T00:00:00.000Z",
      "city": "dhaka",
      "country": "bangladesh",
      "location": "dhaka, bangladesh",
      "role": "USER",
      "host": false,
      "hostStatus": "pending",
      "hostAppliedAt": "2026-12-09T10:15:00.000Z",
      "verified": true,
      "isBanned": false,
      "createdAt": "2026-11-20T08:00:00.000Z"
    }
  ]
}
```

- Newest application first.
- Suggested tabs: All, Pending, Approved, Rejected (one call each, with `status`).
- Suggested columns: photo, name, email or phone, age (from `dateOfBirth`), city and country, applied on (`hostAppliedAt`), status.
- The Pending count is also `hostVerification` in `GET /dashboard/overview/pending-actions`.
- A bad `status` or a `limit` above 100 gives 400.

## 3. Approve or reject: `PATCH /user/host-verify/:userId`

```json
{ "hostStatus": "approved" }
```
```json
{ "hostStatus": "rejected" }
```

| Result | Message | What changes |
|---|---|---|
| Approved | "User approved as host" | `role: HOST`, `host: true`, `hostStatus: approved` |
| Rejected | "Host verification rejected" | Stays `USER`, `hostStatus: rejected` |

The user gets a notification either way. `data` is the updated user. After approval, the user must log in again to get a `HOST` token.

| Error | When |
|---|---|
| 400 `HOST_APPLICATION_NOT_PENDING` | Already approved or rejected, never applied, or not a `USER` account. Reload the list. |
| 404 `USER_NOT_FOUND` | No user with this id |
| 400 | Invalid id, or `hostStatus` is not `approved` / `rejected` |

## 4. Delete: `DELETE /user/host-verify/:userId`

Removes a **pending** or **rejected** application from the list. The account is not deleted: it stays a `USER` and can apply again. The user gets no notification.

```json
{
  "success": true,
  "message": "Host application deleted",
  "data": { "_id": "665f1c2e8b3a4d0012ab3456", "deleted": true }
}
```

| Error | When |
|---|---|
| 400 `HOST_APPLICATION_APPROVED` | The user is already a host. Hide Delete for approved rows. |
| 404 `HOST_APPLICATION_NOT_FOUND` | No application for this user (already deleted, or never applied) |
| 409 `HOST_APPLICATION_CHANGED` | Another admin approved or rejected it at the same moment. Reload. |
| 400 | Invalid id |

Ask "Delete this application?" before calling it.

## 5. All three routes

- 401: missing or expired token. 403: not `SUPER_ADMIN` / `SUB_ADMIN`.
- After approve, reject or delete, reload the current tab and the pending-actions count.
