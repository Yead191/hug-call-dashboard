# Frontend API Endpoint Inventory

Backend handoff for the endpoint contracts currently declared in the dashboard frontend. Routes are grouped by feature and include the HTTP method, request inputs, and current frontend routing status.

## Important context

- The API base URL comes from `VITE_API_URL`; the frontend expects the API prefix to include `/api/v1`.
- `.env` currently sets `VITE_ENABLE_MOCK_API=true`. With this setting, only paths in `REAL_API_PATHS` in `src/api/baseApi.ts` are sent to the backend. Other RTK Query endpoints are handled by the local mock store.
- `Backend-routed` below means the frontend allowlist sends that path to the configured backend. It does **not** confirm that the live backend implements or accepts the endpoint.
- `Mock-routed (default)` means the endpoint is declared in the frontend but goes to the local mock store with the current environment setting.
- `Definition only` means an API endpoint/hook exists, but the corresponding screen currently uses local mock data instead of that API.
- Most APIs expect JSON. Gift/category and push-create requests use `multipart/form-data`.
- Standard response types usually use `{ success, message?, data }`. Paginated responses commonly add `pagination: { page, limit, total, totalPage }`; cursor-based lists use `pagination: { limit, hasMore, nextCursor }`. A few APIs have their own response shape, noted below.
- Protected requests send `Authorization: Bearer <accessToken>`. A `401` on protected routes triggers a refresh request. Game state/bet calls use the public game access token when available.

## Authentication and profile

| Method | Endpoint | Request | Frontend status / notes |
|---|---|---|---|
| POST | `/auth/admin-login` | JSON: `{ email, password }` | Backend-routed |
| POST | `/auth/refresh-token` | JSON: `{ token? }` | Backend-routed; also called automatically after an eligible `401` |
| GET | `/user/profile` | — | Backend-routed; authenticated profile |
| POST | `/auth/forgot-password` | JSON: `{ email }` | Mock-routed (default) |
| POST | `/auth/verify-otp` | JSON: `{ code }` | Mock-routed (default) |
| POST | `/auth/reset-password` | JSON: `{ token, password }` | Mock-routed (default) |

Login and refresh responses are expected to return `data.accessToken`, `data.refreshToken`, and `data.role`.

## Dashboard

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/dashboard/overview` | — | Backend-routed |
| GET | `/dashboard/overview/monthly` | Query: `year`, `metric` (`revenue`, `coins`, or `users`) | Backend-routed |
| GET | `/dashboard/overview/pending-actions` | — | Backend-routed |

## User management and moderation

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/dashboard/users` | Query: `status`, `cursor`, `limit`, `searchTerm`, `role`, `gender`, `sortBy`, `sortOrder` | Backend-routed; cursor pagination |
| GET | `/dashboard/users/status-counts` | Query: optional `searchTerm`, `role`, `gender` | Backend-routed |
| GET | `/dashboard/users/:userId` | Path: `userId` | Backend-routed |
| GET | `/dashboard/users/:userId/activity` | Query: `page`, `limit`, optional `category` | Backend-routed |
| GET | `/dashboard/users/:userId/moderation` | Query: `page`, `limit` (defaults to `1`, `20`) | Backend-routed |
| POST | `/dashboard/users/:userId/ban` | JSON: `{ reason }` | Backend-routed |
| POST | `/dashboard/users/:userId/suspend` | JSON: `{ reason, durationDays }` | Backend-routed |
| POST | `/dashboard/users/:userId/unban` | JSON: optional `{ reason }` (empty object when omitted) | Backend-routed |
| POST | `/wallet/admin/credit` | JSON: `{ userId, amount, currency?, note, idempotencyKey }`; currency is `DIAMOND` or `COIN` | Backend-routed |

User list status values are `all`, `active`, `banned`, `suspended`, and `unverified`; roles are `USER`, `HOST`, and `AGENCY`.

