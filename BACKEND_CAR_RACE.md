# BACKEND_CAR_RACE.md

Technical handover for making the live Car Racing game backend-controlled.

This document is based on a source-code audit of the current Dashboard project. It separates **existing frontend behavior** from **proposed backend behavior**. No backend API is implemented by this document. No game source was changed while writing it.

---

## 1. Project Overview

The Dashboard already contains a live Car Racing screen at:

```text
/games/car-racing
```

That screen currently renders **HUG RACING**, a frontend-only demo. It does **not** call the existing game backend.

The rest of the public game host still uses the live backend for Lucky Wheel and Lucky 28:

| Public URL | Current host | Backend? |
|---|---|---|
| `/games/car-racing` | `LocalCarRacingHost` → `HugRacingGame` | No |
| `/games/lucky-wheel` | `LivePublicGamesPage` | Yes |
| `/games/lucky-28` | `LivePublicGamesPage` | Yes |

Existing backend contracts already used by this Dashboard:

- REST base URL: `APP_CONFIG.apiUrl` (`VITE_API_URL`, default `http://193.168.195.108:9000/api/v1`)
- Player snapshot: `GET /games/:gameType`
- Place bet: `POST /games/:gameType/bets`
- Admin config: `GET/PATCH /games/admin/:gameType/config`
- Socket.IO origin: `new URL(APP_CONFIG.apiUrl).origin`
- Socket events already consumed by `LivePublicGamesPage`:
  - client → `game:join`, `game:leave`, `game:heartbeat`
  - server → `game.round.started`, `game.pool`, `game.round.running`, `game.round.result`, `game.bet.settled`

The backend developer should extend the existing `CAR_RACING` game contract so HUG RACING can keep its current UI while the server owns configuration, rounds, bets, winners, balances, and history.

---

## 2. Existing Car Racing Game Architecture

### 2.1 Live path (what players actually see)

```text
src/routes/routeConfig.tsx
  path: /games/:gameSlug
  element: PublicCarRacingPage

src/features/games/pages/PublicCarRacing/index.tsx
  if gameSlug === "car-racing" → LocalCarRacingHost
  else → LivePublicGamesPage

src/features/games/pages/PublicCarRacing/LocalCarRacingHost.tsx
  renders HugRacingGame only

src/features/games/hug-racing/HugRacingGame.tsx
  injects HUG_RACING_MARKUP into .hug-racing-container
  calls mountHugRacing(root)

src/features/games/hug-racing/markup.ts
  HTML shell: header, betting stage, racing stage, result overlay, footer, options modal

src/features/games/hug-racing/engine.ts
  mountHugRacing()
  local state machine, betting, rotation, winner pick, Three.js race, result, history

src/features/games/hug-racing/hug-racing.css
  340px compact shell

src/features/games/hug-racing/rotation.ts
  HUG_RACING_VEHICLE_IDS + activeFourVehicleIds()
  used by unit tests, not by the live engine
```

`HugRacingGame` mounts once, then `engine.ts` owns the entire loop. React does not hold betting, race, or result state.

### 2.2 Backend-shaped files still used by the Dashboard

The previous Car Racing React UI and the handoff package are no longer part of the live app. These remaining files describe the existing game backend contracts:

| Path | Role |
|---|---|
| `src/features/games/shared/types.ts` | Shared `GameRules`, `GameRound`, `RacePlan`, `Pool`, `MyBet` |
| `src/features/games/game.types.ts` | Admin config, snapshot, stats |
| `src/api/gamesApi.ts` | RTK Query wrappers around existing game APIs |
| `src/features/games/pages/GameSettings/index.tsx` | Admin editor for game config |

The backend should treat **HUG RACING** as the live player UI, and treat the existing `/games/*` and Socket.IO contracts as the integration style already proven by Lucky Wheel and Lucky 28.

### 2.3 UI constraints the backend must respect

- Game container class: `.hug-racing-container`
- Height target: `340px`
- Betting screen always shows **exactly 4** vehicle cards in one row
- Racing screen always shows **exactly 4** lanes / 4 vehicles
- Catalog maximum: **8** vehicles
- Primary action label: `PLAY`
- History UI cap: last **5** results
- Circuit badge: `DAY` or `NIGHT`

The current frontend has no layout for 3 cards, 5 cards, or a 9th vehicle.

---

## 3. Existing Frontend Game Logic Audit

All live logic is inside `mountHugRacing()` in `src/features/games/hug-racing/engine.ts`.

### 3.1 Hardcoded vehicle catalog

`VEHICLES` contains exactly 8 entries, in this order:

| Index | `id` | Name | Subtitle | Default multiplier | Default weight | `poolBase` | `bodyType` | Asset |
|---|---|---|---|---:|---:|---:|---|---|
| 0 | `bike` | Bike | Sport Superbike | 4.5 | 12 | 1740 | `bike` | `/games/hug-racing/vehicles/bike.png` |
| 1 | `supercar` | Super Car | Orange V12 Aero | 3.4 | 15 | 2050 | `supercar` | `/games/hug-racing/vehicles/supercar.png` |
| 2 | `sportscar` | Sports Car | Twin-Stripe Coupe | 3.2 | 16 | 1893 | `sportscar` | `/games/hug-racing/vehicles/sportscar.png` |
| 3 | `jeep` | Jeep | Olive 4x4 Trail | 2.8 | 19 | 2145 | `jeep` | `/games/hug-racing/vehicles/jeep.png` |
| 4 | `familycar` | Family Car | White Touring MPV | 3.6 | 14 | 1780 | `familycar` | `/games/hug-racing/vehicles/familycar.png` |
| 5 | `tractor` | Tractor | Heavy Field 4WD | 4.8 | 10 | 1420 | `tractor` | `/games/hug-racing/vehicles/tractor.png` |
| 6 | `monstertruck` | Monster Truck | Flame Crusher 4x4 | 5.0 | 9 | 1590 | `monster` | `/games/hug-racing/vehicles/monstertruck.png` |
| 7 | `truck` | Truck | Yellow Cargo Hauler | 4.2 | 11 | 1680 | `truck` | `/games/hug-racing/vehicles/truck.png` |

`rotation.ts` uses the same 8 ids in the same order.

There is **no** `enabled` flag, **no** upload flow, and **no** runtime catalog fetch.

### 3.2 Local state (`state` in `engine.ts`)

