# Games: API reference and Admin Dashboard spec

This document covers the round-based betting games (first game: **Car Racing**, `gameType = CAR_RACING`):

1. how a game works on the server;
2. **every API** and what it does (player and admin);
3. the **admin dashboard**: screens, what each one calls, and the rules it must follow.

The Flutter side is in [FLUTTER.md](FLUTTER.md). Swagger: `{API}/docs`, tag **Games**.

---

## 1. How a game works

- **One global round for the whole app.** Players who open the game from a party room, from a live, or from anywhere else all play the same round and see the same countdown and result.
- **The server runs the loop all the time.** It does not wait for players. Each round goes through these phases:

  | Phase | Default length | What happens |
  |---|---|---|
  | `BETTING` | 10 s | Bets are accepted. The winner is already fixed but secret. Only `seedHash` is public. |
  | `RUNNING` | 6 s | Betting is closed. The **winner and the race plan** are sent to everyone, and the app plays the race. |
  | `RESULT` | 3 s | Winners are paid. The **server seed** is revealed. Each player gets their own result. |
  | `ENDED` | — | The next round starts at once (`roundNo + 1`). |

- **Coins.** Bets use the user's `coins` (the same wallet as gifts). The spec calls them "diamonds"; in this system they are coins.
- **Payout.** If the user's vehicle wins, they get `floor(bet × multiplier)` back. Other bets pay nothing.
- **Provably fair.** When a round starts, the server publishes `seedHash = sha256(serverSeed)`. After the result it publishes `serverSeed`, so anyone can recompute the winner. The API does this check for you (`verification`).
- **Settings changes apply from the next round.** A running round keeps the vehicles, payouts and timings it started with.
- **Turning a game off** stops new bets at once. The running round still finishes and pays out, and no new round starts.
- **New games start disabled.** On first start the server creates the Car Racing config with `enabled: false`. An admin must review it and turn it on.

### Default Car Racing settings

| Vehicle (`key`) | Chance | Multiplier | Return to player |
|---|---|---|---|
| Sports Car (`SPORTS_CAR`) | 40% | 2.4× | 96% |
| Motorbike (`MOTORBIKE`) | 30% | 3.2× | 96% |
| Jeep (`JEEP`) | 20% | 4.8× | 96% |
| Sedan (`SEDAN`) | 10% | 9.6× | 96% |

Bet limits: min 100, max 100,000 per bet, default 2,000, step 100, max 500,000 per user per round.

**Return to player (RTP)** of an option = `multiplier × chance`. At 96%, players get 96 coins back on average for every 100 they bet, and the house keeps 4. The server **refuses any setting where an option's RTP is above 100%**, because that would lose money on average.

---

## 2. API reference

Base URL: `{API}/api/v1/games`. Every request sends `Authorization: Bearer <accessToken>`.

Success body: `{ success: true, message, data, pagination? }`
Error body: `{ success: false, message, errorType, errorMessages }`. Branch on HTTP status + `errorType`.

### 2.1 Player APIs (roles: `USER`, `HOST`)

| Method & path | What it does |
|---|---|
| `GET /games` | Lists games with their public rules: options with `multiplier` and `probability` (%), bet limits, timings, `enabled`. |
| `GET /games/:gameType` | **Game screen state.** Returns the rules, the current round, `serverTime`, pool totals per option, my stakes in this round, my balance, the last 10 winners and the player count. Use it when the screen opens or comes back. Returns the same data as the `game:join` socket ack. |
| `POST /games/:gameType/bets` | Places a bet in the open round and debits coins at once. Bets on the same option in one round add up. Also available as the `game:bet` socket event. |
| `GET /games/:gameType/my-bets` | My bets, newest first: option, amount, status (`PENDING` / `WON` / `LOST`), payout, and the round's winner. Paged. |
| `GET /games/:gameType/rounds` | Finished rounds with revealed seeds (history). Paged. |
| `GET /games/:gameType/rounds/:roundId` | One round, my stakes in it, and the fairness check `verification: { hashMatches, winner }`. |

Bet body:

```json
{
  "roundId": "6750b1f2c3d4e5f601239001",
  "option": "SEDAN",
  "amount": 2000,
  "idempotencyKey": "bet-3f2c9a7e-1b",
  "source": { "type": "PARTY_ROOM", "id": "6750b1f2c3d4e5f601234567" }
}
```

`source` is optional. Its `type` is `PARTY_ROOM`, `LIVE` or `OTHER` and it is used for analytics only. `idempotencyKey` must be new for every tap. Sending the same key again returns the first result and does not charge twice.

Bet errors:

| HTTP | `errorType` | Meaning |
|---|---|---|
| 400 | `INSUFFICIENT_BALANCE` | Not enough coins |
| 400 | `BET_TOO_SMALL` / `BET_TOO_LARGE` | Outside the round's `minBet` / `maxBet` |
| 400 | `ROUND_LIMIT_REACHED` | The user's total in this round would pass `maxBetPerRound` |
| 400 | `INVALID_OPTION` | The option is not part of this round |
| 400 | `VALIDATION_ERROR` | Bad body, for example a decimal amount or an unknown field |
| 403 | `GAME_BLOCKED` | An admin blocked this player from games |
| 409 | `BETTING_CLOSED` | The countdown is over |
| 409 | `ROUND_NOT_CURRENT` | `roundId` is not the open round |
| 409 | `GAME_DISABLED` | The game is turned off |
| 409 | `IDEMPOTENCY_KEY_REUSED` | The same key was used for a different bet |

### 2.2 Admin APIs

`SUB_ADMIN` and `SUPER_ADMIN` can read everything and manage blocks. **Only `SUPER_ADMIN` can change game settings**, because those settings move money.

| Method & path | Role | What it does |
|---|---|---|
| `GET /games/admin/configs` | admins | Every game's full config, plus the `rtp` of each option. |
| `GET /games/admin/:gameType/config` | admins | One game's full config + `rtp`. |
| `PATCH /games/admin/:gameType/config` | SUPER_ADMIN | Changes the settings (partial). Applies from the next round. |
| `GET /games/admin/:gameType/stats?from&to` | admins | Money report: rounds, bets, unique players, total bet, total payout, house profit, actual RTP, wins per option, top 10 winners and losers. |
| `GET /games/admin/:gameType/rounds?page&limit&from&to` | admins | Rounds, newest first, with winner, totals and `houseProfit`. |
| `GET /games/admin/:gameType/rounds/:roundId?page&limit` | admins | One round: details, pool per option, fairness check, and its bets (paged, biggest first) with the player. |
| `GET /games/admin/:gameType/bets?userId&roundId&status&from&to&page&limit` | admins | Bets with filters, for example one user's history. |
| `GET /games/admin/blocks?page&limit` | admins | Players blocked from games. |
| `POST /games/admin/blocks` | admins | Blocks a player from all games. Body: `{ userId, reason? }`. Their running stakes still settle. |
| `DELETE /games/admin/blocks/:userId` | admins | Unblocks a player. |

#### `PATCH /games/admin/CAR_RACING/config`

Send only the fields you change. `options`, when sent, **replaces the whole list**.

```json
{
  "enabled": true,
  "minBet": 100,
  "maxBet": 100000,
  "defaultBet": 2000,
  "betStep": 100,
  "maxBetPerRound": 500000,
  "bettingSeconds": 10,
  "runningSeconds": 6,
  "resultSeconds": 3,
  "options": [
    { "key": "SPORTS_CAR", "name": "Sports Car", "color": "#E53935", "multiplier": 2.4, "weight": 40, "enabled": true, "sortOrder": 1 },
    { "key": "MOTORBIKE",  "name": "Motorbike",  "color": "#FDD835", "multiplier": 3.2, "weight": 30, "enabled": true, "sortOrder": 2 },
    { "key": "JEEP",       "name": "Jeep",       "color": "#1E88E5", "multiplier": 4.8, "weight": 20, "enabled": true, "sortOrder": 3 },
    { "key": "SEDAN",      "name": "Sedan",      "color": "#8E24AA", "multiplier": 9.6, "weight": 10, "enabled": true, "sortOrder": 4 }
  ]
}
```

Field rules:

| Field | Rule |
|---|---|
| `minBet`, `maxBet`, `defaultBet`, `betStep`, `maxBetPerRound` | whole numbers ≥ 1; `minBet ≤ defaultBet ≤ maxBet ≤ maxBetPerRound` |
| `bettingSeconds` | 5–60 |
| `runningSeconds` | 3–30 (the race animation length) |
| `resultSeconds` | 2–15 |
| `options` | 2–8 items, unique `key`, at least 2 enabled |
| `key` | `UPPER_SNAKE_CASE`, 2–32 characters. **Never rename the key of a live option**: history and the app refer to it. |
| `name` | 1–40 characters |
| `color` | `#RRGGBB` (optional) |
| `image` | URL or path (optional; the app has built-in art per key) |
| `multiplier` | 1.01–1000, at most 2 decimals |
| `weight` | whole number 1–1,000,000. Chance = weight ÷ sum of enabled weights. |
| RTP | `multiplier × chance` must be ≤ 100% for every enabled option |

Response: the full config with `rtp: [{ key, rtpPercent }]`, `version` (+1 on every change), `updatedBy` and `updatedAt`.

Errors: `400 VALIDATION_ERROR` (a field rule) and `400 GAME_RTP_TOO_HIGH`, which comes with `data.options: [{ key, rtpPercent }]` naming the options that are too high. A `SUB_ADMIN` gets `403`.

#### `GET /games/admin/CAR_RACING/stats?from=2026-12-01&to=2026-12-31`

```json
{
  "gameType": "CAR_RACING",
  "rounds": 4210,
  "betCount": 18233,
  "uniquePlayers": 912,
  "totalBet": 52340000,
  "totalPayout": 50110400,
  "houseProfit": 2229600,
  "actualRtpPercent": 95.74,
  "winsByOption": [{ "option": "SPORTS_CAR", "rounds": 1690 }, { "option": "MOTORBIKE", "rounds": 1255 }],
  "topWinners": [{ "user": { "_id": "...", "name": "Rahim", "image": "/image/a.png" }, "totalBet": 90000, "payout": 410000, "net": 320000 }],
  "topLosers":  [{ "user": { "_id": "...", "name": "Karim", "image": "/image/b.png" }, "totalBet": 300000, "payout": 20000, "net": -280000 }]
}
```

- Only **settled** rounds count, and `from`/`to` filter on the round's start time.
- Over a few rounds, `actualRtpPercent` can be far from 96%. It gets close only after many rounds.
- `net` = payout − bet, so a positive `net` is a player who won coins from the house.

#### Round object (players and admin)

```json
{
  "roundId": "6750b1f2c3d4e5f601239001",
  "gameType": "CAR_RACING",
  "roundNo": 1842,
  "phase": "RESULT",
  "startedAt": "2026-12-05T10:00:00.000Z",
  "betEndAt": "2026-12-05T10:00:10.000Z",
  "runEndAt": "2026-12-05T10:00:16.000Z",
  "resultEndAt": "2026-12-05T10:00:19.000Z",
  "options": [{ "key": "SEDAN", "name": "Sedan", "color": "#8E24AA", "multiplier": 9.6, "probability": 10 }],
  "minBet": 100, "maxBet": 100000, "maxBetPerRound": 500000,
  "seedHash": "9f1c…",
  "winner": "SEDAN",
  "plan": { "ranking": ["SEDAN", "JEEP", "SPORTS_CAR", "MOTORBIKE"], "checkpoints": [0.25, 0.5, 0.75, 1], "progress": { "SEDAN": [0.21, 0.55, 0.78, 1] } },
  "serverSeed": "4b7e…",
  "settled": true,
  "totals": { "totalBet": 52000, "totalPayout": 38400, "betCount": 31, "playerCount": 19, "winnerCount": 2 }
}
```

`winner` and `plan` are `null` while the round is `BETTING`. `serverSeed` is `null` until `RESULT`. `totals` is `null` until the round is settled. Admin round lists also carry `houseProfit` (`totalBet − totalPayout`).

#### Wallet history

`GET /wallet/transactions` (existing) now also returns game rows:

- `type: "GAME_BET"`: `direction: "SENT"`, `counterparty: null`, `game: { type, roundId, option }`
- `type: "GAME_WIN"`: `direction: "RECEIVED"`, `counterparty: null`, `game: { type, roundId, option: null }`