## Host verification

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/user/host-verify` | Query: optional `status`, `searchTerm`, and required `page`, `limit` | Backend-routed |
| PATCH | `/user/host-verify/:userId` | JSON: `{ hostStatus }`, where status is `approved` or `rejected` | Backend-routed |
| DELETE | `/user/host-verify/:userId` | Path: `userId` | Backend-routed |

The list status filter supports `pending`, `approved`, and `rejected`.

## Diamond packages and buy requests

| Method | Endpoint | Request | Frontend status / notes |
|---|---|---|---|
| GET | `/package` | Query: `page`, `limit`, `sort`, optional `isActive` | Backend-routed; used by the package management flow |
| GET | `/package/:packageId` | Path: `packageId` | Backend-routed; endpoint is declared, but currently not used by the package screen |
| POST | `/package` | JSON: `{ quantity, price, isActive, disCountPercentage? }` | Backend-routed |
| PATCH | `/package/:packageId` | JSON: partial package fields (`quantity`, `price`, `isActive`, `disCountPercentage`) | Backend-routed |
| DELETE | `/package/:packageId` | Path: `packageId` | Backend-routed |
| GET | `/diamond-packages` | — | Mock-routed (default); legacy endpoint declaration, not used by the current package screen |
| GET | `/payment/admin` | Query: `page`, `limit`, optional `paymentStatus`, `searchTerm`, `user`, `paymentMethod` | Backend-routed |
| PATCH | `/payment/admin/:paymentId/status` | JSON: `{ status, note? }`; status is `success` or `failed` | Backend-routed |

Buy-request list status values are `pending`, `success`, and `failed`. Payment review notes are trimmed and omitted when blank.

## Payment methods

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/payment-method` | Query: optional `isActive` (`all` or boolean); the management list requests `all` by default | Backend-routed |
| POST | `/payment-method` | JSON: `{ name, label, phoneNumber, isActive }` | Backend-routed |
| PATCH | `/payment-method/:methodId` | JSON: partial `{ name, label, phoneNumber, isActive }` | Backend-routed |
| DELETE | `/payment-method/:methodId` | Path: `methodId` | Backend-routed |

## Withdrawals and wallet settings

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/withdrawals/admin` | Query: required `page`, `limit`; optional `status`, `user` | Backend-routed |
| PATCH | `/withdrawals/admin/:withdrawalId/status` | JSON: `{ status, payoutTransactionId?, note? }`; approved requests may include a payout ID, rejected requests may include a note | Backend-routed |
| GET | `/withdrawals/settings` | — | Backend-routed |
| PATCH | `/withdrawals/settings` | JSON: `{ minCoins?, methods? }`; at least the relevant setting is supplied by the UI | Backend-routed |
| GET | `/wallet/settings` | — | Backend-routed |
| PATCH | `/wallet/settings` | JSON: `{ commissionPercent }` | Backend-routed |

Withdrawal statuses are `pending`, `approved`, and `rejected`. The settings response includes `minCoins` and `methods`; wallet settings include `commissionPercent`.

## Gifts and gift categories

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/gifts/settings` | — | Backend-routed |
| PATCH | `/gifts/settings` | JSON: `{ defaultAdminCommissionPercent }` | Backend-routed |
| GET | `/gift-categories/admin` | Query: optional `isActive` | Backend-routed |
| POST | `/gift-categories` | Multipart: optional `name`, `sortOrder`, `isActive`, `image` | Backend-routed |
| PATCH | `/gift-categories/:categoryId` | Multipart: optional `name`, `sortOrder`, `isActive`, `image` | Backend-routed |
| DELETE | `/gift-categories/:categoryId` | Path: `categoryId` | Backend-routed |
| GET | `/gifts/admin` | Query: optional `category`, `isActive`, `page`, `limit` | Backend-routed |
| POST | `/gifts` | Multipart: optional `category`, `name`, `price`, `adminCommissionPercent`, `sortOrder`, `isActive`, `giftEmoji`, `giftSvga` | Backend-routed |
| PATCH | `/gifts/:giftId` | Multipart: same optional gift fields as create | Backend-routed |
| DELETE | `/gifts/:giftId` | Path: `giftId` | Backend-routed |
| GET | `/gifts` | — | Backend-routed; gift catalogue |

For multipart gift requests, a null `adminCommissionPercent` is sent as the literal string `"null"`.

## Push notifications

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| POST | `/push-notifications` | Multipart: `title`, `description`, repeated `targetRoles` (`USER`, `HOST`, `AGENCY`), optional file `pushImage` | Backend-routed |
| GET | `/push-notifications` | Query: `page`, `limit`, optional `status` | Backend-routed |
| GET | `/push-notifications/:campaignId` | Path: `campaignId` | Backend-routed |

