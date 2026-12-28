// How long the graphics chip needs for one picture, on devices that tell (the Steam Deck does). Asks for one picture in seven, a step that never falls in line with what is drawn every second or third one, so it costs nothing.
export class Gauge {
  constructor(gl) { this.gl = gl; this.x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.wait = []; this.L = []; this.n = 0; this.on = null; }
  start() { if (!this.x || this.on || this.wait.length > 2 || this.n++ % 7) return; const gl = this.gl; this.on = gl.createQuery(); gl.beginQuery(this.x.TIME_ELAPSED_EXT, this.on); }
  stop() {
    if (!this.x) return; const gl = this.gl; if (this.on) { gl.endQuery(this.x.TIME_ELAPSED_EXT); this.wait.push(this.on); this.on = null; return; } const q = this.wait[0]; if (!q || !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return;
    this.wait.shift(); if (!gl.getParameter(this.x.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; this.L.push(ms); this.heard?.(ms); if (this.L.length > 9) this.L.shift(); if (this.L.length > 3) this.tells = true; } gl.deleteQuery(q);
  }
  // What the dearer ones of the last few took, in ms: those are the ones that come late. 0: not known.
  get ms() { return this.L.length < 4 ? 0 : this.L.slice().sort((a, b) => a - b)[Math.floor(this.L.length * 0.8)]; }
  clear() { this.L = []; }
}
