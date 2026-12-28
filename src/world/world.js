// Puts the place together: land, city, bridge, sea, light.
import * as THREE from 'three'; import { U, SUN } from '../gfx/common.js'; import { Sky } from '../gfx/sky.js'; import { SunShadow } from '../gfx/pipeline.js'; import { Water } from '../gfx/water.js'; import { chunk } from '../gfx/lod.js'; import { buildCity, loadTiles, Bag } from './city.js'; import { buildProps } from './props.js'; import { buildLandmarks } from './landmarks.js'; import { buildWar } from './war.js'; import { buildBeach } from './beach.js'; import { buildLights } from './lights.js'; import { buildGround, quayWalls, buildBridge } from './ground.js';
export const NIGHT = { value: .85 };
export async function buildWorld(renderer, { tile = 512, shadow = 4096 } = {}) {
  const scene = new THREE.Scene(), w = { scene }; w.sky = new Sky(scene); const sun = w.sun = new THREE.DirectionalLight(U.sunCol.value, 1); sun.position.copy(SUN); scene.add(sun, sun.target);
  const tiles = await loadTiles(['asphalt', 'concrete', 'wall', 'plaster', 'brick', 'roof', 'metal', 'paving', 'grass', 'forest', 'sand', 'rock'], tile), uni = { ...tiles, night: NIGHT }; w.tiles = tiles;
  w.city = buildCity(scene, uni); w.ground = buildGround(scene, tiles, NIGHT); const bag = new Bag(32768); w.bridge = buildBridge(scene, bag, tiles, NIGHT, w.city.mat); quayWalls(bag); buildBeach(scene, tiles); w.landmarks = buildLandmarks(scene, w.city.mat); w.props = buildProps(scene, bag, w.city.mat, NIGHT); w.bag = bag; const st = bag.mesh(w.city.mat); st.name = 'structures'; scene.add(w.structures = chunk(st)); chunk(w.ground.mesh);
  w.water = new Water(scene, w.ground.coast); w.shadow = new SunShadow(shadow, U.sunMap, U.sunMat); w.aimShadow = () => { U.sunTexel.value = w.shadow.aim(new THREE.Box3(new THREE.Vector3(-3850, 0, -3000), new THREE.Vector3(3300, 330, 3000))); }; w.aimShadow();
  w.bakeShadow = () => { const hide = [w.water.mesh, w.sky.mesh, w.city.clutter].filter((o) => o.visible); for (const o of hide) o.visible = false; w.props.shadowMode(true); scene.traverse((o) => { if (o.userData.noShadow && o.visible) { o.visible = false; hide.push(o); } }); w.shadow.draw(renderer, scene); for (const o of hide) o.visible = true; w.props.shadowMode(false); };   /* day.js draws it, once for every time of day */
  w.lights = buildLights(scene, w); const war = buildWar(scene, w.props.life); w.war = war; w.rubble = scene.getObjectByName('rubble'); w.update = war.update;     // fires and falling debris: called on every step while flying, o = { cam, fl, c, fx, audio }
  w.damage = war.damage;                     // an explosion at p: power 1 is a missile, 3 a bomb. Marks the nearest house, for the whole sortie
  w.repair = war.repair;                     // a new sortie: the city as it was
  const pu = w.props.update; w.props.update = (cam, t, scale) => { w.props.life.now = t; war.flush(); pu(cam, t, scale); };
  return w;
}
