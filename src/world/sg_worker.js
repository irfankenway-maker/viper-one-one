// Builds the squares of Singapore away from the picture.
import { unpack } from './sg_data.js'; import { Maker } from './sg_mesh.js';
let M = null, set_ = null; const there = new Promise((r) => { set_ = r; }); const bufs = (o, L = []) => { if (ArrayBuffer.isView(o)) L.push(o.buffer); else if (o && typeof o === 'object') for (const k in o) bufs(o[k], L); return L; }, send = (m) => postMessage(m, [...new Set(bufs(m))]);
onmessage = async ({ data: q }) => { try { if (q.load) { M = new Maker(await unpack(q.load), q.cut); set_(); send({ far: M.far() }); send({ ways: M.ways() }); } else if (q.tile) { await there; send({ tile: M.tile(...q.tile) }); } } catch (e) { postMessage({ error: String(e?.stack || e) }); } };