| Field | Default | Meaning |
|---|---|---|
| `phase` | `'BETTING'` | `'BETTING' \| 'RACING' \| 'RESULT'` |
| `roundNumber` | `250` | Local demo round counter |
| `shuffleCursor` | `0` | Rotation window start |
| `isNightMode` | `false` | Current circuit theme |
| `betTimer` | `30` | Betting countdown, seconds |
| `raceDuration` | `8.5` | Race length, seconds |
| `raceElapsed` | `0` | Race clock |
| `resultTimer` | `4.5` | Shared result hold, seconds |
| `balance` | `10000` | Demo diamonds; resets on reload |
| `lastWin` / `lastWinVehicle` | `0` / `''` | Footer last win |
| `betStepIndex` | `4` | Index into `BET_STEPS`, default `2000` |
| `selectedVehicleId` | `'bike'` | Currently selected card |
| `activeBets` | `[]` | One stake per vehicle this round |
| `soundEnabled` | `true` | Local audio toggle |
| `recentWinners` | `['S','J','C','B','F']` | Seed history, later objects |
| `transactions` | `[]` | Local session bet log |
| `racers` | `[]` | Current 4 race entries |
| `winnerVehicle` | `null` | Chosen winner object |

### 3.3 Bet steps

```js
const BET_STEPS = [100, 200, 500, 1000, 2000, 5000, 10000];
```

The `+` / `−` controls move through this list. They do not use a continuous `betStep`.

### 3.4 Phase loop

```text
page load
  → initThreeRaceScene()
  → enterBettingPhase()          // 30s local countdown
  → betTimer hits 0
  → enterRacingPhase()           // pick winner, spawn 4 cars, 8.5s race
  → raceElapsed >= raceDuration
  → enterResultPhase()           // settle local bets, show overlay, 4.5s hold
  → resultTimer <= 0
  → advanceToNextRound()
       roundNumber += 1
       shuffleCursor = (shuffleCursor + 1) % 8
       isNightMode = !isNightMode
       enterBettingPhase()
```

Timers:

- Betting: `setInterval(..., 1000)` in `countdownInterval`
- Race and result: `requestAnimationFrame(animate3D)`
- Cleanup on unmount: clear interval, cancel rAF, dispose renderer, stop vehicle audio

### 3.5 Betting rules currently enforced in the browser

From the `#btnBetNow` click handler:

1. Bets allowed only while `phase === 'BETTING'`.
2. A vehicle must be selected.
3. One bet per vehicle per round.
4. Maximum 4 bets per round, because only 4 vehicles are active.
5. Stake is `BET_STEPS[betStepIndex]`.
6. Stake is deducted immediately from local `balance`.
7. The bet stores `vehicleId`, `amount`, and the multiplier **at bet time**.

There is no server round id, no idempotency key, and no wallet API.

### 3.6 Winner selection

`pickWeightedWinner(fourRacers)`:

- Uses only the **4 active racers**, not all 8 catalog vehicles.
- Weight comes from `r.vehicle.weight`.
- `Math.random()` chooses the winner on the client.

This is demo logic. Production must pick the winner on the server.

### 3.7 Race animation

`setup3DRaceLineup()` places the 4 active vehicles at `x = -15` on lanes `z = [-4.2, -1.4, 1.4, 4.2]`. Cars face `+X` and move toward the finish arch at `x = +18`.

During `RACING`:

- Winner progress can reach `1.02` and crosses first because of a late kick after `normTime > 0.6`.
- Losers are capped around `0.83 + paceVariance`.
- Smoke is spawned behind the car (`x - 1.8`) and drifts backward.

The current renderer does **not** consume a backend `RacePlan`. It invents local progress after the local winner is chosen.

### 3.8 Payout

On a winning bet:

```js
payout = Math.round(bet.amount * winner.multiplier)
```

Then:

- stake was already deducted
- `balance += totalPayout`
- `lastWin = totalPayout`

So `payout` is **gross return** (stake × multiplier), not net profit.

The live HUG game uses `Math.round`. The backend must pick one rule and publish it. Recommended: keep HUG’s current UI math, `Math.round`.

If the player placed bets and none hit the winner, the overlay shows `YOU LOSE`.
If the player placed no bets, the overlay shows `{WINNER} WINS`.

Win and lose currently share the same `resultTimer = 4.5`.

### 3.9 Demo values that must not be treated as real data

| UI field | Current source |
|---|---|
| Header `170 playing` | Starts at 170, then random ±3 each betting phase, floored at 120 |
| Card pool / players | `poolBase + ((roundNumber * 37) % 420)` and `pool / 13` |
| Balance | Local `10000` |
| History seed | `['S','J','C','B','F']` mapped by vehicle `initial` |
| Top-up `+2000` | `#btnTopUp` handler still exists, button is hidden |

### 3.10 What the live game does not support today

- Authentication or wallet
- Backend config
- Day-only / night-only / scheduled modes
- Car enable/disable
- Asset upload
- Rotation on/off
- Track enable/disable
- Configurable timings
- Real player counts
- Winner player identity in history
- Separate win/lose display durations
- A registration countdown distinct from betting
- A 9th car
- Network failure handling

---

## 4. Game Modes (Day/Night)

### 4.1 Existing behavior

`state.isNightMode` starts `false` (`DAY`).

After every result hold, `advanceToNextRound()` does:

```js
state.isNightMode = !state.isNightMode;
```

So the live game always alternates:

```text
Round 250 DAY → Round 251 NIGHT → Round 252 DAY → ...
```

UI:

- Betting badge: `#circuitModeText` / `#circuitModeIcon` via `updateCircuitModeBadge()`
- Race visuals: `applyCircuitTheme()` switches compact trackside day/night, fog, and lights

There is **no** admin switch, **no** schedule, and **no** “both modes enabled” concept beyond simple alternation.

### 4.2 Required backend behavior

The backend must support:

| Setting | Meaning |
|---|---|
| Day only | Every round is `DAY` |
| Night only | Every round is `NIGHT` |
| Both enabled | Server chooses the round mode; default policy can keep the current alternate behavior |
| Either mode disabled independently | That mode cannot be selected or scheduled |
| Time schedule | A mode window has `startAt` / `endAt` and optional daily recurrence |

The server decides the mode for the **next round** and publishes it before betting opens. The client must not flip the mode locally.

Recommended round field:

```json
{
  "circuitMode": "DAY",
  "circuitModeSource": "SCHEDULE"
}
```

`circuitMode` is `DAY` or `NIGHT`.
`circuitModeSource` is `FIXED`, `ALTERNATE`, or `SCHEDULE`.

### 4.3 Frontend mapping later

When integration happens, replace:

- `state.isNightMode = !state.isNightMode`
- hardcoded badge text

with the round’s `circuitMode`. Keep `updateCircuitModeBadge()` and `applyCircuitTheme()` as display functions.

### 4.4 Gaps

- Current UI has only two visual themes.
- If both modes are disabled, the game cannot start. Backend should reject that config.
- Schedule evaluation must use server time and a configured timezone, not the player device clock.

---

## 5. Car Asset Management

### 5.1 Existing behavior

Assets are static files under `public/games/hug-racing/vehicles/`.
The live cards read `VEHICLE_ASSETS[vehicle.id]`.
The 3D race builds procedural meshes from `bodyType` and colors in `VEHICLES`. Updating a PNG changes the betting card / result image. It does **not** automatically rebuild the 3D mesh unless the frontend later maps `bodyType` from config.

The catalog is fixed at 8. The UI has no add-car control.

