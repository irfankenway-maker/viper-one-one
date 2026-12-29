// The rear seat of the AH-1Z: two wide colour screens side by side, a small square one below, a stick on the right shelf and a lever on the left.
// The same outside as Cockpit64, on which it is built. The shape comes from tools/pit1z.py.
import * as THREE from 'three'; import { Cockpit64 } from './cockpit64.js'; import { Screens1z } from './pit1z_screens.js';
const L = 16 * Math.PI / 180, HOOD = { tl: [-.13, .045, -.70], tr: [.13, .045, -.70], bl: [-.13, -.165, -.70], br: [.13, -.165, -.70] };
export class Cockpit1z extends Cockpit64 {
  get file() { return 'models/pit1z.glb'; } get hood() { return HOOD; } make() { return new Screens1z(); }
  faces(G) {
    const face = (m, u, v, w, h, d, k) => { const q = new THREE.MeshBasicMaterial({ map: m.t, toneMapped: false, color: new THREE.Color(k, k, k) }), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), q); o.position.set(u, -.300 + v * Math.cos(L) + d * Math.sin(L), -.700 - v * Math.sin(L) + d * Math.cos(L)); o.rotation.x = -L; o.frustumCulled = false; this.lit.push([q, k]); G.add(o); return o; }, S = this.screens;
    this.panes = [face(S.mfd[0], -.124, .018, .2032, .1524, .002, 1.2), face(S.mfd[1], .124, .018, .2032, .1524, .002, 1.2), face(S.mid, 0, -.133, .100, .100, .002, 1.15)];
  }
}
