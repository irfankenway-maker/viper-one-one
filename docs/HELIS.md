# The helicopters after the Apache

Models: `HELI` in `src/models/heli.js`, one entry each. `new Heli(await loadHeli('mi24', half))` gives the same object as for `'apache'`: `pose()`, `carry()`, `hurt()`, `night()`, `lamps`, `spec`.
Cockpits: `Cockpit24` in `src/models/cockpit24.js`, built on `Cockpit64` and with the same outside, so it goes into `CABS` in `main.js` like the others.
Bench: `heli.html?id=mi24`; pictures with `ID=mi24 node scripts/heli.mjs out.png '{"cam":[-9,2,-13]}'`, of a cockpit alone with `'{"who":24}'`, of a cockpit in the game with `PIT=24 node scripts/pit64.mjs outdir a:0:0`.

## Mi-24 (`mi24`)
- Stations are counted like the Apache's, so ammunition code need not change: `agm` 8 tubes at the wing tips, `aam` 4 on the outer pylons, `rkt` 2 pods on the inner ones.
- `h.want.doors` 0 to 1, or `[right, left]`; `h.want.gear` 0 folded, 1 down. `pose()` moves both at 1.3 s for the whole way. Doors and wheels cost no draw call while shut and folded, one each otherwise.
- `spec.cabin`: `door` is where soldiers climb in on either side, `floor` its height, `seats` eight places on the bench, all in the model's own metres. `spec.ground` is the height of the ground under it when it stands on its wheels.
- The real one has no turning sight on the nose, so there are no `tads`. The rotor turns the other way than the Apache's.
- Cockpit: speed in km/h, height in metres, labels in Russian. The map, the weapon windows, the threat lamps and the warning lamps read the same `S` as the Apache's screens (`S.arms`, `c.targets`, `c.shots`, `c.warn`, `c.hp`). Instrument lighting is red at night. Places of the dials: `src/models/pit24.json`, read by the model maker and by the game.

## AH-1Z Viper (`ah1z`)
- `Cockpit1z` in `src/models/cockpit1z.js`; bench `ID=ah1z`, `'{"who":"1z"}'`, `PIT=1z`.
- Stations counted like the Apache's: `agm` 8 on the outer pylons, `aam` 4 at the wing tips, `rkt` 2 pods on the inner pylons. The real one carries one Sidewinder at each tip; here there are two, one over and one under the rail, so that the count of four stays.
- `tads` is the ball on the nose; it turns with `aim()` like the Apache's. No doors or wheels that move; `spec.ground` is the height on its skids.
- Two wide screens (424 by 318) and a small square one, drawn as often as the Apache's and with about as many pixels.

## Making them again
`PY=python3 bash tools/mi24.sh dir` (with the `bpy` package) or `BLENDER=path bash tools/mi24.sh dir`; the cockpit with `tools/pit24.sh`; `ah1z.sh` and `pit1z.sh` in the same way.
The AH-1Z follows published dimensions (length, rotor, height); the shapes between them are judged by eye.
Measurements of the Mi-24 were checked against published ones and a free model of FlightGear; no shape or picture was taken over.