Admin game settings currently allow up to 8 `CAR_RACING` options (`GameSettings` `optionLimit`), and each option already has `image`, `enabled`, `multiplier`, `weight`, `sortOrder`. That admin model is closer to the required backend than the live HUG demo.

### 5.2 Required backend behavior

- Persist exactly the 8 known vehicle slots.
- Each vehicle has a unique immutable `id`.
- Admin can update name, subtitle, image, multiplier, weight, enabled, sort order.
- Admin can upload/replace the card image.
- Admin cannot create a 9th vehicle.
- Disabling a vehicle removes it from future rounds. It does not delete the slot.
- Config changes apply to the **next** round. A round already in `BETTING` keeps its locked vehicle snapshot.

### 5.3 Identifier conflict

Live HUG ids are lowercase:

```text
bike, supercar, sportscar, jeep, familycar, tractor, monstertruck, truck
```

The old Car Racing UI and older local rules used uppercase keys:

```text
SPORTS_CAR, MOTORBIKE, JEEP, SEDAN
```

Admin validation currently expects:

```text
^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$
```

Recommended backend keys for the live HUG game:

```text
BIKE, SUPERCAR, SPORTSCAR, JEEP, FAMILYCAR, TRACTOR, MONSTERTRUCK, TRUCK
```

The later frontend adapter must map those keys to the current HUG ids / assets. Do not invent new vehicle identities.

### 5.4 Gaps

- Live HUG UI does not read `option.image` from an API.
- 3D meshes are procedural. A new PNG does not change the 3D body unless `bodyType` stays one of the 8 known types.
- Current admin UI can add options up to 8. Backend must reject a 9th `CAR_RACING` vehicle even if a client tries.

---

## 6. Dynamic Car Rotation Logic

### 6.1 Existing exact rule

From `getActiveFourVehicles()` and `advanceToNextRound()`:

```js
function getActiveFourVehicles() {
  const list = [];
  for (let i = 0; i < 4; i++) {
    const idx = (state.shuffleCursor + i) % VEHICLES.length;
    list.push(VEHICLES[idx]);
  }
  return list;
}

state.shuffleCursor = (state.shuffleCursor + 1) % VEHICLES.length;
```

`VEHICLES.length` is always 8. Start cursor is `0`.

| Round offset | Cursor | Active vehicles |
|---|---:|---|
| 0 | 0 | bike, supercar, sportscar, jeep |
| 1 | 1 | supercar, sportscar, jeep, familycar |
| 2 | 2 | sportscar, jeep, familycar, tractor |
| 3 | 3 | jeep, familycar, tractor, monstertruck |
| 4 | 4 | familycar, tractor, monstertruck, truck |
| 5 | 5 | tractor, monstertruck, truck, bike |
| 6 | 6 | monstertruck, truck, bike, supercar |
| 7 | 7 | truck, bike, supercar, sportscar |
| 8 | 0 | bike, supercar, sportscar, jeep |

This matches the requested example: each race drops the oldest car and adds one new car. Three cars stay, one car enters.

`getNewlyEnteredVehicleId()` marks the 4th slot as `NEW` when `roundNumber > 250`.

`rotation.ts` / `activeFourVehicleIds()` implements the same window for tests.

### 6.2 Disabled cars — not implemented today

The live engine never skips a vehicle. If backend later disables a car, the current frontend would still show it until the engine is wired.

Proposed backend rule, to be applied **before** publishing the round lineup:

1. Build `enabledVehicles` from the 8 slots where `enabled === true`, ordered by `sortOrder`.
2. Require `enabledVehicles.length >= 4`. The live UI cannot render fewer than 4 cards.
3. If `rotationEnabled === true`:
   - `windowStart = shuffleCursor % enabledVehicles.length`
   - active four = 4 consecutive entries, wrapping
   - after the round, `shuffleCursor += 1`
4. If `rotationEnabled === false`:
   - keep a frozen lineup of 4 cars
   - recommended freeze source: the 4 enabled cars with the lowest `sortOrder`, or an admin-selected `fixedLineup` of exactly 4 enabled ids
   - do not advance `shuffleCursor`

If a disabled car is inside the current window, skip it and continue around the enabled list until 4 enabled cars are collected.

### 6.3 Rotation off

Current code has no rotation switch. Proposed default: `rotationEnabled = true`, matching live behavior.

When rotation is off, the same 4 cars must appear every round. The betting grid and race lanes stay at 4. Disabling rotation is not permission to add cars.

### 6.4 Gaps / conflicts

- Live UI assumes 4 active cars. Enabling only 2 or 3 cars is **not supported** by the current screen.
- Admin settings currently require at least 2 enabled options. Car Racing needs **at least 4**.
- If more than 4 cars are enabled and rotation is off, the backend must define the frozen four. The frontend has no picker for that today.

---

## 7. Racing Track Management

### 7.1 Existing behavior

The track is always built in `initThreeRaceScene()` and shown whenever `phase` is `RACING` or `RESULT`.

Relevant DOM:

- `#bettingStage` visible during betting
- `#racingStage` visible during race/result
- `#threeRaceCanvas` inside `#webglWrapper`

There is no track enable flag. Disabling the track is **not supported** by the current implementation.

### 7.2 Required backend behavior

Add `trackEnabled: boolean`, default `true`.

- `trackEnabled = true`: current race screen.
- `trackEnabled = false`: betting, cars, multipliers, and results continue. The 3D track is not shown.
- Disabling the track does **not** disable the game.
- Disabling the track does **not** allow extra cars.

### 7.3 Frontend implication

This requirement cannot be satisfied by backend data alone. Later frontend work must hide `#racingStage` / canvas when `trackEnabled` is false, while still showing the result overlay and advancing the round from server timestamps.

Until that UI work exists, the backend may store `trackEnabled`, but the live HUG screen will still draw the track.

### 7.4 Recommended result behavior when track is hidden

Keep the same result overlay content. Use `runningSeconds` as a wait period with no track animation, then show winner/loser for `resultSeconds`. Do not invent a second game mode.

---

## 8. Game Timing Configuration

### 8.1 Existing live timings

| Timer | Code | Default | Unit | Configurable now? |
|---|---|---:|---|---|
| Betting / “registration” countdown | `state.betTimer` | 30 | seconds | No |
| Race duration | `state.raceDuration` | 8.5 | seconds | No |
| Result display | `state.resultTimer` | 4.5 | seconds | No, shared by win and lose |
| Toast | `showToast` timeout | 2200 | ms | No |
| Countdown last-10s fire style | `betTimer <= 10` | 10 | seconds | No |
| Socket heartbeat on live games | `LivePublicGamesPage` | 20000 | ms | Existing live host only |

`updateBetCountdown()` also hardcodes the next preview number as `current < 30`. If betting duration later changes, that preview must follow the configured duration.

There is **no** separate user-registration countdown. The betting countdown is the only pre-race timer.

### 8.2 Older / admin timings already in the Dashboard

