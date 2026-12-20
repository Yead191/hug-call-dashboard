# Hosts, Live Streams, Reports: Admin Dashboard Guide (React)

> **Status:** Backend ready, test pass kore (`tests/report/report.test.ts`, `tests/dashboard/hostsLivesAdmin.test.ts`).
> **Ke use korbe:** `SUPER_ADMIN`, ar `SUB_ADMIN` jar oi page er permission ache.
> **Base URL:** `{API}/api/v1/dashboard`
> **Header:** `Authorization: Bearer <accessToken>`

## 0. Permission (sidebar)

Tin ta notun page key. Sub admin create/edit form er checkbox list e (`GET /admins/permissions`) eguloo auto chole ashbe.

| Page | Key | Base path |
|---|---|---|
| Hosts Management | `HOSTS` | `/dashboard/hosts` |
| Live Stream Management | `LIVE_STREAMS` | `/dashboard/lives` |
| Reports Management | `REPORTS` | `/dashboard/reports` |

Permission na thakle `403` ("You don't have access to this page"). Login response er `permissions` array dekhe sidebar e page dekhabe/lukabe.

Sob list response er shape:
```json
{ "success": true, "message": "...", "data": [ ... ], "pagination": { "page": 1, "limit": 20, "total": 57, "totalPage": 3 } }
```
`page` (default 1), `limit` (default 20, max 100).

---

## 1. Hosts Management (`/dashboard/hosts`)

Ekhane shudhu approved host (`role: HOST`) thake. Host application review age er motoi **Host Verification** page e (`/user/host-verify`).

| API | Kaj |
|---|---|
| `GET /stats` | upore card |
| `GET /` | host table |
| `GET /:id` | host details page |
| `GET /:id/lives` | host er live history tab |
| `GET /:id/earnings` | earning tab (chart) |
| `GET /:id/moderation` | ban/unban history tab |
| `POST /:id/ban` | Ban button |
| `POST /:id/suspend` | Suspend button |
| `POST /:id/unban` | **Unban** button |
| `POST /:id/revoke-host` | "Remove host" button |

### 1.1 Stats
`GET /dashboard/hosts/stats`
```json
{ "totalHosts": 320, "activeHosts": 305, "liveNow": 14, "banned": 9, "suspended": 6, "inAgency": 120, "pendingApplications": 11, "newThisMonth": 23 }
```
`pendingApplications` = Host Verification page e joto application pending.

### 1.2 List
`GET /dashboard/hosts?searchTerm=&status=all&liveNow=&inAgency=&agencyId=&hostLevel=&gender=&sortBy=createdAt&sortOrder=desc&page=1&limit=20`

| Query | Value |
|---|---|
| `searchTerm` | name / email / phone er ongsho |
| `status` | `all` (default), `active`, `banned`, `suspended` (tab) |
| `liveNow` | `true` / `false` |
| `inAgency` | `true` (kono agency te ache) / `false` (nai) |
| `agencyId` | ekta agency r host |
| `hostLevel` | 0–10 |
| `sortBy` | `createdAt`, `name`, `hostLevel`, `coins`, `totalCoinsReceived`, `totalFollowers` |

Row:
```json
{
  "_id": "665f...", "name": "Live Queen", "email": "q@x.com", "contact": "017...", "profile": "/image.png",
  "hostLevel": 3, "hostLive": true, "callRate": 200, "coins": 15400, "totalCoinsReceived": 98000, "totalFollowers": 820,
  "isBanned": false, "banType": null, "bannedUntil": null,
  "agency": { "agencyId": "...", "name": "Bright Agency", "status": "APPROVED", "joinedAt": "..." },
  "totalLives": 48, "pendingReports": 1, "createdAt": "..."
}
```
`agency: null` mane kono agency te nai. `pendingReports > 0` hole red badge dekhao.

