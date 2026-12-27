# Viper One-One, stage 1: first look
Run: `npm install`, then `npm run dev`, and open http://localhost:5311
Build: `npm run build` (writes `dist/`).
Checks: `node scripts/check.mjs OUT`, `node scripts/sortie.mjs`, `node scripts/cost.mjs`, pictures: `scripts/shots.sh OUT` (the dev server must be running; all of them are hidden and silent).
## Licences
Sky photograph and surface textures: CC0 (Poly Haven). Jet, tanks, city, effects and sounds: made for this game in code or by Blender scripts in `tools/`. Voices: Kokoro 82M, Apache 2.0. Fonts: Saira Condensed, Saira Stencil One, SIL OFL. three.js: MIT.
## Next stages plug in here
Maps: `src/world/layout.js`. Fights: `src/game/mission.js` (plan). Weapons, enemies: `src/game/combat.js`. Radio: `src/data/lines.js`.
## Steam Deck
`deck/` wraps the built game in one window (Electron, one AppImage). Every push to `main` builds it, starts it, flies it and lets it update itself; when the version is new, the workflow publishes a release. Raise the version in `package.json`, `package-lock.json`, `deck/package.json` and `deck/package-lock.json` together. Steam pictures and icons: `node scripts/steam.mjs` with the dev server running.