Existing shared rules and admin validation:

| Field | Admin validation in `GameSettings` |
|---|---|
| `bettingSeconds` | 5–60 seconds |
| `runningSeconds` | 3–30 seconds |
| `resultSeconds` | 2–15 seconds |

Old unused local defaults in `LOCAL_CAR_RACING_RULES`:

- betting `10`
- running `6`
- result `3`

Those are **not** the live HUG values.

### 8.3 Proposed backend fields

Use seconds in admin/config APIs. Publish absolute ISO timestamps on the round so clients do not trust local clocks.

| Proposed field | Maps to live UI | Default to match live HUG | Validation |
|---|---|---:|---|
| `bettingSeconds` | betting countdown | 30 | integer, 5–60; existing admin already uses this range |
| `runningSeconds` | race duration | 8.5 needs a decision | existing admin allows integer 3–30 |
| `resultSeconds` | current shared result hold | 4.5 needs a decision | existing admin allows integer 2–15 |
| `winResultSeconds` | winner overlay hold | 4.5 / 5 | 2–15 |
| `loseResultSeconds` | loser overlay hold | 4.5 / 5 | 2–15 |
| `toastMs` | optional | 2200 | 1000–5000 |

**Conflict:** live HUG uses `8.5` and `4.5`, but current admin validation requires whole seconds. Backend should either:

1. keep integer seconds and use `runningSeconds = 9`, `resultSeconds = 5`, or
2. extend validation to one decimal place.

Document the chosen rule in the API. Do not silently change live timing without recording it.

If win and lose durations differ, the round must publish `resultEndAt` based on the **player’s** result? No. All clients in a shared round must leave RESULT together. Recommended rule:

```text
resultSeconds = max(winResultSeconds, loseResultSeconds)
resultEndAt = runEndAt + resultSeconds
```

The overlay can still switch copy immediately; the round clock stays shared.

### 8.4 Round timestamps

Existing `GameRound` already has:

- `startedAt`
- `betEndAt`
- `runEndAt`
- `resultEndAt`

Live HUG should later drive:

```text
BETTING  until betEndAt
RUNNING  until runEndAt
RESULT   until resultEndAt
then next round
```

Use `serverOffsetMs` from the snapshot, as Lucky Wheel already does.

---

## 9. Player Management

### 9.1 Existing live UI

| UI | Current source | Real? |
|---|---|---|
| Header playing count | local random walk from 170 | No |
| Card player counts | fake pool formula | No |
| Registered players | not shown | No |
| Current race participants | not shown as a list | No |

The live route also skips login. `PublicCarRacingPage` renders `LocalCarRacingHost` with no token.

Lucky Wheel / Lucky 28 already require a token and refuse admins from betting:

```js
canBet = role !== "SUPER_ADMIN" && role !== "SUB_ADMIN" && role !== "ADMIN"
```

### 9.2 Required backend data

Player-facing snapshot should include:

- `playing`: sockets currently joined to `CAR_RACING`
- `pool[vehicleKey].players` and `.amount`
- `balance`
- `myBets`

Admin APIs should include:

- total registered players who have ever bet on Car Racing, or platform registered users if that is the product definition
- current active players (`playing`)
- players participating in the current race (`round.totals.playerCount` or distinct bettors)
- current game status
- current race
- previous race

Recommended definitions:

| Metric | Definition |
|---|---|
| Total registered players | Count of users with at least one Car Racing bet, unless product requires all app users |
| Current active players | Unique sockets in the `CAR_RACING` room after heartbeat timeout |
| Current race participants | Distinct users with a bet on the current `roundId` |
| Current game status | `enabled` + current round `phase` |
| Current race information | current round snapshot |
| Previous race information | last completed round |

Heartbeat already exists on the live host: emit `game:heartbeat` every 20s. Reuse that for presence. Drop a player from `playing` after a missed-heartbeat window, for example 45–60s.

---

## 10. Race Lifecycle & Game States

### 10.1 Existing HUG states

```text
BETTING → RACING → RESULT → BETTING
```

There is no `ENDED` state. Result hold flows straight into the next betting round.

### 10.2 Existing shared backend states

`src/features/games/shared/types.ts`:

```ts
export type GamePhase = "BETTING" | "RUNNING" | "RESULT" | "ENDED";
```

Lucky Wheel / Lucky 28 already use this model.

### 10.3 Mapping

| HUG phase | Backend phase | UI |
|---|---|---|
| `BETTING` | `BETTING` | cards, countdown, PLAY |
| `RACING` | `RUNNING` | track + race timer |
| `RESULT` | `RESULT` | winner/loser overlay |
| next round setup | `ENDED` then new `BETTING` | optional, can be instantaneous |

The later frontend adapter should translate `RUNNING` → HUG `RACING`.

### 10.4 Authoritative lifecycle

1. Server creates round `N` with locked vehicles, multipliers, circuit mode, and timestamps.
2. Clients show betting UI from that snapshot.
3. Clients place bets through `POST /games/CAR_RACING/bets`.
4. At `betEndAt`, server closes betting, picks winner, builds immutable race plan, sets `RUNNING`.
5. Clients animate the published plan. They do not choose the winner.
6. At `runEndAt`, server settles bets and publishes `RESULT`.
7. At `resultEndAt`, server opens round `N+1` with the next lineup / mode.

Config edits never mutate a round that has already opened.

---

## 11. Winner/Loser Management

### 11.1 Existing result UI

`enterResultPhase()` fills:

- `#winnerVehicleImage`
- `#winnerBannerPill`
- `#resultMainTitle`
- `#resultSubTitle`
- `#resultWinnerLine`
- `#resultPayoutLine`

Cases:

| Player state | Title | Details |
|---|---|---|
| At least one winning bet | `YOU WIN!` | payout and net |
| Bets placed, none won | `YOU LOSE` | total bet, no win |
| No bets | `{WINNER} WINS` | multiplier only |

History is updated locally before the overlay is fully styled.

### 11.2 Required backend settlement

Server calculates, for each of the player’s bets on that round:

```text
won    = bet.option === round.winner
payout = won ? round(amount * lockedMultiplier) : 0
```

Then credit gross payout once, publish `game.bet.settled`, and let the client render the same three overlay cases.

Lock the multiplier on the bet at accept time. A later admin multiplier change must not rewrite an open or finished round.

### 11.3 Multiple bets

Live HUG allows up to 4 bets, one per active vehicle. Existing `POST /games/:gameType/bets` accepts one `option` per request. That is compatible if the backend allows multiple bets by the same user on the same round, with different options, and enforces `maxBetPerRound` on the **sum** of those stakes.

The current live UI does not send a second stake onto the same vehicle.

---

## 12. Winner History

### 12.1 Existing UI

Options → History shows at most 5 rows:

- vehicle image
- vehicle name
- `ROUND #n` or `PREVIOUS RESULT`
- multiplier

It does **not** show player name, race id, or completion time.