### 1.3 Details
`GET /dashboard/hosts/:id` → `{ host, agency, currentLive, stats }`
- `currentLive`: ekhon live e thakle `{ liveId, title, status, startedAt }`, na hole `null`. Link dao Live Stream page er details e.
- `stats.lives`: `total`, `totalSeconds`, `totalViews`, `giftCoins`
- `stats.calls`: `received`, `answered`, `totalSeconds`, `billedMinutes`
- `stats.earnings`: `totalCoins`, `byType` (`GIFT`, `CALL_CHARGE`, `PARTY_SHARE`, `GAME_WIN` → `{ coins, count }`)
- `stats.reports`: `total`, `PENDING`, `RESOLVED`, `DISMISSED`

Host na hole (normal user id dile o) `404 HOST_NOT_FOUND`.

### 1.4 Lives tab
`GET /dashboard/hosts/:id/lives?status=all` — row gula Live Stream list er row er moto (section 2.2).

### 1.5 Earnings tab
`GET /dashboard/hosts/:id/earnings?from=2026-12-01&to=2026-12-20` (default: last 30 din)
```json
{ "from": "...", "to": "...", "totalCoins": 12600,
  "byType": [ { "type": "GIFT", "coins": 9000, "count": 120 } ],
  "byDay": [ { "date": "2026-12-19", "coins": 800 } ] }
```
`byDay` diye line/bar chart. Je din e income nai sei din array te ashbe na, chart e 0 diye fill koro.

### 1.6 Ban / Suspend / Unban
```http
POST /dashboard/hosts/:id/ban      { "reason": "Fake account" }
POST /dashboard/hosts/:id/suspend  { "reason": "Rude on live", "durationDays": 3 }
POST /dashboard/hosts/:id/unban    { "reason": "Appeal accepted" }   // reason optional, body {} o chole
```
- `reason` 3–500 char. `durationDays` 1–365.
- Ban/suspend korle host live e thakle live sathe sathe bondho hoy (`endedLiveId` response e).
- Response: `{ userId, isBanned, banType, banReason, bannedAt, bannedUntil, bannedBy, endedLiveId }`
- Ban na thaka host ke unban korle `409 USER_NOT_BANNED`.
- Button logic: `isBanned` false → Ban + Suspend dekhao; true → **Unban** dekhao (`banType: TEMPORARY` hole "Suspended until {bannedUntil}").

History: `GET /dashboard/hosts/:id/moderation` → row e `action` (`BAN`, `SUSPEND`, `UNBAN`, `HOST_REVOKED`), `reason`, `durationDays`, `by` (admin), `createdAt`.

### 1.7 Remove host
`POST /dashboard/hosts/:id/revoke-host` `{ "reason": "Broke host rules" }`
Host er live ar party room bondho hoy, agency theke remove hoy, account abar `USER` hoye jay (`hostStatus: rejected`, chaile abar apply korte parbe). Confirm dialog dao. Er por host list theke she chole jabe.

---

## 2. Live Stream Management (`/dashboard/lives`)

| API | Kaj |
|---|---|
| `GET /stats` | card |
| `GET /` | live table |
| `GET /:id` | live details |
| `GET /:id/comments` | comments tab |
| `GET /:id/gifts` | gifts tab |
| `POST /:id/end` | "End live" button |

### 2.1 Stats
```json
{ "liveNow": 14, "viewersNow": 1320, "livesToday": 62, "totalLives": 8400, "giftCoinsToday": 245000, "pendingReports": 5 }
```

### 2.2 List
`GET /dashboard/lives?status=all&searchTerm=&hostId=&from=&to=&page=1&limit=20`
- `status`: `all`, `LIVE`, `ENDED`, `FAILED` (tab)
- `searchTerm`: title ba host er name/email

