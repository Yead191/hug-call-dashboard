# HugCall Games: Mobile WebView Integration

This guide is for the mobile app developer embedding the dashboard's public game screens in HugCall's mobile app WebView.

## 1. Public game URLs

Use the production web-app origin (the dashboard frontend deployment), not the API origin:

| Game | Slug | WebView path | Backend `gameType` |
|---|---|---|---|
| Car Racing | `car-racing` | `/games/car-racing` | `CAR_RACING` |
| Lucky Wheel | `lucky-wheel` | `/games/lucky-wheel` | `LUCKY_WHEEL` |
| Lucky 28 | `lucky-28` | `/games/lucky-28` | `LUCKY_28` |

Example format:

```text
https://<production-web-app-host>/games/car-racing#token=<encoded-player-access-token>
```

The route is public in the sense that it is outside the dashboard login/layout. It is **not** an anonymous game: a signed-in player's access token is required to fetch game state and place bets.

## 2. Pass the player's token securely

Pass the current HugCall player's **access token** in the URL fragment using the key `token`:

```text
#token=<encoded-player-access-token>
```

The web page reads this fragment on startup, uses the token as a Bearer token for game API and Socket.IO requests, and removes the fragment from the address bar after reading it. Use the fragment exactly as shown:

- Do use `#token=...`.
- Do **not** use `?token=...`, `?accessToken=...`, or a custom query parameter; the game page does not read those.
- Do not pass an admin/dashboard token. Use the authenticated mobile player's token (the backend's player roles are `USER` and `HOST`).
- Never print the complete URL/token to logs, analytics, crash reports, or support messages.
- Use HTTPS for the web app and WSS/HTTPS for the API in production. Do not disable TLS checks.

The page reads the token only when it mounts. The fragment is preferred over any existing browser storage session, which makes the intended player identity explicit in the WebView.

### Flutter example

Use the app's production web-app origin below. The origin should not include a path such as `/api/v1`.

```dart
const webAppOrigin = 'https://<production-web-app-host>';

String buildGameUrl(String gameSlug, String playerAccessToken) {
  const supportedSlugs = {'car-racing', 'lucky-wheel', 'lucky-28'};
  if (!supportedSlugs.contains(gameSlug)) {
    throw ArgumentError.value(gameSlug, 'gameSlug', 'Unsupported game');
  }

  final encodedToken = Uri.encodeComponent(playerAccessToken);
  return '$webAppOrigin/games/$gameSlug#token=$encodedToken';
}
```

Load the result in a JavaScript-enabled WebView:

```dart
final gameUrl = buildGameUrl('car-racing', currentPlayerAccessToken);

final controller = WebViewController()
  ..setJavaScriptMode(JavaScriptMode.unrestricted)
  ..loadRequest(Uri.parse(gameUrl));
```

Render it using `WebViewWidget(controller: controller)`. Adapt the same URL format to another mobile framework if needed. Keep top-level WebView navigation restricted to the trusted web-app host; do not allow arbitrary external pages to inherit the game session.

## 3. What the web page handles

The mobile app only needs to open the URL. The game page handles:

1. `GET <VITE_API_URL>/games/{gameType}` to load rules, round, balance, bets and recent results.
2. Socket.IO connection to the API origin, authenticated with the player's token.
3. Socket join/leave, heartbeat, round/pool/result events and reconnect handling.
4. `POST <VITE_API_URL>/games/{gameType}/bets` when the player places a bet, including a fresh idempotency key.
5. Updating the game UI and showing API/connection errors.

Do not open a second game socket or submit bets from native code for this WebView flow. The browser page already owns this lifecycle. The live connection indicator in the game screen shows whether the WebSocket is connected or reconnecting.

The frontend deployment must serve the React app for direct requests to `/games/{gameSlug}` (SPA history fallback). The API deployment must accept the web-app origin for HTTPS requests and Socket.IO/WebSocket upgrades. In production, the socket connects to the origin of `VITE_API_URL` (for example `https://api.example.com` when `VITE_API_URL` is `https://api.example.com/api/v1`).

## 4. WebView lifecycle and errors

- Open the WebView only after the player is authenticated and a current access token is available.
- If the player logs out, close the game WebView.
- The game endpoints do not use the dashboard's automatic 401 refresh flow. If the access token expires or is revoked, close/recreate or reload the WebView with a fresh player token.
- On app resume, let the page's Socket.IO reconnect and rejoin behavior run. If the operating system has destroyed the WebView, recreate it with a fresh URL/token.
- Handle the native back action by closing the game view and returning to the app. Avoid leaving the user on a blank or unrelated browser history entry.
- A missing token, unsupported slug, disabled game, blocked player, or API/network failure is reported by the game page. A valid player token and an enabled game are required for play.
- JavaScript is required. Do not load the game from `file://` or `loadData`; load the HTTPS app URL directly.

## 5. Current integration boundaries

- There is no JavaScript bridge or `postMessage` callback contract from the game page to the native app. Balance, bet state and results are rendered inside the WebView. If native screens need game-result callbacks, define and implement a separate explicit bridge before relying on one.
- Bets currently use the source `{ type: "OTHER", id: "WEBVIEW" }`. Opening a game from a party room or live session is not currently attributed to that source by this WebView integration. Do not assume the app can set the bet source through URL parameters.
- Player access is still enforced by the backend. Hiding or disabling a native button is not a security control.

## 6. Release checklist

- [ ] Use the deployed web-app origin and one of the three exact slugs above.
- [ ] Pass a fresh player access token as `#token=<encoded-token>`; never put it in the query string.
- [ ] Confirm the fragment disappears after the game page starts and never log the token-bearing URL.
- [ ] Verify the API and Socket.IO origins are reachable over HTTPS/WSS from Android and iOS.
- [ ] Confirm the game is enabled in the admin dashboard before testing.
- [ ] Test an active round, a bet, balance/result updates, background/resume reconnect, expired token, blocked user, and disabled game.
- [ ] Close the WebView on logout and when leaving the game.
