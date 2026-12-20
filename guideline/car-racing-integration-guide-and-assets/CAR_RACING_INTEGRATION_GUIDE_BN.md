# Car Racing Game UI & Asset Integration Guide

এই ডকুমেন্টটি তৈরি করা হয়েছে সর্বশেষ **Car Racing – Clean Track & Vehicle Sounds** HTML implementation দেখে। উদ্দেশ্য হলো এই UI, vehicle artwork, 3D race scene, countdown, result screen এবং sound logic তোমার আগে থেকে থাকা Car Racing feature/module-এর মধ্যে integrate করা। এটি নতুন করে সম্পূর্ণ game বানানোর নির্দেশনা নয়—existing game-এর architecture, navigation, wallet/API ও backend logic অক্ষত রেখে UI/visual/audio অংশ transplant করতে হবে।

> **Source reference:** `car-racing-track-clean-vehicle-sounds.html` (সর্বশেষ preview source)। নিচে দেওয়া function/ID নামগুলো এই source-এর সঙ্গে মেলে। Existing app-এর naming আলাদা হলে সরাসরি replace না করে mapping করতে হবে।

---

## 1. Integration-এর আগে যা রাখতে হবে

Existing game থেকে এগুলো preserve করো:

- Game open/close navigation এবং modal বা bottom-sheet lifecycle
- Wallet/balance source of truth এবং deposit/top-up flow
- Bet placement API, bet validation, transaction history API
- Server-authoritative winner/result flow (যদি backend থাকে)
- User/session/auth context
- Existing analytics, error handling এবং app state management

এই preview-এর demo state, sample balance, sample player count, local winner picker বা local transaction array production-এ backend-এর বিকল্প নয়। Production integration-এ API result-ই authoritative হবে।

### Runtime dependencies

Source HTML-এ ব্যবহৃত external dependencies:

| Dependency | ব্যবহারের জায়গা |
|---|---|
| Three.js `r128` | 3D track, vehicle meshes, lighting, camera, animation |
| Tailwind CDN | utility CSS classes |
| Google Fonts – Tektur | countdown text |
| LIGHTON font stylesheet (`fonts.cdnfonts.com`) | পুরো app-এর UI typography |
| Browser Web Audio API | click/tick/bet/race/win/lose ও vehicle engine mix |

Production app-এ CDN-এর ওপর নির্ভর না করে সম্ভব হলে dependency package/bundle করে নাও। LIGHTON font-এর commercial-use license যাচাই করে licensed font file/self-hosting ব্যবহার করো। Font না লোড হলেও fallback sans-serif রাখতে হবে।

---

## 2. Vehicle image assets

আটটি transparent PNG asset নিচের নামেই রাখা হয়েছে:

| Vehicle ID | Asset path |
|---|---|
| `bike` | `assets/vehicles/bike.png` |
| `supercar` | `assets/vehicles/supercar.png` |
| `sportscar` | `assets/vehicles/sportscar.png` |
| `jeep` | `assets/vehicles/jeep.png` |
| `familycar` | `assets/vehicles/familycar.png` |
| `tractor` | `assets/vehicles/tractor.png` |
| `monstertruck` | `assets/vehicles/monstertruck.png` |
| `truck` | `assets/vehicles/truck.png` |

PNG-গুলো RGBA transparent image; image-গুলোকে CSS `object-fit: contain` দিয়ে দেখাবে। File name এবং ID mapping একদম একই রাখবে, অথবা নিজের asset manager-এ একই ID→URL map তৈরি করবে।

### Recommended asset mapping

```js
const VEHICLE_ASSETS = {
  bike: '/assets/vehicles/bike.png',
  supercar: '/assets/vehicles/supercar.png',
  sportscar: '/assets/vehicles/sportscar.png',
  jeep: '/assets/vehicles/jeep.png',
  familycar: '/assets/vehicles/familycar.png',
  tractor: '/assets/vehicles/tractor.png',
  monstertruck: '/assets/vehicles/monstertruck.png',
  truck: '/assets/vehicles/truck.png'
};
```

যদি app-এর asset bundler static import ব্যবহার করে, তাহলে path-এর বদলে imported URL বসাবে। Image load failure হলে fallback image/vehicle label দেখাবে।