Row:
```json
{
  "liveId": "...", "title": "Music Night", "status": "LIVE",
  "host": { "_id": "...", "name": "Live Queen", "profile": "/image.png", "hostLevel": 3, "isBanned": false },
  "hostConnected": true, "callRatePerMinute": 200,
  "startedAt": "...", "endedAt": null, "endReason": null, "durationSeconds": 1820,
  "viewerCount": 143, "totalViews": 410, "uniqueViewers": 260, "peakViewers": 188,
  "giftCoins": 5600, "giftCount": 42, "pendingReports": 1
}
```
- `viewerCount` = ekhon dekhche (ended hole 0).
- `hostConnected: false` mane host er net gese; 60 sec e na firle live auto bondho.
- `endReason`: `CREATOR_ENDED`, `HOST_DISCONNECTED`, `ADMIN_ENDED`, `FAILED`.
- `status` `ENDING`/`FINALIZING` o ashte pare (kichu second er jonno) — "Ending..." dekhao.
- LIVE tab e 5–10 sec por por refetch korle viewer count fresh thakbe.

### 2.3 Details
`GET /dashboard/lives/:id` → row er sob + `roomId`, `failureReason`, `commentCount`, `totalReports`, `topGifters` (`[{ user, coins, gifts }]`, top 5).

### 2.4 Comments / Gifts
- `GET /dashboard/lives/:id/comments?moderationStatus=` → `{ commentId, user, message, moderationStatus (VISIBLE|HIDDEN), createdAt }`. Hidden comment ke grey kore dekhao.
- `GET /dashboard/lives/:id/gifts` → `{ transactionId, sender, giftName, giftEmoji, quantity, unitPrice, amount, createdAt }` (`amount` = host joto coin pelo).

### 2.5 End live
`POST /dashboard/lives/:id/end` `{ "reason": "Copyright music" }` (reason optional)
Viewer ra `live.ended` pay, host notification pay. Already ended hole `409 LIVE_NOT_ACTIVE`.

---

## 3. Reports Management (`/dashboard/reports`)

App theke je keu (USER/HOST/AGENCY) 4 jinish report korte pare: **USER** (profile), **LIVE**, **LIVE_COMMENT** (live e comment), **MESSAGE** (chat message). Admin resolve ba dismiss kore; je admin korlo tar info `resolvedBy` te save thake.

| API | Kaj |
|---|---|
| `GET /stats` | card + tab count |
| `GET /` | report table |
| `GET /:id` | report details |
| `PATCH /:id/resolve` | action niye resolve |
| `PATCH /:id/dismiss` | dismiss (kono violation nai) |

Notun report ashle admin notification feed e `type: "REPORT"`, `screen: "REPORT"`, `referenceId: <reportId>` ashe (socket `admin-notification:new`). Click korle `/reports/:referenceId` page e niye jao. Overview er Pending Actions e `reports` card ekhon live (`available: true`).

### 3.1 Stats
```json
{ "total": 57, "byStatus": { "PENDING": 9, "RESOLVED": 40, "DISMISSED": 8 },
  "pendingByTargetType": { "USER": 2, "LIVE": 3, "LIVE_COMMENT": 3, "MESSAGE": 1 },
  "pendingByReason": { "ABUSE": 5, "HARASSMENT": 0, "...": 0 },
  "createdToday": 6, "handledToday": 4 }
```

### 3.2 List
`GET /dashboard/reports?status=PENDING&targetType=&reason=&searchTerm=&reportedUserId=&reporterId=&liveId=&from=&to=&page=1`

- `status`: `all` (default), `PENDING`, `RESOLVED`, `DISMISSED`
- `reason`: `ABUSE`, `HARASSMENT`, `NUDITY`, `SPAM`, `SCAM`, `HATE_SPEECH`, `VIOLENCE`, `UNDERAGE`, `OTHER`
- `searchTerm`: reporter ba reported user er name/email
- `liveId`: oi live ar tar comment er sob report (Live details page theke link korte paro)