Seed rows are vehicle initials only. After a live demo round, rows become `{ vehicleId, multiplier, round }`.

### 12.2 Required backend history

Player history API / snapshot `recentResults` should return the last 5 completed rounds, newest first.

Each item should include:

```json
{
  "roundId": "rnd_01",
  "roundNo": 251,
  "winner": "JEEP",
  "winnerName": "Jeep",
  "multiplier": 2.8,
  "completedAt": "2026-12-23T08:10:12.000Z",
  "circuitMode": "NIGHT",
  "topWinner": {
    "user": { "_id": "u1", "name": "Player One", "image": "" },
    "payout": 5600
  }
}
```

The current history panel can keep showing vehicle + multiplier + round. Extra player fields can be stored and used by admin even if the compact UI does not render them yet.

Admin history should use the existing round list endpoints and include bets, totals, and verification data.

---

## 13. Car-wise Winning Multipliers

### 13.1 Existing live values

See the catalog table in section 3.1. Multipliers are hardcoded on `VEHICLES`. Cards render `v.multiplier.toFixed(1) + 'x'`. Information panel uses the same hardcoded values. Bets copy the multiplier at click time.

### 13.2 Required backend behavior

- Each of the 8 cars has its own multiplier.
- Admin can change one car without changing the others.
- Player snapshot returns the multiplier for the current round’s locked options.
- Frontend later displays the server multiplier, not `VEHICLES[].multiplier`.

Recommended validation, matching current admin settings:

- number
- `>= 1.01`
- `<= 1000`
- at most 2 decimal places

The live cards currently print one decimal (`4.5x`). If admin stores `4.55`, the later UI should print two decimals or the backend should keep one decimal. Prefer allowing 2 decimals and formatting with the actual value.

### 13.3 Win weight is separate from multiplier

Live winner chance uses `weight`, not multiplier. Admin config already has both fields. Keep them independent.

Information-panel win chance currently uses **all 8** weights:

```js
const totalWeight = VEHICLES.reduce((sum, vehicle) => sum + vehicle.weight, 0);
```

The actual race uses only the **4 active** weights. Backend docs and later UI should not mix those two numbers. Recommended player-facing chance: weights of the 4 cars in the current round.

---

## 14. Required Backend APIs

Reuse the existing `/api/v1/games` family. Add Car Racing fields instead of creating a second game service.

Auth conventions already used by this Dashboard:

- Player APIs: Bearer access token, or WebView `#token=`
- Admin APIs: authenticated admin role
- Envelope: `{ success, message?, data, pagination? }`

`gameType` path value: `CAR_RACING`.

### 14.1 Player: get game state

- **API Name:** Get Car Racing state
- **Method / Endpoint:** `GET /games/CAR_RACING`
- **Auth:** Player token required
- **Purpose:** Initialize UI with rules, current round, pool, my bets, balance, history, playing count
- **Query:** none required
- **Response `data`:** extended `GameStateSnapshot` (section 15)
- **Errors:** `401` unauthenticated, `403` blocked / game disabled, `404` unknown game
- **Frontend later:** call this before `mountHugRacing` starts a local loop

### 14.2 Player: place bet

- **API Name:** Place Car Racing bet
- **Method / Endpoint:** `POST /games/CAR_RACING/bets`
- **Auth:** Player token; admins cannot bet
- **Body:** existing `PlaceGameBetRequest`
- **Validation:**
  - round is `BETTING` and now `< betEndAt`
  - option is one of the 4 locked round vehicles
  - amount is an allowed stake
  - one pending bet per user per option per round
  - at most 4 options per user per round
  - sufficient balance
  - idempotency key unique per user
- **Success:** `{ betId, roundId, option, amount, status: "PENDING", balance, optionTotal }`
- **Errors:** `ROUND_CLOSED`, `INVALID_OPTION`, `INSUFFICIENT_BALANCE`, `BET_LIMIT_EXCEEDED`, `DUPLICATE_BET`, `DUPLICATE_REQUEST`, `GAME_DISABLED`, `PLAYER_BLOCKED`

### 14.3 Player: recent winners

- **API Name:** Car Racing winner history
- **Method / Endpoint:** `GET /games/CAR_RACING/results?limit=5`
- **Auth:** Player token
- **Purpose:** Fill the History tab
- **Validation:** `limit` integer 1–5 for the player UI; admin may request more on admin endpoints
- **Note:** snapshot `recentResults` can also carry this, matching current live games

### 14.4 Admin: get / patch full config

Existing:

- `GET /games/admin/configs`
- `GET /games/admin/CAR_RACING/config`
- `PATCH /games/admin/CAR_RACING/config`

Extend the Car Racing config with circuit, rotation, track, and split result timings. Keep the existing PATCH style.

### 14.5 Admin: day/night mode

Can be part of the config PATCH, or a dedicated resource if schedules grow:

- `GET /games/admin/CAR_RACING/circuit`
- `PATCH /games/admin/CAR_RACING/circuit`

Fields: `dayEnabled`, `nightEnabled`, `modePolicy` (`DAY_ONLY` | `NIGHT_ONLY` | `ALTERNATE` | `SCHEDULE`).

### 14.6 Admin: schedules

- `GET /games/admin/CAR_RACING/schedules`
- `POST /games/admin/CAR_RACING/schedules`
- `PATCH /games/admin/CAR_RACING/schedules/:scheduleId`
- `DELETE /games/admin/CAR_RACING/schedules/:scheduleId`

### 14.7 Admin: vehicles / assets / multipliers

Prefer the existing `options[]` array on game config.

Optional dedicated helpers:

- `PATCH /games/admin/CAR_RACING/vehicles/:vehicleId`
- `POST /games/admin/CAR_RACING/vehicles/:vehicleId/asset` (`multipart/form-data`)

Reject unknown ids and any attempt to add a 9th vehicle.

### 14.8 Admin: rotation and track

These belong on the same config object:

```json
{
  "rotationEnabled": true,
  "trackEnabled": true,
  "fixedLineup": ["BIKE", "SUPERCAR", "SPORTSCAR", "JEEP"]
}
```

`fixedLineup` is required only when `rotationEnabled` is false.

### 14.9 Admin: live monitor

Existing endpoints can cover most of this:

- `GET /games/admin/CAR_RACING/stats?from=&to=`
- `GET /games/admin/CAR_RACING/rounds`
- `GET /games/admin/CAR_RACING/rounds/:roundId`
- `GET /games/admin/CAR_RACING/bets`

Add a live summary if the dashboard needs it:

- `GET /games/admin/CAR_RACING/live`

Returns current round, playing count, participant count, circuit mode, active lineup.

### 14.10 Real-time

Reuse Socket.IO. No second transport is required.

See section 18.

---

## 15. API Request/Response Examples

Base path prefix: `/api/v1`.

### 15.1 Snapshot

`GET /api/v1/games/CAR_RACING`

