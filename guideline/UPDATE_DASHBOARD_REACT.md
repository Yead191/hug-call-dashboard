# App Update (21 Dec 2026): Admin Dashboard Guide (React)

> **Status:** Backend ready. Test pass kore.
> **Ke use korbe:** SUPER_ADMIN, ar page permission wala SUB_ADMIN.
> **Swagger / Postman:** Ei update er jonno update kora hoy nai. Ei file tai source.
> **Notun page / notun permission nai.** Shudhu existing page e kichu field add ba mane bodlano.

- Base URL: `{{BASE_URL}}/api/v1`
- Header: `Authorization: Bearer <accessToken>`
- File URL: server path dey (`/face-verification/ab12....mp4`). Dekhanor shomoy `{{BASE_URL}}` + path.

## Shuchi

| # | Page | Ki bodlalo |
|---|---|---|
| 1 | Host Verification | **Face verification video** dekhte hobe |
| 2 | User Management | Game e win ekhon **diamond**. Label thik korte hobe. Login type e `google` / `apple` |
| 3 | Hosts Management | Game win ar host income e gona hoy na. `callRate` level onujayi |
| 4 | Live Stream Management | `callRatePerMinute` thik value. Notun `paused` / `pauseReason` |
| 5 | Overview / Revenue | Game win e ar admin commission nai |
| 6 | Withdrawals | Admin side e kono change nai |

---

## 1. Host Verification: face video

Page: Host Verification (`HOST_VERIFICATION` permission). API same: `GET /user/host-verify`.

App e user host hote apply korle ekhon **~15 second er face video** dite hoy (required). List er protiti item e notun field:

```json
{
  "_id": "665f1c2e8b3a4d0012ab3456",
  "name": "Sabbir Ahmed",
  "email": "sabbir@example.com",
  "profile": "/image/sabbir.png",
  "dateOfBirth": "2000-01-01T00:00:00.000Z",
  "city": "dhaka",
  "country": "bangladesh",
  "location": "dhaka, bangladesh",
  "hostStatus": "pending",
  "hostAppliedAt": "2026-12-21T10:15:00.000Z",
  "faceVerificationVideo": "/face-verification/9f2c4b7e1a0d4c6b8e3f5a7d9c1b2e4f.mp4"
}
```

### UI

- Row e ekta **"Watch video"** button / play icon.
- Click korle modal e video player:

```tsx
{app.faceVerificationVideo ? (
  <video
    src={`${BASE_URL}${app.faceVerificationVideo}`}
    controls
    playsInline
    preload="metadata"
    style={{ maxHeight: 480, width: "100%" }}
  />
) : (
  <span className="text-muted">No video (applied before this update)</span>
)}
```

- Video er pashe profile chobi (`profile`) rakhun, jate admin mukh mile dekhte pare.
- **Purono application** (update er age) e `faceVerificationVideo` thakbe na. "No video" dekhan.
- Format `.mp4`, `.mov`, `.webm`, `.3gp`, `.mkv` hote pare. Browser e `.mov` / `.mkv` sob shomoy play na hote pare, tai modal e ekta **"Download"** link o din (`<a href={url} download>`).
- Approve / Reject (`PATCH /user/host-verify/:id`) ar Delete age er motoi.

---

## 2. User Management

### 2.1 Game stats ekhon diamond

`GET /dashboard/users/:id` → `stats.games`:

```json
{ "games": { "bets": 20, "coinsBet": 4000, "coinsWon": 3500 } }
```

Field er naam bodlay nai, kintu **duitai diamond**. User diamond diye bet kore, ar win o ekhon diamond e pay.

| Field | Label |
|---|---|
| `bets` | Bets |
| `coinsBet` | **Diamonds bet** |
| `coinsWon` | **Diamonds won** |

### 2.2 Activity: `GAME_WIN`

`GET /dashboard/users/:id/activity` e `GAME_WIN` row er `data.currency` ekhon `"DIAMOND"` (purono row gula `"COIN"`). Text banaben currency dekhe:

```ts
case "GAME_WIN": {
  const unit = d.currency === "DIAMOND" ? "diamonds" : "coins";
  return `Won ${d.coins} ${unit} in a game`;
}
```

(`data.coins` field er naam same thakche. Ashole eta amount.)

### 2.3 Login type

User er `loginType` ekhon `"email"`, `"google"` ba `"apple"`. User list / details e ekta badge dekhan:

| Value | Badge |
|---|---|
| `email` | Email |
| `google` | Google |
| `apple` | Apple |

Activity te `SIGNED_UP` er `data.loginType` o ei value.

---

## 3. Hosts Management

- **Host earnings** (`GET /dashboard/hosts/:id/earnings`) ar host stats e ekhon **shudhu coin** gona hoy. Game e host diamond jitle oita income na, tai chart e ashbe na.
- Host list / details er **`callRate`** ekhon server nije set kore: **1,000 + 100 × level** (max 2,000, LV0 = 1,000). Admin edit korte pare na. Shudhu dekhan: "1,300 💎/min".

| Level | Call rate (diamond/min) |
|---|---|
| LV0 | 1,000 |
| LV3 | 1,300 |
| LV10 | 2,000 |

---

## 4. Live Stream Management

`GET /dashboard/lives`, `GET /dashboard/lives/:id` ar `GET /dashboard/hosts/:id/lives` er protiti live e:

```json
{
  "liveId": "...",
  "status": "LIVE",
  "hostConnected": true,
  "callRatePerMinute": 1300,
  "paused": true,
  "pauseReason": "CALL"
}
```

- `callRatePerMinute`: age live start er shomoy er value dekhato (0 o hote parto). Ekhon host er **level rate** (app er sathe same).
- **Notun** `paused`: host call e gele live bondho hoy na, **hold** e jay. Call shesh hole nije abar chalu hoy.

| `paused` | `pauseReason` | Badge |
|---|---|---|
| `false` | `null` | 🔴 Live |
| `true` | `CALL` | 🟡 On hold (host on a call) |
| `true` | `HOST` | 🟡 Paused by host |

- Hold er shomoy live `status` `LIVE`-i thake. Admin chaile age er motoi **End** korte pare.
- Live `LIVE` na hole `paused` shob shomoy `false`.

---

## 5. Overview / Revenue

- Game win e age admin commission katto (coin e). Ekhon win **diamond e, commission chara**. Tai notun game win theke **admin commission 0**.
- Overview er commission total e purono `GAME_WIN` row gula thakbe, notun gula 0 add korbe. UI te kichu change lagbe na. Shudhu jodi "Game commission" alada dekhan, tahole jante hobe eta ar barbe na.

---

## 6. Withdrawals

Admin side e **kono change nai** (`GET /withdrawals/admin`, `PATCH /withdrawals/admin/:id/status` age er motoi).
App e user jodi password set kore thake, withdraw request er shomoy password dite hoy. Ota app ar server er bishoy, dashboard e kichu dekhabe na.
