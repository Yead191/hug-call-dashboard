# Prompt: build the Games section of the HugCall admin dashboard

You are working in the HugCall **admin dashboard** repo (deployed at hug-call-dashboard.vercel.app). Add a complete **Games** section for the round-based betting games. The first game is Car Racing (`gameType = "CAR_RACING"`). The backend is finished; build only the UI and its API calls.

## Before you write code

1. Read `docs/games/DASHBOARD.md` in the backend repo (copy it into this repo if it is not here). It is the source of truth for every endpoint, request body, response shape, field rule and error. Swagger: `{API}/docs`, tag **Games**.
2. Explore this repo and follow its existing setup exactly:
   - framework and router;
   - UI kit and styling, tables, forms, dialogs and toasts;
   - data fetching (API client, auth header or cookies, base URL env var);
   - layout and sidebar;
   - role handling.

   Reuse the existing API client and auth: the backend accepts `Authorization: Bearer <token>`. Do not add a new UI library or state manager unless the repo has none.
3. Look at how an existing admin section (for example Gifts or Users) is built, and copy its structure and naming.

## What to build

Add a sidebar item **Games**. Every route is guarded for `SUPER_ADMIN` and `SUB_ADMIN`. The game type is in the URL (`/games/:gameType/...`), so more games can be added without code changes.

1. **Games list**, using `GET /api/v1/games/admin/configs`.
   - One card per game: name, On/Off badge, bet limits, timings, `version`, `updatedAt`.
   - RTP chip per option: ≤ 97% green, 97–100% amber.
   - Links to Settings, Reports and Rounds.

2. **Settings**, using `GET` then `PATCH /api/v1/games/admin/:gameType/config`.
   - **On/Off switch.** Show a confirm dialog before turning it off: *"New bets stop now. The current round still finishes and pays out."*
   - **Bet limits:** minBet, maxBet, defaultBet, betStep, maxBetPerRound. Whole numbers, with `minBet ≤ defaultBet ≤ maxBet ≤ maxBetPerRound`.
   - **Timings in seconds:** betting 5–60, running 3–30, result 2–15.
   - **Options table** with add, remove, enable and reorder:
     - columns: key, name, color picker (`#RRGGBB`), image URL, multiplier (1.01–1000, at most 2 decimals), weight (integer 1–1,000,000), enabled, sortOrder;
     - `key` is UPPER_SNAKE_CASE (2–32 characters) and **read-only for rows that already exist** (retire a vehicle by disabling it, never rename it);
     - 2–8 options, at least 2 enabled, unique keys.
   - **Live maths per row:**
     - chance % = weight ÷ sum of enabled weights;
     - RTP % = multiplier × chance;
     - house edge % = 100 − RTP.

     If any RTP is above 100%, mark the row red and disable Save.
   - `options` is sent as the whole list. Send only the fields that changed.
   - **Save flow:** a confirm dialog showing a before/after diff, then the toast *"Saved. Applies from the next round."*
   - **Errors:**
     - `GAME_RTP_TOO_HIGH`: highlight the options listed in `data.options`;
     - `VALIDATION_ERROR`: put each message next to its field (use `errorMessages[].path`);
     - `403`: show the error.
   - **`SUB_ADMIN`:** the page is read-only (Save hidden). Only `SUPER_ADMIN` may PATCH.

3. **Reports**, using `GET /api/v1/games/admin/:gameType/stats?from&to`.
   - Date range: Today, 7 days, 30 days, Custom. Send ISO dates.
   - KPI tiles: Total bet, Total payout, **House profit** (green or red), Actual RTP %, Rounds, Bets, Unique players.
   - Chart: wins per option (`winsByOption`) next to each option's configured chance from the config.
   - Tables: Top winners and Top losers (avatar, name, total bet, payout, net). Clicking a row opens Player history.
   - Amounts are coins (integers with thousands separators), **not currency**.

4. **Rounds**, using `GET /api/v1/games/admin/:gameType/rounds?page&limit&from&to`.
   - Paginated table: round no, start time, phase badge, winner (colored by option), total bet, total payout, house profit, players.
   - Auto-refresh every 5 s while on page 1.

5. **Round detail**, using `GET /api/v1/games/admin/:gameType/rounds/:roundId?page&limit`.
   - **Header:** phase, times, winner, totals, house profit.
   - **Pool per option:** amount and number of players.
   - **Fairness card:** `seedHash`, `serverSeed` (copy buttons), `verification.hashMatches` as a green tick or red cross, and `verification.winner`.
   - **Bets table** (paged): player, option, amount, multiplier, status, payout, source.

6. **Player game history**, using `GET /api/v1/games/admin/:gameType/bets?userId=&status=&from=&to=&page&limit`.
   - Reachable from Reports, Round detail and the existing user profile page (add a "Game history" tab or link there).
   - Filters: status, date range. A **Block from games** button opens the block dialog.

7. **Blocked players**, using `GET` and `POST /api/v1/games/admin/blocks` and `DELETE /api/v1/games/admin/blocks/:userId`.
   - Table: player, reason, blocked by, date, and an Unblock button with a confirm dialog.
   - Block dialog: user (search with the existing user picker if there is one) and reason (≤ 500 characters).

## Rules

- **Never do money maths that the server owns.** The dashboard only displays numbers, except the live chance/RTP preview in Settings.
- Show loading, empty and error states on every page. Use the existing patterns.
- Responses look like `{ success, message, data, pagination }`. Errors look like `{ success: false, message, errorType, errorMessages }`; show `message`.
- Do not change the backend. If something is missing, list it in your final message instead of working around it.
- Keep components small and typed (TypeScript if the repo uses it). Put the API calls in one `games` service or hooks file.

## Done when

- All 7 screens work against a running backend.
- Settings enforces every rule client-side, and server errors still show correctly.
- Role behavior is correct: a `SUB_ADMIN` cannot save settings.
- Lint and typecheck pass, plus the repo's tests if it has any.
- Your final message lists the files you changed and anything you could not finish.