```json
{
  "success": true,
  "data": {
    "game": {
      "gameType": "CAR_RACING",
      "mode": "PICK",
      "enabled": true,
      "minBet": 100,
      "maxBet": 10000,
      "defaultBet": 2000,
      "betStep": 100,
      "allowedBets": [100, 200, 500, 1000, 2000, 5000, 10000],
      "maxBetPerRound": 40000,
      "maxBetsPerRound": 4,
      "bettingSeconds": 30,
      "runningSeconds": 9,
      "resultSeconds": 5,
      "winResultSeconds": 5,
      "loseResultSeconds": 5,
      "rotationEnabled": true,
      "trackEnabled": true,
      "circuit": {
        "dayEnabled": true,
        "nightEnabled": true,
        "modePolicy": "ALTERNATE",
        "timezone": "Asia/Dhaka"
      },
      "options": [
        {
          "key": "BIKE",
          "hugId": "bike",
          "name": "Bike",
          "subtitle": "Sport Superbike",
          "image": "/games/hug-racing/vehicles/bike.png",
          "multiplier": 4.5,
          "weight": 12,
          "enabled": true,
          "sortOrder": 0,
          "bodyType": "bike"
        }
      ]
    },
    "round": {
      "roundId": "cr_250",
      "roundNo": 250,
      "phase": "BETTING",
      "circuitMode": "DAY",
      "startedAt": "2026-12-23T08:00:00.000Z",
      "betEndAt": "2026-12-23T08:00:30.000Z",
      "runEndAt": "2026-12-23T08:00:39.000Z",
      "resultEndAt": "2026-12-23T08:00:44.000Z",
      "lineup": ["BIKE", "SUPERCAR", "SPORTSCAR", "JEEP"],
      "options": [],
      "minBet": 100,
      "maxBet": 10000,
      "maxBetPerRound": 40000,
      "seedHash": "commitment-hash",
      "winner": null,
      "plan": null,
      "serverSeed": null,
      "trackEnabled": true
    },
    "serverTime": "2026-12-23T08:00:04.120Z",
    "pool": {
      "BIKE": { "amount": 1750, "players": 134 },
      "SUPERCAR": { "amount": 2060, "players": 158 },
      "SPORTSCAR": { "amount": 1903, "players": 146 },
      "JEEP": { "amount": 2155, "players": 165 }
    },
    "myBets": [],
    "balance": 10000,
    "recentResults": [
      {
        "roundId": "cr_249",
        "roundNo": 249,
        "winner": "JEEP",
        "multiplier": 2.8,
        "completedAt": "2026-12-23T07:59:44.000Z"
      }
    ],
    "playing": 170,
    "lastWin": 0
  }
}
```

`serverOffsetMs` can be computed by the client as `Date.parse(serverTime) - Date.now()`, which is what the live host already does in spirit.

### 15.2 Place bet

```json
{
  "roundId": "cr_250",
  "option": "JEEP",
  "amount": 2000,
  "idempotencyKey": "bet-m1abc-9xz",
  "source": { "type": "OTHER" }
}
```

Success:

```json
{
  "success": true,
  "data": {
    "betId": "bet_01",
    "roundId": "cr_250",
    "option": "JEEP",
    "amount": 2000,
    "status": "PENDING",
    "balance": 8000,
    "optionTotal": 4155
  }
}
```

Error:

```json
{
  "success": false,
  "message": "Betting is closed for this round.",
  "errorType": "ROUND_CLOSED"
}
```

### 15.3 Race plan published at RUNNING

Compatible with existing `RacePlan` in `src/features/games/shared/types.ts`:

```json
{
  "ranking": ["JEEP", "SPORTSCAR", "BIKE", "SUPERCAR"],
  "checkpoints": [0.25, 0.5, 0.75, 1],
  "progress": {
    "JEEP": [0.31, 0.58, 0.82, 1],
    "SPORTSCAR": [0.28, 0.51, 0.74, 0.94],
    "BIKE": [0.22, 0.47, 0.70, 0.90],
    "SUPERCAR": [0.25, 0.49, 0.72, 0.92]
  }
}
```

Rules:

- plan keys are the 4 locked lineup keys
- winner is `ranking[0]` and must match `round.winner`
- progress is monotonic, final winner progress is `1`
- the same plan is sent to every client
- do not publish `winner` or `plan` during `BETTING`

### 15.4 Settlement event

```json
{
  "roundId": "cr_250",
  "won": true,
  "totalBet": 2000,
  "payout": 5600,
  "balance": 13600
}
```

`payout` is gross return. `5600 = round(2000 * 2.8)`.

### 15.5 Admin config patch

`PATCH /api/v1/games/admin/CAR_RACING/config`

```json
{
  "bettingSeconds": 30,
  "runningSeconds": 9,
  "resultSeconds": 5,
  "rotationEnabled": true,
  "trackEnabled": true,
  "circuit": {
    "dayEnabled": true,
    "nightEnabled": false,
    "modePolicy": "DAY_ONLY",
    "timezone": "Asia/Dhaka"
  },
  "options": [
    {
      "key": "TRACTOR",
      "multiplier": 5.2,
      "enabled": false,
      "weight": 10
    }
  ]
}
```

Validation failures should return field errors, as the current admin settings page already expects.

### 15.6 Schedule create

```json
{
  "circuitMode": "NIGHT",
  "timezone": "Asia/Dhaka",
  "startTime": "18:00",
  "endTime": "06:00",
  "daysOfWeek": [0, 1, 2, 3, 4, 5, 6],
  "enabled": true
}
```

If `endTime` is earlier than `startTime`, the window crosses midnight.

### 15.7 Asset upload

`POST /api/v1/games/admin/CAR_RACING/vehicles/JEEP/asset`

- Auth: admin
- Body: `multipart/form-data` with `file`
- Allow: `image/png`, `image/webp`
- Max size: recommend 1–2 MB
- Response: `{ "image": "https://cdn.example/car-racing/jeep.png" }`

The 8 vehicle ids are the only valid path values.

---

## 16. Proposed Database Structure

Use the existing game collections if they already exist. Add Car Racing fields rather than a disconnected schema.

### 16.1 `game_configs`

```json
{
  "gameType": "CAR_RACING",
  "enabled": true,
  "mode": "PICK",
  "minBet": 100,
  "maxBet": 10000,
  "defaultBet": 2000,
  "betStep": 100,
  "allowedBets": [100, 200, 500, 1000, 2000, 5000, 10000],
  "maxBetPerRound": 40000,
  "maxBetsPerRound": 4,
  "bettingSeconds": 30,
  "runningSeconds": 9,
  "resultSeconds": 5,
  "winResultSeconds": 5,
  "loseResultSeconds": 5,
  "rotationEnabled": true,
  "trackEnabled": true,
  "fixedLineup": ["BIKE", "SUPERCAR", "SPORTSCAR", "JEEP"],
  "shuffleCursor": 0,
  "circuit": {
    "dayEnabled": true,
    "nightEnabled": true,
    "modePolicy": "ALTERNATE",
    "timezone": "Asia/Dhaka",
    "lastMode": "DAY"
  },
  "options": [],
  "version": 1,
  "updatedAt": "2026-12-23T08:00:00.000Z",
  "updatedBy": "admin_id"
}
```