---

## 3. Admin dashboard

### 3.1 Screens

**A. Games list.** Calls `GET /games/admin/configs`.
- One card per game: name, **On/Off** badge, bet limits, timings, `version` and last update.
- Show each option's RTP as a coloured chip: ≤ 97% green, 97–100% amber.

**B. Game settings** (edit form). Calls `GET /games/admin/:gameType/config`, then saves with `PATCH`.
- **On/Off switch.** Before turning it off, show: *"New bets stop now. The current round will still finish and pay out."*
- **Bet limits:** min, max, default, step, max per round.
- **Timings:** betting, running, result (in seconds), within the ranges above.
- **Options table** (Car Racing vehicles): key (read-only for existing rows), name, colour, image, multiplier, weight, enabled, sort order.
  - Work out **chance %** live (`weight ÷ sum of enabled weights`) and **RTP %** live (`multiplier × chance`), and show **house edge = 100 − RTP**.
  - Turn the row red and disable Save if any RTP is above 100%. The server refuses it too (`GAME_RTP_TOO_HIGH`).
  - Allow at most 2 decimals in multiplier.
- Before saving, show a confirm dialog with a before/after diff. After saving, show: *"Saved. Applies from the next round."*
- Hide or disable Save for `SUB_ADMIN`; the server returns `403` for it.

**C. Dashboard / Reports.** Calls `GET /games/admin/:gameType/stats?from&to`.
- Date range picker: today, 7 days, 30 days, custom.
- KPI tiles: total bet, total payout, **house profit**, actual RTP %, rounds, bets, unique players.
- Chart: wins per option (`winsByOption`) next to each option's configured chance.
- Tables: top winners and top losers, each linking to the player view (F).

**D. Rounds.** Calls `GET /games/admin/:gameType/rounds?page&limit&from&to`.
- Columns: round no, start time, phase, winner, total bet, total payout, house profit, players.
- Clicking a row opens the round detail (E).

**E. Round detail.** Calls `GET /games/admin/:gameType/rounds/:roundId?page&limit`.
- Header: phase, times, winner, totals, house profit.
- Pool per option: amount and number of players.
- **Fairness:** `seedHash`, `serverSeed` and `verification.hashMatches` (show a green tick).
- Bets table: player, option, amount, multiplier, status, payout, source.

**F. Player game history.** Calls `GET /games/admin/:gameType/bets?userId=...`.
- Reach it from the user profile page and from the stats tables.
- Put a **Block from games** button here (G).

**G. Blocked players.** Calls `GET /games/admin/blocks`, `POST /games/admin/blocks` and `DELETE /games/admin/blocks/:userId`.
- List with player, reason, who blocked them and when. Unblock button.
- The block form asks for the user and a reason.

**H. Coin top-up** (existing). Calls `POST /wallet/admin/credit`. This is still the only way coins enter the system.

### 3.2 Rules for the dashboard

- Never assume a change applies at once. Settings apply from the **next** round.
- A `key` is permanent. To retire a vehicle, set `enabled: false`; do not delete or rename it.
- Treat game money figures as coins (integers). Do not format them as currency.
- For a live view of the current round, call `GET /games/admin/:gameType/rounds?limit=1` every few seconds. Admin sockets are not required.

---

## 4. Operations notes (backend)

- The engine runs inside every API instance, with no leader and no extra server. Every phase change is an atomic MongoDB update, so any number of instances keep exactly one timeline.
- Socket events go through Redis pub/sub (`game:events:v1`) to every instance. If Redis is down, the game still runs, and events reach the sockets of the instance that produced them.
- Settlement is idempotent: one `GAME_WIN` ledger row per (round, user) with a unique key. A reconcile pass every 15 s finishes any round whose payout was interrupted by a crash.
- New collections: `gameconfigs`, `gamerounds`, `gamebets`, `gameblocks`. New ledger types: `GAME_BET` and `GAME_WIN`.
- **Legal:** if coins can be bought with money, and especially if they can ever be cashed out, this is real-money gambling. Get a legal and app-store policy review before turning the game on in production.
