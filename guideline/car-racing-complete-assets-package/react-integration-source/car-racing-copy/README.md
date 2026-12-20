# Car Racing — Integrated UI module

This package is a replacement-ready copy of the Car Racing module in the supplied web project.

## Included
- `src/features/games/car-racing/`: React UI, race-track rendering, countdown, result screen, sound hook, and game utilities.
- `src/features/games/shared/types.ts`: existing server state and betting contracts (kept unchanged).
- `src/api/gamesApi.ts` and its tests: existing RTK Query game API endpoints (kept unchanged).
- `public/games/car-racing/`: original project assets plus the eight generated vehicle PNGs in `vehicles/`.

## Integration
1. Copy the `src/` and `public/` folders into the matching locations in the existing web app, replacing the Car Racing module files.
2. Keep the host app's `baseApi`, `apiTags`, `game.types.ts`, auth setup, and Socket.IO lifecycle. `gamesApi.ts` imports the existing `baseApi` and `apiTags`.
3. Render `CarRacingGame` with a live `CarRacingViewState` and an `onPlaceBet` handler. The handler should call `usePlacePlayerGameBetMutation` and provide a fresh idempotency key for each new tap (reuse that key only for a retry of the same request).
4. The host must continue to supply the current round, options, plan, pool, bets, balance, recent results, settlement, and server time offset from REST + Socket.IO. Do not replace server state with local simulation.
5. Multiple vehicle bets are sent as separate valid `POST /games/CAR_RACING/bets` requests. The UI selects one vehicle at a time; the player can place another bet on another vehicle before betting closes. The server remains authoritative for round caps, balance, and payout.
6. Make sure the host app has a SPA fallback for `/games/car-racing` and passes the player access token using the WebView fragment contract described in `GAME_WEBVIEW_INTEGRATION.md`.

## Asset mapping
The backend's existing four option keys remain unchanged:
- `MOTORBIKE` -> `vehicles/bike.png`
- `SPORTS_CAR` -> `vehicles/sportscar.png`
- `JEEP` -> `vehicles/jeep.png`
- `SEDAN` -> `vehicles/familycar.png`

Additional generated assets (`supercar.png`, `truck.png`, `tractor.png`, `monstertruck.png`) are included for future backend-configured options. They are not exposed as playable options unless the backend returns those option keys and the game config enables them.

## Sound and fonts
- Vehicle/race sound is generated in-browser with the Web Audio API by `useCarRacingSound.ts`; no separate audio file is required. Browser audio must be unlocked by a user gesture.
- Countdown uses Google Fonts Tektur. This requires network access unless the font is self-hosted.
- The LIGHTON family is referenced as a host-provided font fallback. The LIGHTON font binary was not present in the uploaded source or previous asset package, so add its properly licensed `.woff2` file to the host app and register it globally if you want the exact LIGHTON face.

## Backend changes
No new backend endpoint is introduced. The copied API already loads `GET /games/{gameType}` and posts bets to `POST /games/{gameType}/bets` with `roundId`, `option`, `amount`, `idempotencyKey`, and optional `source`. Keep the existing backend and Socket.IO contract. Verify that the live `CAR_RACING` configuration returns the four option keys above and a race `plan` with `checkpoints` and per-option `progress`.