Indexes: unique `gameType`.

### 16.2 Vehicle option object

```json
{
  "key": "MONSTERTRUCK",
  "hugId": "monstertruck",
  "name": "Monster Truck",
  "subtitle": "Flame Crusher 4x4",
  "image": "/games/hug-racing/vehicles/monstertruck.png",
  "multiplier": 5.0,
  "weight": 9,
  "enabled": true,
  "sortOrder": 6,
  "bodyType": "monster",
  "color": "#3b82f6"
}
```

Constraint: `options.length === 8` for `CAR_RACING`. No insert path for a 9th key.

### 16.3 `game_circuit_schedules`

```json
{
  "_id": "sch_01",
  "gameType": "CAR_RACING",
  "circuitMode": "NIGHT",
  "timezone": "Asia/Dhaka",
  "startTime": "18:00",
  "endTime": "06:00",
  "daysOfWeek": [0, 1, 2, 3, 4, 5, 6],
  "enabled": true,
  "createdAt": "2026-12-23T08:00:00.000Z",
  "updatedAt": "2026-12-23T08:00:00.000Z"
}
```

### 16.4 `game_rounds`

```json
{
  "roundId": "cr_250",
  "gameType": "CAR_RACING",
  "roundNo": 250,
  "phase": "BETTING",
  "circuitMode": "DAY",
  "trackEnabled": true,
  "rotationEnabled": true,
  "lineup": ["BIKE", "SUPERCAR", "SPORTSCAR", "JEEP"],
  "optionsSnapshot": [],
  "startedAt": "2026-12-23T08:00:00.000Z",
  "betEndAt": "2026-12-23T08:00:30.000Z",
  "runEndAt": "2026-12-23T08:00:39.000Z",
  "resultEndAt": "2026-12-23T08:00:44.000Z",
  "seedHash": "commitment-hash",
  "serverSeedReveal": null,
  "plan": null,
  "winner": null,
  "totals": {
    "totalBet": 0,
    "totalPayout": 0,
    "betCount": 0,
    "playerCount": 0,
    "winnerCount": 0
  },
  "createdAt": "2026-12-23T08:00:00.000Z",
  "updatedAt": "2026-12-23T08:00:00.000Z"
}
```

Indexes: unique `roundId`, `(gameType, roundNo)`, `(gameType, phase)`.

### 16.5 `game_bets`

```json
{
  "betId": "bet_01",
  "roundId": "cr_250",
  "gameType": "CAR_RACING",
  "userId": "user_01",
  "option": "JEEP",
  "amount": 2000,
  "multiplierSnapshot": 2.8,
  "status": "PENDING",
  "payout": 0,
  "idempotencyKey": "bet-m1abc-9xz",
  "source": { "type": "OTHER" },
  "createdAt": "2026-12-23T08:00:10.000Z",
  "settledAt": null
}
```

Unique indexes:

- `(userId, idempotencyKey)`
- `(roundId, userId, option)` so one stake per vehicle per round

### 16.6 Wallet ledger

Reuse the existing wallet ledger. Each bet debit and each payout credit needs a unique reference:

```text
CAR_RACING_BET:{betId}
CAR_RACING_PAYOUT:{betId}
```

### 16.7 Presence

```json
{
  "gameType": "CAR_RACING",
  "userId": "user_01",
  "socketId": "sock_01",
  "lastHeartbeatAt": "2026-12-23T08:00:20.000Z"
}
```

`playing` is the count of unique users with a fresh heartbeat.

### 16.8 History projection

Can be derived from completed `game_rounds`. Optional cached collection:

```json
{
  "roundId": "cr_249",
  "roundNo": 249,
  "winner": "JEEP",
  "multiplier": 2.8,
  "completedAt": "2026-12-23T07:59:44.000Z",
  "circuitMode": "NIGHT",
  "topWinnerUserId": "user_01",
  "topPayout": 5600
}
```

Players and blocks can reuse existing user and `game` block collections. The Dashboard already has `/games/admin/blocks`.

---

## 17. Frontend-Backend Integration

This section is the later wiring plan. It is **not** implemented now.

### 17.1 Replace with backend data

| Current frontend logic | Replace with |
|---|---|
| `VEHICLES` multipliers, names, weights | round `options` / config snapshot |
| `getActiveFourVehicles()` | `round.lineup` |
| `shuffleCursor` increment | server rotation |
| `isNightMode` toggle | `round.circuitMode` |
| `betTimer` / `raceDuration` / `resultTimer` | `betEndAt` / `runEndAt` / `resultEndAt` |
| local `balance` debit/credit | wallet + bet/settle APIs |
| `pickWeightedWinner()` | server winner |
| local race progress winner bias | server `plan` |
| fake `playingCount` and card pools | `playing` + `pool` |
| `recentWinners` | `recentResults` |
| demo `10000` start balance | real wallet balance |

### 17.2 Keep on the frontend

- HUG layout, CSS, 340px shell
- card selection highlight
- countdown animation
- Three.js track, camera, smoke, fireworks
- sound toggle and local SFX
- result overlay copy and win/lose styling
- options modal chrome
- mapping from backend keys to the 8 known HUG assets / `bodyType`s

The renderer may animate cars, but it must follow the server plan and server winner.

### 17.3 Initialization

```text
1. Open /games/car-racing
2. Read token from session or #token=
3. GET /games/CAR_RACING
4. Connect Socket.IO and emit game:join { gameType: "CAR_RACING" }
5. Mount HUG markup
6. Apply snapshot: balance, lineup, multipliers, circuit, phase, timers
7. Start display loop from server timestamps
```

Current live Car Racing skips steps 2–4. That must change for production. Demo mode can remain only behind an explicit local flag.

### 17.4 Live synchronization

- Socket events update phase, pool, playing, result, settlement.
- Heartbeat every 20s, matching `LivePublicGamesPage`.
- On reconnect or sequence gap, `GET /games/CAR_RACING` again.
- If the page becomes visible, re-join, as the live host already does.

### 17.5 Race transitions

- `game.round.started` → betting UI, new lineup, reset local bets
- `game.round.running` → hide betting cards, show track if `trackEnabled`, play plan
- `game.round.result` → result overlay
- `game.bet.settled` → update balance, last win, win/lose title
- `resultEndAt` → wait for next `game.round.started`

### 17.6 Winner / loser display

Use settled payload, not local bet math:

- `won === true` → `YOU WIN!`
- bets exist and `won === false` → `YOU LOSE`
- no bets → `{WINNER} WINS`

### 17.7 Failure handling

Current HUG game has no network path, so it never shows API failure.

Later:

- snapshot load failure → existing `PublicError` pattern used by Lucky Wheel
- bet failure → toast with server message, restore button state, do not deduct local balance unless the server accepted the bet
- socket drop → keep last known UI, show disconnected state, refetch on reconnect
- if a round result arrives late, apply the snapshot instead of guessing

Do not fall back to local winner selection in production.

### 17.8 Transport choice

Use **Socket.IO plus REST**, same as Lucky Wheel and Lucky 28.

- REST: snapshot, bet, history, admin config
- Socket.IO: round phase, pool, settlement, presence

Polling alone is a weaker fallback if sockets fail. A 1s poll of `GET /games/CAR_RACING` can recover state, but live pool and phase changes should stay on sockets.

---

## 18. Real-time Communication Requirements

### 18.1 Existing live events to reuse

Client emits:

- `game:join` `{ gameType }`
- `game:leave` `{ gameType }`
- `game:heartbeat` `{ gameType }`

Server emits, already handled by `LivePublicGamesPage`:

- `game.round.started`
- `game.pool`
- `game.round.running`
- `game.round.result`
- `game.bet.settled`

### 18.2 Car Racing payload extras

Every round event should include:

```json
{
  "gameType": "CAR_RACING",
  "roundId": "cr_250",
  "roundNo": 250,
  "phase": "RUNNING",
  "circuitMode": "NIGHT",
  "trackEnabled": true,
  "lineup": ["SUPERCAR", "SPORTSCAR", "JEEP", "FAMILYCAR"],
  "sequence": 1042
}
```

`game.round.running` must include `plan`.
`game.round.result` must include `winner`, `plan`, and optional `topWinners`.
`game.pool` must include per-vehicle `amount` and `players`, plus `playing`.

### 18.3 Ordering

Include a monotonic `sequence`. If the client sees a gap, refetch the snapshot. Ignore events for an older `roundId`.

### 18.4 Shared-room requirement

All players in the same Car Racing room must receive the same lineup, mode, winner, and plan. Local demo randomness cannot remain in production.

---

## 19. Error Handling & Edge Cases

| Case | Current frontend | Required backend / later frontend |
|---|---|---|
| No token | Live Car Racing still opens | Production should require token, like other public games |
| Admin opens game | Demo is fully playable | Existing rule: admins watch, cannot bet |
| Game disabled | Not handled | Return unavailable; stop new rounds |
| Fewer than 4 enabled cars | Impossible today | Reject config / pause rounds |
| 9th car | Impossible in HUG UI | Reject write |
| Bet after countdown | Local toast, race may already have started | `ROUND_CLOSED` |
| Duplicate bet on same car | Local toast | unique `(round, user, option)` |
| Fifth car bet | Impossible, only 4 cards | reject |
| Insufficient balance | Local toast | `INSUFFICIENT_BALANCE` |
| Reload during race | Demo resets to round 250 / 10000 | refetch snapshot and resume current phase |
| Socket loss | Not applicable | show disconnect, refetch |
| Multiplier change mid-round | Not applicable | keep locked round snapshot |
| Disable car mid-round | Not applicable | apply on next round only |
| Day and night both off | Not applicable | reject config |
| Schedule overlap | Not applicable | define priority: schedule > fixed policy > alternate |
| Track disabled | Not implemented | hide track later; keep rounds running |
| Win/lose duration mismatch | One shared 4.5s timer | shared `resultEndAt` |
| History player names | Not shown | API may return them; compact UI can ignore until UI work is approved |
| Payout rounding | `Math.round` | publish one rule and use it in ledger + UI |
| Fake player counts | Shown as real | replace with presence/pool |
| Top-up button | Hidden, handler remains | never credit demo diamonds in production |

Security rules:

- Client never sends winner, plan, balance, or multiplier as authoritative values.
- Close betting by server time.
- Settle inside a transaction.
- Credit each payout once.
- Rate-limit bet placement.
- Keep admin asset upload behind admin auth.

---

## 20. Backend Developer Implementation Checklist

1. Confirm live player UI is HUG RACING in `src/features/games/hug-racing/`, not the old `CarRacingGame`.
2. Keep the existing `/api/v1/games` and Socket.IO style used by Lucky Wheel / Lucky 28.
3. Seed `CAR_RACING` with the 8 HUG vehicles, current multipliers, weights, and asset paths.
4. Enforce catalog size 8 and at least 4 enabled vehicles.
5. Implement rotation on the enabled ordered list; support rotation off with a frozen lineup of 4.
6. Implement day/night policy and schedules; publish `circuitMode` on every round.
7. Store `trackEnabled`; do not treat it as `game.enabled`.
8. Make betting, running, and result timings server-owned; publish ISO timestamps.
9. Decide integer vs decimal seconds for `8.5` / `4.5`.
10. Lock lineup, multipliers, and mode when a round opens.
11. Accept up to 4 bets per user per round, one per active vehicle.
12. Deduct stake atomically; settle with the published gross payout rule.
13. Generate one immutable `RacePlan` per round and send it to every client.
14. Persist last results and expose the latest 5 to the player client.
15. Replace fake playing/pool numbers with real presence and bet aggregates.
16. Add admin read/write for config, schedules, assets, multipliers, live monitor, rounds, and bets.
17. Reject client-supplied outcomes.
18. Provide snapshot recovery for reload and reconnect.
19. Leave current HUG visuals unchanged; later frontend wiring should only swap data sources and timers.
20. Do not treat demo balance, seed history, or local winner selection as production behavior.

---

## Appendix A. Live file map

```text
src/features/games/pages/PublicCarRacing/index.tsx
src/features/games/pages/PublicCarRacing/LocalCarRacingHost.tsx
src/features/games/hug-racing/HugRacingGame.tsx
src/features/games/hug-racing/engine.ts
src/features/games/hug-racing/markup.ts
src/features/games/hug-racing/hug-racing.css
src/features/games/hug-racing/rotation.ts
src/features/games/hug-racing/rotation.test.ts
public/games/hug-racing/vehicles/*.png
```

## Appendix B. Existing backend-shaped files

```text
src/api/gamesApi.ts
src/features/games/shared/types.ts
src/features/games/game.types.ts
src/features/games/pages/GameSettings/index.tsx
src/features/games/pages/PublicCarRacing/index.tsx   # LivePublicGamesPage
```

## Appendix C. Default live values the backend should seed

```json
{
  "gameType": "CAR_RACING",
  "bettingSeconds": 30,
  "runningSeconds": 8.5,
  "resultSeconds": 4.5,
  "defaultBet": 2000,
  "allowedBets": [100, 200, 500, 1000, 2000, 5000, 10000],
  "startingDemoBalance": 10000,
  "historyLimit": 5,
  "activeCarsPerRace": 4,
  "catalogSize": 8,
  "rotationEnabled": true,
  "trackEnabled": true,
  "circuitModePolicy": "ALTERNATE",
  "payout": "round(stake * multiplier)",
  "payoutMeaning": "gross return"
}
```

`startingDemoBalance` is current demo behavior only. Production balance comes from the wallet.
