// Puts the place together: land, city, bridge, sea, light.
import * as THREE from 'three'; import { U, SUN } from '../gfx/common.js'; import { Sky } from '../gfx/sky.js'; import { SunShadow } from '../gfx/pipeline.js'; import { Water } from '../gfx/water.js'; import { chunk } from '../gfx/lod.js'; import { buildCity, facade, loadTiles, Bag } from './city.js'; import { LAND, useLand } from './layout.js'; import { DESERT } from './desert_layout.js'; import { buildDesert } from './desert.js'; import { buildProps } from './props.js'; import { buildBase } from './base.js'; import { buildLandmarks } from './landmarks.js'; import { buildWar } from './war.js'; import { buildBeach } from './beach.js'; import { buildLights } from './lights.js'; import { buildGround, quayWalls, buildBridge } from './ground.js';
export const NIGHT = { value: .85 };
export async function buildWorld(renderer, { tile = 512, shadow = 4096 } = {}) {
  const scene = new THREE.Scene(), w = { scene }; w.sky = new Sky(scene); const sun = w.sun = new THREE.DirectionalLight(U.sunCol.value, 1); sun.position.copy(SUN); scene.add(sun, sun.target);
  const tiles = await loadTiles(['asphalt', 'concrete', 'wall', 'plaster', 'brick', 'roof', 'metal', 'paving', 'grass', 'forest', 'sand', 'rock'], tile), uni = { ...tiles, night: NIGHT }; w.tiles = tiles;
  // the land that is flown over is one group. Going to another one takes it away with everything on the card and builds the new one; sky, sea, shadow, textures and shaders are shared and stay
  const mat = w.mat = facade(uni); let land = null; w.water = new Water(scene, new THREE.DataTexture(new Uint8Array(4), 1, 1)); w.shadow = new SunShadow(shadow, U.sunMap, U.sunMat); w.map = null;
  w.aimShadow = () => { const q = LAND?.box || [-3850, -3000, 3300, 3000, 330], b = new THREE.Box3(new THREE.Vector3(q[0], 0, q[1]), new THREE.Vector3(q[2], q[4], q[3])), P = w.base?.R?.pad; if (P) { b.expandByPoint(new THREE.Vector3(P.x0 - 120, 0, P.z0 - 120)); b.expandByPoint(new THREE.Vector3(P.x1 + 120, P.h + 60, P.z1 + 120)); } U.sunTexel.value = w.shadow.aim(b); };
  w.bakeShadow = () => { const hide = [w.water.mesh, w.sky.mesh, w.city.clutter].filter((o) => o.visible); for (const o of hide) o.visible = false; w.props.shadowMode(true); scene.traverse((o) => { if (o.userData.noShadow && o.visible) { o.visible = false; hide.push(o); } }); w.shadow.draw(renderer, scene); for (const o of hide) o.visible = true; w.props.shadowMode(false); };   /* day.js draws it, once for every time of day */
  const city = (to) => { w.city = buildCity(to, mat); w.ground = buildGround(to, tiles, NIGHT); const bag = new Bag(32768); w.bridge = buildBridge(to, bag, tiles, NIGHT, mat); quayWalls(bag); buildBeach(to, tiles); w.landmarks = buildLandmarks(to, mat); w.props = buildProps(to, bag, mat, NIGHT); const st = bag.mesh(mat); st.name = 'structures'; to.add(w.structures = chunk(st)); };
  w.go = (id = 'city') => {
    if (id === w.map) return false; w.base?.set(null); w.war?.leave(); if (land) { scene.remove(land); land.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const t of w.ground.free || []) t.dispose(); w.ground.coast.dispose(); }
    w.chart = w.glow = null; w.map = id; useLand(id === 'desert' ? DESERT : null); land = new THREE.Group(); land.name = 'land'; land.matrixAutoUpdate = false; if (LAND) buildDesert(land, w, uni, NIGHT); else city(land); chunk(w.ground.mesh); w.water.over(LAND ? null : w.ground.coast);
    const war = w.war = buildWar(land, w.props.life, w), pu = w.props.update; w.rubble = land.getObjectByName('rubble'); w.update = war.update;     // fires and falling debris: called on every step while flying, o = { cam, fl, c, fx, audio }
    w.damage = war.damage;                     // an explosion at p: power 1 is a missile, 3 a bomb. Marks the nearest house, for the whole sortie
    w.repair = war.repair;                     // a new sortie: the city as it was
    w.props.update = (cam, t, scale) => { w.props.life.now = t; war.flush(); pu(cam, t, scale); }; const k = w.lights?.dark || 0; w.lights = buildLights(land, w); w.lights.on(k); scene.add(land); if (w.base) { w.aimShadow(); w.bakeShadow(); } return true;
  };
  w.go('city'); w.aimShadow(); w.base = buildBase(scene, w);
  return w;
}
