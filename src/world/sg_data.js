// Singapore, worked out beforehand from open map data (tools/singapore): one packed file with the coast, the hills, the houses and the roads. This unpacks it, for the game and for the worker that builds the houses.
const T = { u8: Uint8Array, u16: Uint16Array, i16: Int16Array, i32: Int32Array, u32: Uint32Array };
export async function unpack(url) {
  const res = await fetch(url); if (!res.ok) throw new Error('map ' + res.status); const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n, D = { ...head };
  for (const [k, [t, at, len]] of Object.entries(head.parts)) { const A = T[t], s = A.BYTES_PER_ELEMENT, src = new Uint8Array(buf, base + at, len); if (s === 1) { D[k] = src.slice(); continue; } const m = len / s, out = new Uint8Array(len); for (let b = 0; b < s; b++) for (let i = 0, q = b * m, o = b; i < m; i++, q++, o += s) out[o] = src[q]; D[k] = new A(out.buffer); }
  // numbers that were kept as steps from one to the next
  const run = (a, w = 1) => { for (let i = w; i < a.length; i++) a[i] += a[i - w]; return a; };
  for (const k of ['b_x', 'b_z', 'b_vx', 'b_vz', 'shoreI', 'lakeI', 'r_x', 'r_z']) run(D[k]); run(D.shoreV, 2); run(D.walls, 4); run(D.lakeV, 3); { const W = D.nx + 1; for (let j = 0; j <= D.nz; j++) run(D.height.subarray(j * W, (j + 1) * W)); }
  D.far_ = head.parts.far && D.far; D.far = head.far; delete D.parts; return D;
}
export const LAND_Q = 3.2;
// what both sides ask: how high the land is, how far it is to the water
export function asker(D) {
  const { X0, Z0, C, nx, nz } = D, W = nx + 1, H = D.height, CW = 2048, CH = 1280, S = 26, K = D.coast;
  return {
    ground(x, z) { const u = Math.max(0, Math.min(nx - .001, (x - X0) / C)), v = Math.max(0, Math.min(nz - .001, (z - Z0) / C)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * W + i; return .01 * (f + g < 1 ? H[k] * (1 - f - g) + H[k + 1] * f + H[k + W] * g : H[k + W + 1] * (f + g - 1) + H[k + 1] * (1 - g) + H[k + W] * (1 - f)); },
    coast(x, z) { const u = (x - X0) / S - .5, v = (z - Z0) / S - .5; if (u < 0 || v < 0 || u > CW - 1.01 || v > CH - 1.01) return -250; const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * CW + i; return ((K[k] * (1 - f) + K[k + 1] * f) * (1 - g) + (K[k + CW] * (1 - f) + K[k + CW + 1] * f) * g - 128) * 2; },
    trees(x, z) { const i = Math.floor((x - X0) / S), j = Math.floor((z - Z0) / S); return i < 0 || j < 0 || i >= CW || j >= CH ? 0 : D.trees[j * CW + i] / 255; },
  };
}
