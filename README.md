# Viper One-One, stage 1: first look
Run: `npm install`, then `npm run dev`, and open http://localhost:5311
Build: `npm run build` (writes `dist/`).
Checks: `node scripts/check.mjs OUT`, `node scripts/sortie.mjs`, `node scripts/cost.mjs`, pictures: `scripts/shots.sh OUT` (the dev server must be running; all of them are hidden and silent).
## Licences
Sky photograph and surface textures: CC0 (Poly Haven). Jet, tanks, city, effects and sounds: made for this game in code or by Blender scripts in `tools/`. Voices: Kokoro 82M, Apache 2.0. Fonts: Saira Condensed, Saira Stencil One, SIL OFL. three.js: MIT.
## Singapore map data
`public/sg/map.bin` and `public/sg/ground.webp` are derived databases made by the scripts in `tools/singapore/` and are available under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Sources: (c) OpenStreetMap contributors (ODbL) through the Overture Maps Foundation; Google Open Buildings (CC BY 4.0); Microsoft building footprints (ODbL); Esri Community Maps (CC BY 4.0); produced using Copernicus WorldDEM-30 (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA, all rights reserved; Mapzen terrain tiles; ESA WorldCover 2021 (CC BY 4.0); contains modified Copernicus Sentinel data. The origin of the map is the middle of Marina Bay, one unit is one metre, x points east and z south (UTM 48N). The landmarks are made by hand in `src/world/sg_marks.js`. Tests: `scripts/sgview.mjs` (pictures), `scripts/field.mjs singapore`, `scripts/resume.mjs`.
## Next stages plug in here
Maps: `src/world/layout.js`. Fights: `src/game/mission.js` (plan). Weapons, enemies: `src/game/combat.js`. Radio: `src/data/lines.js`.
## Steam Deck
`deck/` wraps the built game in one window (Electron, one AppImage). Every push to `main` builds it, starts it, flies it and lets it update itself; when the version is new, the workflow publishes a release. Raise the version in `package.json`, `package-lock.json`, `deck/package.json` and `deck/package-lock.json` together. Steam pictures and icons: `node scripts/steam.mjs` with the dev server running.