## Party rooms

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/dashboard/party-rooms/stats` | — | Backend-routed |
| GET | `/dashboard/party-rooms` | Query: optional `status`, `searchTerm`, `hostId`, `page`, `limit` | Backend-routed |
| GET | `/dashboard/party-rooms/:partyRoomId` | Path: `partyRoomId` | Backend-routed |
| GET | `/dashboard/party-rooms/:partyRoomId/seats` | Query: `page`, `limit` | Backend-routed |
| GET | `/dashboard/party-rooms/:partyRoomId/viewers` | Query: `page`, `limit` | Backend-routed |
| POST | `/dashboard/party-rooms/:partyRoomId/end` | Path: `partyRoomId`; no body | Backend-routed |

## Games

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/games/admin/configs` | — | Backend-routed |
| GET | `/games/admin/:gameType/config` | Path: `gameType` | Backend-routed |
| PATCH | `/games/admin/:gameType/config` | JSON: partial game configuration | Backend-routed |
| GET | `/games/admin/:gameType/stats` | Query: `from`, `to` | Backend-routed |
| GET | `/games/admin/:gameType/rounds` | Query: optional `page`, `limit`, `from`, `to`, `userId`, `status` | Backend-routed |
| GET | `/games/admin/:gameType/rounds/:roundId` | Query: optional `page`, `limit`, `from`, `to`, `userId`, `status` | Backend-routed |
| GET | `/games/admin/:gameType/bets` | Query: `userId` and optional `page`, `limit`, `from`, `to`, `status` | Backend-routed |
| GET | `/games/admin/blocks` | Query: optional `page`, `limit`, `from`, `to`, `userId`, `status` | Backend-routed |
| POST | `/games/admin/blocks` | JSON: `{ userId, reason? }` | Backend-routed |
| DELETE | `/games/admin/blocks/:userId` | Path: `userId` | Backend-routed |
| GET | `/games/:gameType` | Path: `gameType` | Backend-routed; player-facing state request |
| POST | `/games/:gameType/bets` | JSON: `{ roundId, option?, amount, idempotencyKey, source? }`; source is `{ type, id }` | Backend-routed; player-facing bet request |

## Support

| Method | Endpoint | Request | Frontend status |
|---|---|---|---|
| GET | `/dashboard/support/stats` | — | Backend-routed; response is read from `data` |
| GET | `/user` | Query: `role=SUB_ADMIN`, `limit=20`, optional `cursor` | Backend-routed; used to populate assignable support admins |
| GET | `/support` | Query: required `page`, `limit`; optional `status`, `assignedTo`, `issueType`, `search` | Backend-routed |
| GET | `/support/:ticketId` | Path: `ticketId` | Backend-routed; response is read from `data` |
| PATCH | `/support/:ticketId/assign` | JSON: `{ adminId }` | Backend-routed |
| PATCH | `/support/:ticketId/status` | JSON: `{ status, resolutionMessage? }` | Backend-routed |
| GET | `/support/:ticketId/notes` | Query: `page`, `limit` | Backend-routed |
| POST | `/support/:ticketId/notes` | JSON: `{ text }` | Backend-routed |

Support statuses are `PENDING`, `IN_PROGRESS`, and `RESOLVED`. The status update accepts `IN_PROGRESS` or `RESOLVED`.

## Other declared endpoints currently mock-routed

The following endpoints are present in API modules, but their paths are not in the real API allowlist. With the current `.env` setting, RTK Query calls to these routes are served by the mock store. Some corresponding pages use direct mock helpers rather than these API hooks.

| Method | Endpoint | Request | Current usage |
|---|---|---|---|
| GET | `/agencies` | Pagination/search filters: `page`, `limit`, `search`, `sort`, `order`, `status`, `role`, `from`, `to`, `agencyId` | Definition only; Agencies page currently uses direct mock data |
| GET | `/live-streams` | Same generic pagination/search filters | Definition only; Live Streams page currently uses direct mock data |
| POST | `/live-streams/:streamId/terminate` | JSON: `{ reason }` | Definition only |
| GET | `/reports` | Same generic pagination/search filters | Definition only; Reports page currently uses direct mock data |
| POST | `/reports/:reportId/resolve` | JSON: `{ actionTaken }` | Definition only |
| GET | `/audit-logs` | Same generic pagination/search filters | Audit Logs hook is present; mock-routed |
| GET | `/settings` | — | Platform Settings hook is present; mock-routed |
| PUT | `/settings` | JSON: partial `{ platformName, maintenanceMode, minimumWithdrawalMinor, platformCommissionRate, registrationEnabled, streamAutoModeration, contactEmail }` | Platform Settings hook is present; mock-routed |
| GET | `/notifications` | — | Notification hook is present; mock-routed |
| POST | `/notifications/read-all` | No body | Notification hook is present; mock-routed |

## Areas with no complete backend API integration in the frontend

These are not additional endpoint contracts; they are current integration gaps to keep separate from the endpoint inventory:

- Administrator management and page-permission assignment.
- Agency CRUD and agency application review (a `GET /agencies` hook exists, but the page is currently mock-backed).
- Host directory management (separate from the integrated host verification queue).
- The legacy `/verification` queue.
- Live Streams and Reports screens (endpoint hooks exist, but the screens currently use local mock data).
- Profile editing and changing a password from Profile Settings. `GET /user/profile` is integrated, but there are no profile-update or authenticated change-password mutations in the current API modules.

## Frontend source of truth

- Endpoint declarations: `src/api/*.ts`
- Backend/mock routing and refresh behavior: `src/api/baseApi.ts`
- Generic response and pagination types: `src/api/api.types.ts`
- Current mock toggle: `.env` (`VITE_ENABLE_MOCK_API=true`)