---

## 3. Recommended folder placement

তোমার existing project-এর naming অনুসারে path adjust করো। উদাহরণ:

```text
src/
  features/
    car-racing/
      components/
        CarRacingShell.*
        BettingStage.*
        VehicleCard.*
        RacingStage.*
        ResultOverlay.*
        RecentHistory.*
      three/
        createRaceScene.*
        buildVehicleMesh.*
        camera.*
      audio/
        SoundFX.*
      data/
        vehicles.*
      styles/
        car-racing.css
      assets/
        vehicles/
          bike.png
          supercar.png
          sportscar.png
          jeep.png
          familycar.png
          tractor.png
          monstertruck.png
          truck.png
```

Existing project structure আলাদা হলে নতুন duplicate module না বানিয়ে তোমার বর্তমান Car Racing feature-এর ভিতরে matching files/sections update করো।

---

## 4. Vehicle configuration – single source of truth

Source-এ `VEHICLES` array-তে আটটি vehicle config আছে। প্রত্যেক object-এ এই fields ব্যবহৃত হয়েছে:

- `id`, `name`, `subtitle`, `initial`
- `multiplier`, `weight`, `poolBase`
- `colorHex`, `accentHex`, `stripeHex`, `rimHex`, `cssColor`
- `bodyType`

`id` হলো সবচেয়ে গুরুত্বপূর্ণ key। Bet, recent history, image lookup, 3D model type এবং engine sound profile—সবখানেই একই ID ব্যবহার করতে হবে। একই vehicle-এর জন্য একাধিক আলাদা ID তৈরি কোরো না।

Source vehicle IDs: `bike`, `supercar`, `sportscar`, `jeep`, `familycar`, `tractor`, `monstertruck`, `truck`.

`bodyType` values: `bike`, `supercar`, `sportscar`, `jeep`, `familycar`, `tractor`, `monster`, `truck`। Monster Truck-এর `bodyType` হলো `monster`—এটি `monstertruck` asset ID-এর সঙ্গে গুলিয়ে ফেলবে না।

---

## 5. Mobile bottom-sheet layout

Source UI-তে মূল wrapper-এর ID `appShell` এবং class `.game-shell`। এটি viewport-এর নিচে fixed থাকে, width 100%, max-width 480px, height প্রায় `75dvh`, `overflow: hidden`, top rounded corners।

মূল layout IDs:

- `appShell` – bottom-sheet shell
- `bettingStage` – betting screen
- `vehicleGrid` – active 4 vehicle cards
- `racingStage` – 3D race screen
- `webglWrapper` – Three.js viewport wrapper
- `threeRaceCanvas` – WebGL canvas
- `resultOverlay` – win/lose result layer
- `recentHistoryBar` – recent vehicle image strip

### CSS integration notes

- `.game-shell`-এ `height: 75dvh` এবং `max-height: 75dvh` রাখো।
- `overflow: hidden` বজায় রাখো; shell-এর ভিতরে page scroll যেন না আসে।
- `min-height: 0` দিতে হবে flex child-গুলোতে, না হলে mobile viewport-এ content overflow হতে পারে।
- `#racingStage`-এর height source-এ `min(47dvh, 430px)`; তোমার bottom sheet-এর actual space অনুযায়ী adjust করো।
- Safe area-এর জন্য footer-এ `env(safe-area-inset-bottom)` বিবেচনা করো।
- Parent app যদি নিজেই bottom-sheet height/drag handle নিয়ন্ত্রণ করে, `.game-shell`-এর fixed positioning/transform বাদ দিয়ে parent sheet-এর content হিসেবে mount করো। একই সঙ্গে nested scroll এড়িয়ে চলো।

---

## 6. Betting stage এবং 4-of-8 vehicle rotation

Source functions:

- `getActiveFourVehicles()`
- `getNewlyEnteredVehicleId()`
- `renderVehicleGrid()`
- `enterBettingPhase()`
- `advanceToNextRound()`

`getActiveFourVehicles()` `shuffleCursor` থেকে শুরু করে `VEHICLES` list-এর পরপর চারটি item দেয়। প্রতি round-এ `shuffleCursor` এক ধাপ এগোয়; ফলে ৮টির মধ্যে একসঙ্গে ৪টি vehicle দেখা যায় এবং পরের round-এ rolling 1-by-1 rotation হয়।