Row:
```json
{
  "reportId": "...", "targetType": "LIVE_COMMENT", "targetId": "...", "liveId": "...", "chatId": null,
  "reason": "ABUSE", "description": "He insulted everyone",
  "evidence": { "text": "you are all idiots", "liveTitle": "Music Night" },
  "status": "PENDING", "action": null, "durationDays": null, "adminNote": null,
  "reporter": { "_id": "...", "name": "Alice", "email": "...", "profile": "...", "role": "USER" },
  "reportedUser": { "_id": "...", "name": "Troll Guy", "role": "USER", "isBanned": false },
  "resolvedBy": null, "resolvedAt": null, "createdAt": "..."
}
```
`evidence` = report korar somoy content e ja chilo (pore delete holeo proof thake). `evidence.image` / `evidence.audio` thakle preview dekhao.

### 3.3 Details
`GET /dashboard/reports/:id` → row er sob +
- `target`: content ekhon kemon — `exists`, ar `live` / `comment` / `message` (`removedByAdmin` soho)
- `allowedActions`: resolve dropdown e ei gula dekhao (handled hole `[]`)
- `sameTargetPending`: eki jinish niye aro koyta pending report
- `reportedUserHistory`: `totalReports`, `PENDING`, `RESOLVED`, `DISMISSED`, `recentModeration` (last 5 ban/suspend/unban)

Target onujayi action:

| targetType | allowedActions |
|---|---|
| USER | WARNED, SUSPENDED, BANNED |
| LIVE | WARNED, LIVE_ENDED, SUSPENDED, BANNED |
| LIVE_COMMENT | WARNED, CONTENT_REMOVED, SUSPENDED, BANNED |
| MESSAGE | WARNED, CONTENT_REMOVED, SUSPENDED, BANNED |

### 3.4 Resolve
```http
PATCH /dashboard/reports/:id/resolve
{ "action": "SUSPENDED", "note": "Abusive comments", "durationDays": 3, "applyToSameTarget": true }
```
| action | Ki hoy |
|---|---|
| `WARNED` | reported user ke warning notification (`note` thakle oita text) |
| `CONTENT_REMOVED` | comment hide hoy; message er text "This message was removed" hoye jay, image/audio muche jay |
| `LIVE_ENDED` | live sathe sathe bondho (ADMIN_ENDED), host notification pay |
| `SUSPENDED` | `durationDays` (1–365) **lagbe**; user suspend + live thakle bondho |
| `BANNED` | permanent ban + live thakle bondho |

- `note`: 3–500 char, optional. Ban/suspend e eita ban reason hoy.
- `applyToSameTarget` (default `true`): eki jinish er onno pending report gula o eki result e close hoy. Response e `relatedClosed` count.
- Response: updated report details (`status: RESOLVED`, `action`, `resolvedBy`, `resolvedAt`) + `result` (ban hole ban info).
- **Unban:** Reports page e unban nai. Reported user host hole Hosts page e, na hole User Management e Unban button. Details e `reportedUser.isBanned` dekhe link dao.

Error:
- `400 REPORT_ACTION_NOT_ALLOWED`: target er sathe action mile na
- `400` validation: SUSPENDED e `durationDays` nai
- `409 REPORT_ALREADY_CLOSED`: onno admin age handle kore felse → list refetch koro
- `409 LIVE_NOT_ACTIVE`: live already sesh; report PENDING e thake, onno action choose koro

### 3.5 Dismiss
```http
PATCH /dashboard/reports/:id/dismiss
{ "note": "No proof", "applyToSameTarget": false }   // body optional
```

---

## 4. UI checklist
- Reports page default tab `PENDING`.
- Report row e reporter → reported user, reason chip, target type icon, evidence preview.
- Resolve modal: `allowedActions` theke dropdown; SUSPENDED select korle days input; note textarea; "Apply to N other reports" checkbox (`sameTargetPending`).
- Handled report e "Resolved by {resolvedBy.name} at {resolvedAt}" dekhao.
- Host details theke `GET /dashboard/reports?reportedUserId=<hostId>` diye host er report list dekhano jay.
