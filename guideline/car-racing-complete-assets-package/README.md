# Car Racing – Complete Game & Assets Package

## Package contents

- `standalone-game/index.html` – playable standalone Car Racing game preview (open this file in a modern browser).
- `assets/vehicles/` – all 8 vehicle PNG assets: bike, sportscar, familycar, jeep, truck, supercar, tractor, monstertruck.
- `react-integration-source/car-racing-copy/` – React game integration source package, including UI components, styles, game API integration module, tests, and its original public game assets plus the generated vehicle assets.

## Notes

- The standalone HTML contains its own embedded game implementation and visual/audio behavior.
- The React source is an integration module intended to be copied into the host React app; it is not a complete standalone React project and requires the host app's API base, authentication, routing, and socket setup.
- Backend source code is not included in this package.