```js
function getActiveFourVehicles() {
  const active = [];
  for (let i = 0; i < 4; i++) {
    active.push(VEHICLES[(state.shuffleCursor + i) % VEHICLES.length]);
  }
  return active;
}
```

Betting countdown source-এ ৩০ seconds। `enterBettingPhase()` phase reset করে, active bets reset করে, timer `30` করে এবং vehicle grid render করে। Countdown interval প্রতি second-এ timer কমায়; zero হলে race phase শুরু করে।

### Multiple bet behavior

Source state-এ `activeBets` array আছে। প্রতি active vehicle-এ একটি bet রাখা যায়; একই vehicle-এ একই round-এ দ্বিতীয় bet block করা হয়। সর্বোচ্চ চারটি active vehicle-এ bet করা যায়। Bet object shape:

```js
{
  vehicleId: 'bike',
  amount: 2000,
  multiplier: 4.5
}
```

Bet submit handler-এর কাজ:

1. Phase `BETTING` কিনা যাচাই
2. Selected vehicle আছে কিনা যাচাই
3. একই vehicle-এ আগে bet করা হয়েছে কিনা যাচাই
4. সর্বোচ্চ ৪টি bet অতিক্রম করছে কিনা যাচাই
5. Wallet balance যথেষ্ট কিনা যাচাই
6. Bet create করে `activeBets`-এ যোগ
7. Wallet/UI update

**Production-এ:** amount, balance এবং bet acceptance backend-এ validate করবে। Client state-কে wallet বা bet-এর authoritative source হিসেবে ব্যবহার করবে না। Backend সফল হলে server response দিয়ে UI update করবে।

---

## 7. Three.js racing track এবং vehicle model

Source-এ `initThreeRaceScene()` Three.js renderer, scene, camera, ambient/hemi/directional lighting এবং track তৈরি করে। `build3DVehicleMesh(vehicle)` procedural 3D vehicle geometry বানায়। এখানে 3D model PNG image নয়; wheel, body, glass, lights, trim ইত্যাদি Three.js mesh দিয়ে তৈরি।

গুরুত্বপূর্ণ functions:

- `createWheelMesh(...)` – wheel geometry
- `build3DVehicleMesh(v)` – vehicle-specific 3D model
- `initThreeRaceScene()` – renderer/scene/track/stadium setup
- `frameFullRaceTrack()` – start থেকে finish পর্যন্ত camera framing
- `resizeThreeViewport()` – responsive renderer/camera resize
- `setup3DRaceLineup()` – active 4 vehicle-কে চার lane-এ বসায়
- `animate3D()` – race movement, wheel rotation, engine rev, particles ও render loop

Track X-axis বরাবর চলে। চারটি lane-এর Z positions source-এ `[-4.2, -1.4, 1.4, 4.2]`। Race start position `x = 15`, finish position `x = -18`। Camera helper viewport aspect ratio অনুযায়ী full start-to-finish view calculate করে।

### Track design features in source

- Four-lane asphalt road
- Dashed lane dividers
- Red/white rumble curbs
- Finish gateway/checkered finish line
- Stadium-side audience/stands, boundary এবং lighting elements
- Day/Night theme switch
- Exhaust/dust particle effects

Source-এ `raceRenderer.shadowMap.enabled = false`; vehicle ground shadow intentionally disabled। Existing app-এ Three.js scene already থাকলে duplicate renderer/canvas তৈরি করবে না। Existing scene lifecycle-এর সঙ্গে এই objects integrate করবে এবং component unmount হলে geometry/material/texture dispose করবে।

### Selected vehicle ring

Race scene-এ user যে vehicle-এ bet করেছে, তার জন্য 3D selection ring visible হয়। Source `setup3DRaceLineup()`-এ `state.activeBets.some(...)` দিয়ে selected vehicle নির্ধারণ করে। Floating labels/extra text ব্যবহার করা হয় না; bet indicator হিসেবে ring-টাই থাকে।

---

## 8. Countdown and fonts

Source HTML-এ:

- পুরো UI: `font-family: 'LIGHTON', sans-serif`
- Countdown: `font-family: 'Tektur', sans-serif`
- Countdown duration: 30 seconds
- First 20 seconds: plain countdown mode (current latest version-এ Neon/Fire decorative effects সরানো হয়েছে)
- Last 10 seconds: একই plain Tektur countdown; Neon Glow এবং Fire effect নেই

Font stylesheets source HTML-এর `<head>`-এ রয়েছে। React/Native/WebView app-এ font global CSS বা font-face registration অনুযায়ী যুক্ত করো। Font file/app bundle available না হলে fallback font দেখাবে।

---

## 9. Vehicle engine sounds and all game sound effects

**এই implementation-এ আলাদা MP3/WAV engine sound asset নেই।** Vehicle sound এবং UI sound browser-এর Web Audio API দিয়ে real-time synthesized oscillator/filter/gain node থেকে তৈরি হয়। তাই আলাদা sound file copy করার দরকার নেই।

Source class: `SoundFX`। Main methods:

| Method | কখন বাজে |
|---|---|
| `click()` | UI click |
| `betPlaced()` | successful bet |
| `tick(urgent)` | countdown tick; শেষ ১০ সেকেন্ড urgent tone |
| `raceStart()` | race শুরু |
| `win()` | winning result |
| `lose()` | losing result |
| `startVehicleMix(racers)` | active 4 vehicle-এর engine layer চালু |
| `updateVehicleMix(progress)` | race progress অনুযায়ী engine pitch বাড়ায় |
| `stopVehicleMix()` | result phase-এ engine layer বন্ধ |

### Vehicle sound identity mapping

`startVehicleMix()`-এর `profiles` map-এ vehicle `bodyType` অনুযায়ী base frequency এবং oscillator waveform আছে:

```js
const profiles = {
  bike: [118, 'sawtooth'],
  supercar: [72, 'sawtooth'],
  sportscar: [86, 'square'],
  jeep: [58, 'triangle'],
  familycar: [64, 'triangle'],
  tractor: [42, 'square'],
  monster: [48, 'sawtooth'],
  truck: [38, 'triangle']
};
```

প্রতিটি active racer-এর জন্য oscillator + overtone + low-pass filter + gain node তৈরি হয়। Gain কম রাখা হয়েছে, যাতে চারটি sound layer একসঙ্গে বাজলেও অতিরিক্ত loud না হয়। Race progress বাড়লে `updateVehicleMix()` frequency/pitch ধীরে বাড়ায়। Race end-এ `stopVehicleMix()` fade করে oscillator stop করে।

### Browser audio policy

- Browser সাধারণত user gesture-এর আগে audio autoplay block করে। Sound toggle বা first user interaction-এ `AudioContext.resume()` করতে হবে।
- `btnSound` toggle থেকে `state.soundEnabled` update হবে। Sound disabled হলে নতুন tone/engine mix চালু হবে না।
- Component unmount/game close হলে engine nodes stop করবে এবং প্রয়োজন হলে AudioContext close করবে।
- Mobile browser-এ low volume/mix পরীক্ষা করো; চারটি layer-এর combined gain clipping যেন না হয়।
- Native app wrapper হলে WebView audio policy এবং app mute state-ও sync করতে হবে।

---

## 10. Race lifecycle and result screen

Source state phase values:

- `BETTING`
- `RACING`
- `RESULT`

Flow:

1. `enterBettingPhase()` – ৩০s betting window, ৪ vehicle card, activeBets reset
2. Countdown reaches zero → `enterRacingPhase()`
3. `enterRacingPhase()` – 4 vehicle lineup create, winner select, race start sound, engine mix start, racing stage show
4. `animate3D()` – `raceDuration` (source: 8.5 seconds) অনুযায়ী vehicle movement update
5. `enterResultPhase()` – engine mix stop, winner image set, recent history update, bets/payout calculate, result overlay show
6. Result duration source: 4.5 seconds
7. `advanceToNextRound()` – round number increment, `shuffleCursor` এক ধাপ এগোয়, Day/Night toggle, next betting phase

### Result calculation

Source-এ একাধিক bet support আছে। প্রত্যেক bet-এর `vehicleId` winner-এর ID-এর সঙ্গে compare হয়। Winning bet-এর payout:

```js
const payout = didWin
  ? Math.round(bet.amount * winner.multiplier)
  : 0;
```

যদি কোনো bet win করে, win title এবং payout details দেখায়। কোনো bet না জিতলে lose state দেখায়। Result UI-এর winner vehicle image `VEHICLE_ASSETS[winner.id]` থেকে আসে। Recent history-তে winner initial store করা হয় এবং `renderRecentBar()` ওই initial থেকে vehicle ID resolve করে small PNG image দেখায়।

**Production note:** winner অবশ্যই server/API থেকে আসবে। Client-side `pickWeightedWinner()` demo logic-কে real-money/production result decision হিসেবে ব্যবহার কোরো না। Server payout/transaction record return করবে; client শুধু display করবে।

---

## 11. Recent history image strip

Source function: `renderRecentBar()`। `state.recentWinners`-এর latest results থেকে vehicle initial lookup করে `VEHICLE_ASSETS[vehicle.id]` image render করে। CSS class `recent-vehicle-chip` এবং latest item-এর জন্য `recent-vehicle-latest` ব্যবহৃত হয়।

তোমার app-এ recent data যদি API থেকে vehicle ID দেয়, initial দিয়ে lookup না করে সরাসরি vehicle ID ব্যবহার করাই ভালো। Image small রাখবে, `object-fit: contain` এবং fixed chip dimensions ব্যবহার করবে।

---

## 12. Existing app-এ integrate করার suggested sequence

একবারে পুরো feature replace না করে নিচের ধাপে করো:

1. **Inspect current feature:** Existing Car Racing screen/component, bet API, wallet API, game result API, route/navigation এবং WebView/bottom-sheet container identify করো।
2. **Copy assets:** আটটি PNG project-এর vehicle assets directory-তে রাখো; import/URL mapping তৈরি করো।
3. **Map vehicle config:** Existing vehicle IDs-এর সঙ্গে এই আটটি ID মিলাও। API IDs আলাদা হলে explicit mapping function রাখো।
4. **Integrate visual shell:** Header, recent strip, betting stage, vehicle grid, footer এবং result overlay existing screen-এর মধ্যে বসাও। Existing navigation/state remove করবে না।
5. **Integrate betting state:** `activeBets`-এর UI behavior রাখো, কিন্তু bet submit/response তোমার existing API দিয়ে করো।
6. **Integrate Three.js scene:** Existing race canvas/renderer থাকলে সেটাই reuse করো। `initThreeRaceScene`, `build3DVehicleMesh`, `setup3DRaceLineup`, `animate3D`-এর geometry/visual behavior transplant করো; duplicate animation loop চালাবে না।
7. **Integrate sound:** `SoundFX`-কে আলাদা module/service করো। Race start-এ `startVehicleMix(activeRacers)`, animation-এ `updateVehicleMix(progress)`, result/close/unmount-এ `stopVehicleMix()` call করো।
8. **Integrate results:** API winner ও payout data থেকে `ResultOverlay` populate করো। Local weighted winner/payout calculation production flow-এ ব্যবহার কোরো না।
9. **Integrate day/night:** Existing round/theme data অনুযায়ী circuit theme toggle করো। Source-এ প্রতি round-এ day/night alternate হয়।
10. **Test on devices:** 320px–480px mobile width, short/long viewport, Android WebView, iOS Safari/WebView এবং desktop browser-এ layout/resize/audio test করো।

---

## 13. API integration mapping checklist

এই preview file নিজে কোনো external backend API contract define করে না। তাই তোমার existing API-র endpoint/payload এখানে বানিয়ে দেওয়া হয়নি। তোমার project-এর API অনুযায়ী এই mapping complete করতে হবে:

| UI action/data | Existing app/API integration |
|---|---|
| Load wallet balance | Existing wallet/balance endpoint/store |
| Load active 4 vehicles | Existing game config/list source অথবা local 8-vehicle rotation policy |
| Submit bet | Existing bet placement endpoint |
| Confirm accepted bet | Server response → `activeBets` UI |
| Start race | Existing round/game state event |
| Winning vehicle | Server-authoritative result endpoint/event |
| Payout/win-loss | Server response; never trust client calculation |
| Recent results | Existing game history endpoint |
| Sound preference | Existing local/app settings if available |

---

## 14. QA checklist before merging

- [ ] Eight PNG assets load correctly and have transparent backgrounds.
- [ ] Betting screen displays exactly four active vehicles.
- [ ] Round rotation advances by one vehicle each round.
- [ ] A user can place one bet on each of the four active vehicles.
- [ ] Duplicate bet on the same vehicle is blocked.
- [ ] Insufficient balance is handled by backend response.
- [ ] Countdown starts at 30 and switches to race at zero.
- [ ] Countdown uses Tektur; app UI uses LIGHTON.
- [ ] Racing scene shows all four vehicles and selected-bet circle only.
- [ ] No floating player-name/extra vehicle labels appear on track.
- [ ] Track start, road, stadium surroundings and finish line remain visible after resize.
- [ ] Day and Night themes both render correctly.
- [ ] Vehicle engine mix identifies active vehicle types and is quiet enough.
- [ ] Engine mix stops when race ends, game closes or component unmounts.
- [ ] Sound toggle mutes both UI and engine sounds.
- [ ] Winner and loser result states display correctly for multiple bets.
- [ ] Recent strip uses small vehicle images.
- [ ] Result overlay timing and wallet updates match backend response.
- [ ] No duplicate Three.js renderer, requestAnimationFrame loop or AudioContext is created.
- [ ] WebGL context loss, asset loading failure and API error states are handled.

---

## 15. Important implementation notes

1. **Do not paste the full preview HTML into an existing app as a second page.** Extract the relevant CSS, markup, vehicle data, Three.js scene and audio service into the existing feature.
2. **Do not duplicate IDs.** If the current screen already has a `canvas`, wallet display or result overlay, reuse/map it.
3. **Avoid two game timers.** Existing backend/round timer and this preview's `setInterval` must not run independently. Keep one authoritative timer/state flow.
4. **Avoid two animation loops.** Only one Three.js `requestAnimationFrame` loop should render the race scene.
5. **Clean up resources.** Dispose Three.js geometries, materials, textures, renderer and audio nodes when the screen is destroyed.
6. **Keep API logic separate from visuals.** UI may optimistically show selection, but accepted bets and payouts must follow server response.
7. **Fonts:** LIGHTON/Tektur are stylesheet-loaded in this HTML; package or host licensed font files according to your app's licensing and build rules.
8. **Vehicle images are separate PNGs.** The standalone preview HTML also embeds them as base64 in `VEHICLE_ASSETS`; when integrating into your project, external PNG files are easier to maintain and cache.

---

## 16. Reference source functions and IDs

### Main functions

- `getActiveFourVehicles()`
- `getNewlyEnteredVehicleId()`
- `SoundFX` (`startVehicleMix`, `updateVehicleMix`, `stopVehicleMix`)
- `createWheelMesh()`
- `build3DVehicleMesh()`
- `initThreeRaceScene()`
- `frameFullRaceTrack()`
- `resizeThreeViewport()`
- `renderRecentBar()`
- `renderVehicleGrid()`
- `updateWalletAndControls()`
- `pickWeightedWinner()` (**demo only; replace with server result**)
- `setup3DRaceLineup()`
- `enterBettingPhase()`
- `enterRacingPhase()`
- `enterResultPhase()`
- `advanceToNextRound()`
- `animate3D()`

### Main DOM IDs

`appShell`, `recentHistoryBar`, `bettingStage`, `betTimerText`, `betTimerWrap`, `vehicleGrid`, `racingStage`, `raceTimerText`, `webglWrapper`, `threeRaceCanvas`, `floatingLabelsLayer`, `raceRacerLegend`, `resultOverlay`, `winnerVehicleImage`, `resultDetails`, `balanceDisplay`, `btnBetNow`, `btnSound`.

---

**শেষ কথা:** এই guide-এ source preview-তে বাস্তবে থাকা structure ও behavior বর্ণনা করা হয়েছে। তোমার existing app-এর exact API endpoints, framework-specific component names, authentication state বা backend event schema source HTML-এ নেই—সেগুলো তোমার project-এর existing implementation অনুযায়ী map করতে হবে।
