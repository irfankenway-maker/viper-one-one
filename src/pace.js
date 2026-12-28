// The frame limit, and what the game reads from the clock. No drawing, tested in node.
export const RATES = [30, 45, 60, 90, 120];
// The rate of a real screen or limiter that r stands for (121 is 120), 0 when there is none: a slow moment is no screen.
const N = 48, HEAR = 16, TRY = 74, near = (r) => { const k = [30, 36, 40, 45, 48, 50, 60, 72, 75, 80, 90, 100, 120, 144, 165, 180, 240].reduce((a, b) => (Math.abs(r / b - 1) < Math.abs(r / a - 1) ? b : a)); return Math.abs(r / k - 1) < 0.045 ? k : 0; }, at = (L, k) => L[Math.min(L.length - 1, Math.floor(L.length * k))];
// Which of the screen's refreshes should be drawn. Always every one, every second one, every third one and so on: a picture that stands for one refresh and the next
// for two looks like stutter, however many there are. So 60 on a 90 Hz screen is an even 45. Never below 28 a second: 30 on a 45 Hz screen is 45, not 22.
export const evenly = (hz, limit) => { const r = hz / limit, n = r < 1.2 ? 1 : Math.ceil(r - 0.08); return n > 1 && hz / n < 28 ? n - 1 : n; };
export class Pace {
  // out: whether something outside the game can hold pictures back at all. Phones have no such limiter, only pictures that take long, and those must not be taken for one.
  constructor({ out = true } = {}) { this.out = out; this.news = []; /* what the Deck told and when, for the speed test */ this.best = 1e9; this.skip = this.tries = this.ebb = 0; this.two = 0; this.rest = 10e3; this.tick = 0; this.rate = 0; this.prev = 0; this.last = -1e9; this.n = 1; this.mean = 0; this.owed = 0; this.panel = 0; this.lim = 0; this.dry = 0; this.busy = this.half = 0; this.drift = this.slower = this.odds = this.push = 0; this.wane = 4e3; this.after = this.stale = 0; this.noRow = false; this.few = []; this.own = false; this.open = false; this.seen = 0; this.quickT = 0; this.ask(); }
  // hz: what the screen itself really does, when somebody can tell (the Steam Deck's window can). lim: the number on the limiter; it may be an old one, so a new number only means: look again. The browser there goes on believing in 90 after the Deck's limiter has turned the screen down to 60.
  told(hz, lim = 0) { this.news.push([Math.round(performance.now() / 1000), hz, lim]); if (this.news.length > 12) this.news.shift(); if (hz === this.panel && lim === this.lim) return; const known = hz > 20 && hz < 400; if (!known && this.panel) return; /* nobody answered for a moment: that is no news */ this.panel = known ? hz : 0; this.lim = lim; if (this.open && this.panel <= this.openAt * 1.06) return; /* what it says fits what is seen */ this.quickT = 0; this.ask(); }
  // Look again how the screen beats, and whether something outside the game holds the pictures back.
  ask() { this.hear = HEAR; this.try = TRY; this.calm = 3e3; this.peek = this.look = this.miss = 0; this.cap = this.next = this.prev = this.again = 0; this.gaps = []; this.full = []; this.open = false; this.seen = 0; }
  // How many pictures a second there are places for.
  get real() { if (this.open) return Math.min(this.openAt, this.cap || 1e3, this.panel || 1e3); const b = this.tick ? 1000 / this.tick : 0, r = Math.min(this.panel || 1e3, this.cap || 1e3); return r < b * 0.97 ? r : b; }
  // The refreshes of the last moment: their usual gap, and how many really arrive.
  heard() { const q = this.gaps.slice().sort((a, b) => a - b), m = q.reduce((a, b) => a + b, 0) / q.length; this.gaps = []; return [at(q, 0.3), 1000 / m]; }
  // Fewer pictures come through than the screen and the game could show: a limiter outside. L: how many came through in the first and in the second half of a look, busy: ms the game itself needs for one.
  // A page that is busy for a second looks much the same, so: where the Deck tells its limit only that number counts; elsewhere it must be a rate that limiters have, both halves must agree, the game itself must have been quick, and it looks again later.
  // sure: the graphics chip tells its time. Without it a rate well above the game's own limit is not believed; one near or below it does no harm, since the game would not draw more anyway.
  outside(L, busy, limit = 60, sure = true) { const [p, q] = L, k = near((p + q) / 2); if (!this.out || !k) return 0; if (!(p > 9 && q > 9) || Math.abs(p / q - 1) > 0.04) return 0; if (this.panel) return this.lim > 9 && this.lim < this.panel * 0.97 && Math.abs(q / this.lim - 1) < 0.04 ? this.lim : 0; return q < 1000 / Math.max(this.tick * 1.075, busy * 1.06) && Math.abs(q / k - 1) < 0.03 && (sure || k < limit * 1.04) ? k : 0; }
  drain() { this.ebb = 13; } // the row of waiting pictures empties while the next few pictures come a little slower, so nobody sees a jump
  // t: time of this refresh, in ms. busy: ms the game itself needs for one, on the processor or the graphics chip. True when a new picture is wanted.
  // late: ms between that time and now. Chrome dates a refresh that was held back to its last beat, so the gaps read 11, 22, 11, 22 when one really comes every 16.7: only late shows that the row is full. work: ms the processor needed for the last picture.
  // Something outside (the Deck's limiter) can only be noticed while every refresh is drawn: leave some out and it has nothing to hold back. A game that then drew every second of 90 believed ones
  // gave 45 pictures to a screen doing 60, which is as uneven as it gets. So it listens for a moment, then draws every refresh for a moment, and looks how many come through.
  // at: the moment the wanted picture belongs to. By it the game counts late pictures and moves on, not by the browser's date: see keep().
  wants(t, limit, { draws = true, busy = 0, sure = true, late = 0, work = 0 } = {}) {
    this.at = t; this.kept = 0; if (draws && this.free(limit)) { if (!this.own) return this.every(t, limit, late); /* the speed test flies once with the way of 0.16.1 to compare: calls left out, on a beat of the game's own */ const p = this.panel, g = this.prev ? t + late - this.prev : 0; this.prev = t + late; this.panel = Math.round(this.real); const y = this.keep(t, limit, g, work, late, busy); this.panel = p; return y; }
    if (!draws) { this.prev = this.came = 0; this.gaps = []; this.full = []; this.next = 0; if (t - this.last < 1000 / limit - 3) return false; this.last = t; return true; }
    const gap = this.prev ? t - this.prev : 0, yes = () => { this.last = t; return true; }; this.prev = t; if (gap > 2 && gap < 100) this.gaps.push(gap); const wait = this.came ? t + late - this.came : gap; this.came = t + late;
    if (this.hear > 0) { if (--this.hear === 0) { this.tick = this.heard()[0] || 1000 / 60; this.best = Math.min(this.best, this.tick); this.mean = this.tick / 1000; if (!this.out) { this.try = 0; this.again = 1e12; } if (!this.try) { this.mean = evenly(this.real, limit) / this.real; if (this.real < 990 / this.tick) this.drain(); } } return this.hear & 1 && gap < 40 ? false : yes(); }
    if (this.try > 0) {
      if (--this.try === TRY - 14) { this.gaps = []; this.busy = 0; } else if (this.try === (TRY - 14) >> 1) this.half = this.heard()[1]; if (this.try < TRY - 14) this.busy = Math.max(this.busy, Math.min(busy, 200));
      if (this.try === 0) { const got = this.heard()[1]; if (this.out && limit * 1.06 < 1000 / this.tick && got <= limit * 1.06 && this.half <= limit * 1.1) { this.cap = this.outside([this.half, got], this.busy, limit, sure); this.start(limit); return yes(); } const old = this.cap, c = this.outside([this.half, got], this.busy, limit, sure); this.rate = got; if (old && !c && !this.miss) { this.miss = 1; this.again = t + 3e3; } /* a limiter does not vanish because of one busy moment: look twice */ else { this.miss = 0; if (c && c === old) this.calm = 240e3; this.cap = c; this.again = (c && !this.panel) || (!c && got < 930 / this.tick) ? t + this.calm : 1e12; this.calm = Math.min(this.calm * 2.6, 240e3); } this.peek = this.tick > this.best * 1.15 ? t + 700 : 0; this.look = 2500; this.tries = 0; this.mean = Math.max(evenly(this.real, limit) / this.real, 0.8 / got); if (this.real < 990 / this.tick) this.drain(); } return yes();
    }
    if (this.panel && this.panel < 75 && !this.cap && !(t > this.again && this.lim > 9 && this.lim < this.panel * 0.97)) return this.keep(t, limit, wait, work, late, busy);
    const ms = this.tick, real = this.real, own = Math.abs((real * ms) / 1000 - 1) < 0.03; this.n = evenly(real, limit); if (t < this.two && this.n === 1) { if (busy && busy < ms * 0.75 && sure) this.two = 0; else this.n = 2; }
    if (this.gaps.length >= N) { const [q, got] = this.heard(); this.rate = got; if (!this.out && sure && busy && busy < this.best * 0.7 && near(1000 / q) && got * q > 980) this.best = q; /* a phone that saves power: quick enough, and still slower refreshes */ if (this.n === 1 && own && (this.panel || !this.out) && ms < 10.6 && got * ms < 900 && got * ms > 480) { this.two = t + this.rest; this.rest = Math.min(this.rest * 2, 240e3); } /* a quick screen, and pictures that need a little more than one refresh: one, two, one, two. An even half for a while is nicer */ if (q < ms * 0.9 || (q > ms * 1.15 && (this.n > 1 || !own))) { this.tick = q; this.best = Math.min(this.best, q); this.peek = t + 700; this.look = 2500; this.tries = 0; if (this.out && !this.panel && !this.cap && q < ms * 0.75) { this.try = TRY; this.peek = 0; } /* the first look was a slow moment: look for a limiter again */ return yes(); } }
    if (t > this.again && (!this.panel || (this.lim > 9 && this.lim < this.panel * 0.97)) && (this.cap || this.n > 1 || this.rate * ms < 930)) { this.try = TRY; this.gaps = []; return yes(); } // was it really a limiter, or only a busy moment?
    // A busy moment can fill the row of waiting pictures. Then refreshes only come when the screen takes one, so its beat looks like the browser's own, and every picture waits three refreshes for the rest of the raid. Leave one picture out now and then: when the next refresh comes sooner than it should, there was a row.
    if (this.out && own && this.n === 1) {
      if (this.skip) { this.skip--; if (gap > 2 && gap < ms * 0.85) { const r = near(1000 / ms); this.skip = 0; if (this.panel ? this.lim > 9 && Math.abs(r / this.lim - 1) < 0.04 : true) this.cap = r; this.gaps = []; this.next = 0; this.hear = HEAR; /* every second refresh for a moment: the row empties, and the browser's own beat shows */ this.again = this.panel ? 1e12 : t + this.calm; return false; } if (!this.skip && ++this.tries > 2) this.best = ms; }
      else if (this.peek && t > this.peek && work < this.best * 0.9) { const G = this.gaps.slice(-10); this.peek = ms > this.best * 1.15 || !this.tries ? t + (this.look *= 3) : 0; if (G.length > 9 && G.every((x) => x > ms * 0.9 && x < ms * 1.1)) { this.skip = 3; return false; } this.peek = t + 700; }
    }
    if (own) return this.n > 1 && t - this.last < (this.n - 0.4) * ms ? false : yes();
    // The screen shows fewer than the browser believes: pictures at the screen's own beat, each on the nearest refresh. So the row of finished pictures that wait for the screen stays short; a long row is what makes the controls feel late.
    const P = (1000 / real) * this.n * (this.ebb > 0 ? 1.2 : 1); if (!this.next || t - this.next > P * 1.5) this.next = t; if (t < this.next - ms / 2) return false;
    if (wait > work * 1.15 && wait < ms * 4 && (wait > ms * 1.3 || (wait > this.best * 1.3 && Math.abs((wait * real) / 1000 - 1) < 0.08))) this.full.push(t); this.full = this.full.filter((x) => t - x < 400); if (this.full.length > 5 && this.ebb <= 0 && t - this.dry > 4000) { this.full = []; this.dry = t; this.drain(); } // refreshes come late again and again though the game itself is quick: the row is full, so let it empty
    this.next += P; this.ebb--; return yes();
  }
  // The browser counts more refreshes than the limit asks for, and still not more than the limit come through when each of them gets its picture: the screen itself (the Deck's at 60) holds the game back, and nobody does that more evenly than the screen.
  // Measured on Irfan's Deck with 0.16.1 (2026-12-28): a picture for every call gave 59.9 a second and not one gap over 25 ms, while leaving out calls by what the Deck tells (or tells late, or not at all) gave 39 with half of them late.
  // The price is a row that is always full: the controls answer about one refresh later. It is watched all the time: if more pictures come than the limit allows, it was a quicker screen, and the search begins anew.
  free(limit) { if (this.open && this.limit_ !== limit) this.ask(); if (!this.open && this.out && this.panel && this.panel <= limit * 1.06 && this.panel > limit * 0.6 && this.tick && limit * 1.06 < 1000 / this.tick && !this.hear && this.quickT < 2) { this.try = 0; this.start(limit); } return this.open; }
  start(limit) { this.open = true; this.limit_ = this.openAt = limit; this.n = 1; this.seen = 0; this.gaps = []; this.full = []; this.next = 0; this.mean = 1 / this.real; }
  every(t, limit, late) {
    const now = t + late; if (!this.seen || now - this.last > 250) { this.since = now; this.seen = 0; } this.seen++; if (now - this.since > 2000) { this.rate = (this.seen - 1) * 1000 / (now - this.since); this.seen = 1; this.since = now; if (this.cap && this.rate > this.cap * 1.06) this.cap = 0; /* it was only a slow moment */ if (this.rate > limit * 1.12) { this.quickT = 2; this.last = t; this.cap = 0; this.ask(); return true; } }
    this.last = this.at = now; this.kept = 1 / this.real; return true; }
  // The Steam Deck's screen at 60 (or another rate it tells), while the browser there goes on believing in 90. Told of every real refresh, it starts its beats anew at each: two of them for one refresh of the screen, 11 and 6 ms apart. Whoever takes now the first and now the
  // second gives gaps of 28 ms, one picture in six on Irfan's Deck (2026-12-28), and whoever listens again and again for the browser's beat never gets to rest. So: pictures at the screen's own rate and nothing else, and their moment is drawn towards the refresh that was taken.
  // The browser's date is no good for judging that: a call that comes a hair before a beat is dated back to the one before, so pictures that come every 16 or 17 ms are dated 28 and 6 ms apart (0.13.0 on Irfan's Deck: one in five). They were counted as late, and sharpness and detail went for nothing.
  // With beats that follow the screen it ends up exactly on one of the two, with beats that run by themselves it stays in the middle.
  keep(t, limit, wait, work, late, busy) {
    const D = 1000 / this.panel; t += Math.min(late, D); /* when it really came, not the beat it is dated back to */ this.n = evenly(this.panel, limit); const P = D * this.n; this.at = t; this.kept = P / 1000; this.gaps = []; if (!this.next || t - this.next > P * 1.5 || t < this.next - P * 2) { this.next = t; this.drift = 0; } const off = t - this.next; if (off < -D / 3) return false;
    // The row of finished pictures that wait for the screen is full: refreshes come late again and again though the game itself is quick. Then a few pictures come a little slower, so that the controls answer sooner. If the row fills up by itself every time, it is left alone for longer and longer.
    // On a Deck in good health refreshes may come with an old date all the time. So: when they are late again right after a pause, there was no row, and it takes a really busy moment before that is tried again.
    const old = late > 1.5 && wait > work * 1.15 && wait < D * 1.3, since = t - this.dry; if (work > D * 0.9 || busy > D * 0.9 || wait > D * 1.6 + 1e3 * (since < 1500)) this.noRow = false; if (this.dry && since > 350 && since < 1300) { this.after++; if (old) this.stale++; } else if (this.after && since >= 1300) { this.noRow = this.stale > this.after * 0.5; this.after = this.stale = 0; }
    if (old && !this.noRow) this.full.push(t); this.full = this.full.filter((x) => t - x < 400); if (this.full.length > 6 && this.ebb <= 0 && t - this.dry > this.wane) { if (this.dry && t - this.dry > 6e3 && t - this.dry < 9e4) this.slower = Math.min(0.002, this.slower + (0.7 * D) / (t - this.dry)); /* the screen is a hair slower than it says */ this.wane = t - this.dry < this.wane * 3 ? Math.min(this.wane * 2, 6e4) : 4e3; this.full = []; this.dry = t; this.ebb = 6; }
    // Still uneven though there is time to spare: the browser's beats and the game chase each other. A small push, and they settle elsewhere.
    this.odds += ((t - this.last > P * 1.4 ? 1 : 0) - this.odds) * 0.02; if (this.odds > 0.12 && busy < P * 0.8 && t > this.push) { this.push = t + 1500; this.odds = 0; this.next += D * 0.3; }
    this.drift = Math.max(-D * 0.004, Math.min(D * 0.004, this.drift + off * 0.0015)); /* told in whole numbers: 60 can be 59.94 */ this.slower *= 0.9998; this.next += P * (this.ebb > 0 ? 1.2 : 1 + this.slower) + off * 0.15 + this.drift; this.ebb--; this.last = t; return true;
  }
  // How long a picture may take to be made, in seconds. Judged by the quickest beat this screen has shown, never by the one it has now: a device that is a little too slow makes refreshes late, and taken for a slower screen it would stay slow at full sharpness.
  want(limit) { if (this.open) return Math.max(1 / limit, 1 / this.real); const r = Math.min(this.panel || 1e3, this.cap || 1e3, 1000 / this.best || 1e3); return this.best < 1e8 ? Math.max(1 / limit, evenly(r, limit) / r) : 1 / limit; }
  // The clock reports 11, 22, 11, 22 ms while the pictures reach the eye evenly: whoever moves by those numbers jerks. This gives even steps that add up to the same time; a real hitch is passed on as it is.
  even(real) {
    if (this.kept) { // whole beats of the screen, and what the clock says beyond them comes in a hair at a time. Pictures that go on being slow are for the rest of this function
      const P = this.kept, R = this.few; R.push(real); if (R.length > 4) R.shift(); const m = R.reduce((a, b) => a + b, 0) / R.length;
      if (real < P * 1.9 && Math.abs(m / P - 1) < 0.13 && Math.abs(this.owed) < P * 0.9) { this.owed += real - P; const k = Math.max(-P * 0.012, Math.min(P * 0.012, this.owed * 0.05)); this.owed -= k; this.mean = P; this.odd = 0; return P + k; }
    }
    const F = evenly(this.real, 60) / (this.real || 60); if (this.mean > F * 1.8 && real < this.mean * 0.55) { this.mean = Math.max(real, F); this.owed = 0; this.few = []; } // quick again after slow pictures: at once, or the world races for a moment
    const R = this.few; R.push(real); if (R.length > 4) R.shift(); if (this.mean && R.length === 4 && (R.every((x) => x < this.mean * 0.86) || R.every((x) => x > this.mean * 1.16))) { this.mean = Math.min(0.1, (R[0] + R[1] + R[2] + R[3]) / 4); this.owed = 0; } // another beat: follow at once, or the game would race or crawl
    if (!this.mean || real > this.mean * 2.6 || real > 0.1) { if (!this.mean || (this.odd = (this.odd || 0) + 1) > 2) this.mean = Math.min(real, 0.1); this.owed = 0; return real; } this.odd = 0;
    this.mean += (real - this.mean) * 0.04; this.owed += real - this.mean; const k = Math.max(-this.mean * 0.15, Math.min(this.mean * 0.15, this.owed * 0.06)); this.owed -= k; return this.mean + k;
  }
  // After a pause: nothing about the screen has changed, so the first picture already has the right beat.
  go() { if (this.tick && !this.hear && !this.try) { this.gaps = []; this.full = []; this.prev = this.came = this.next = 0; this.seen = 0; } else this.ask(); }
  // How it goes about it right now, for the speed test: O every call, K the Deck's number, N one of n.
  get way() { return `${this.open ? 'O' : this.panel && this.panel < 75 && !this.cap ? 'K' : 'N' + this.n}.${this.panel || 0}.${this.lim || 0}.${Math.round(this.cap || 0)}.${Math.round(this.rate || 0)}`; }
  get looking() { return !this.tick || this.hear > 0 || this.try > 0; }
  // For Sharp: the browser's beat when it is not the screen's.
  get loose() { return this.tick && Math.abs((this.real * this.tick) / 1000 - 1) > 0.03 ? this.tick / 1000 : 0; }
  // How far apart the refreshes of the screen are, as far as anybody knows: a picture that came late is one that missed one of these, whatever beats the browser has in between.
  get beat() { return this.open ? 1000 / this.real : this.panel && this.panel < 75 && !this.cap ? 1000 / this.panel : this.tick; }
  get hz() { return near(this.real) || (this.panel ? Math.round(this.real) : 0); } // 0: not a screen's rate, so nobody should call it one
  // What a limit really gives on this screen.
  gives(limit) { return this.hz ? Math.min(this.hz, Math.round(this.hz / evenly(this.hz, limit))) : limit; }
}
// How sharp the picture may be. Fewer lines only when the graphics chip is what makes pictures late.
// Pictures also come late when the Deck's limiter or the phone holds them back, and then fewer lines cost sharpness and win nothing.
export class Sharp {
  constructor() { this.reset(); }
  // room: the share of a picture's time that the game's own drawing may take on the chip. The rest goes to the display on top, the browser and the Deck itself, which nobody tells; it is learned from pictures that came late.
  reset() { this.slow = this.fine = 0; this.cap = 0; this.capT = 0; this.trial = null; this.ceil = 1e9; this.until = 0; this.fails = 0; this.good = 0; this.room = ROOM; this.calm = 0; this.vain = 0; this.rest = 0; this.long = 100; this.dared = 0; }
  // quick: asked twice as often, because the chip's own time is known, so a hot moment is answered within a second.
  // gaps: seconds between the pictures of the last moment; chip: ms the graphics chip needs for one, 0 when the device doesn't tell; work: ms the processor needs; tick: ms between two refreshes. Gives the new number of lines.
  // An even 60 seen by a browser that counts 90 reads 11, 22, 11, 22 ms, so only a gap that is most of a refresh too long is a picture that came late.
  look(o) { return o.chip ? this.told(o) : this.guess(o); }
  told({ gaps, chip, known = false, work = 0, want, px, min, top, now, tick = 1000 / 60, step = 20 }) {
    const n = gaps.length, mean = gaps.reduce((a, b) => a + b, 0) / n, full = want * 1000, to = (v) => Math.max(min, Math.min(top, Math.floor(v / step + 0.01) * step)), long = gaps.filter((g) => g > want + tick * 0.0007).length / n, late = mean > want * 1.06 || long > 0.04; this.mid = mean;
    if (this.trial && !this.trial.skip--) { // did fewer lines help? Twice for nothing means that something else is slow: then the lines come back for a while
      const T = this.trial; this.trial = null; if (chip < T.chip * 0.93 && mean > want * 1.06 && mean > T.mean * 0.97) { if (++this.vain > 1) { this.vain = 0; this.rest = now + 3e4; this.room = ROOM; this.slow = this.fine = 0; return T.from; } } else this.vain = 0; }
    if (late && chip > full * (known ? 0.62 : 0.5) /* where the screen tells its rate, a chip with more than a third of its time to spare is not what makes pictures late */ && !(work > full * 0.95 && chip < full * 0.85) && (now > this.rest || chip > full * 0.9)) {
      if (this.dared && this.calm < 50) this.long = Math.min(1600, this.long * 2); this.dared = this.fine = this.calm = 0; if (px <= min || ++this.slow < (long > 0.15 ? 1 : 2) || this.trial) return px; this.slow = 0;
      this.room = Math.max(0.4, Math.min(this.room, (chip / full) * 0.92)); const v = to(px * Math.sqrt(Math.min(full * this.room * 0.94, chip * (long > 0.4 ? 0.72 : 0.84)) / chip)); if (v < px) this.trial = { from: this.vain ? this.from : (this.from = px), chip, mean, skip: 1 }; return v;
    }
    if (late) { this.slow = this.fine = 0; return px; } this.slow = 0; 
    // Forty quiet seconds: a little more may be tried, whatever the chip says. It may only be running slowly because nothing asks more of it. Where that goes wrong it waits twice as long the next time.
    if (++this.calm > this.long) { this.calm = 0; this.room = Math.min(ROOM, this.room + 0.03); if (px < top) { this.dared = 1; this.fine = 0; return to(px + 40); } }
    // Sharper again only with plenty of room, so that the picture doesn't go up and down all the time.
    if (px < top && chip < full * this.room * 0.8) { if (++this.fine > 12) { this.fine = 0; return Math.max(px, to(Math.min(px * 1.3, px * Math.sqrt((full * this.room * 0.9) / chip)))); } } else this.fine = 0;
    return px;
  }
  // The device says nothing about its chip.
  guess({ gaps, want, px, min, top, now, tick = 1000 / 60, step = 20 }) {
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length, to = (n) => Math.max(min, Math.min(top, Math.floor(n / step + 0.01) * step)); this.mid = mean;
    if (this.cap && (mean < this.cap * 0.88 || now > this.capT)) this.cap = 0; const W = Math.max(want, this.cap), late = mean > W * 1.06 || gaps.filter((g) => g > W + tick * 0.0007).length / gaps.length > 0.05;
    if (this.trial) { const T = this.trial; if (T.skip) { T.skip--; return px; } this.trial = null; if (want > T.want * 1.05 || (mean > T.mean * 0.94 && late)) { this.cap = mean; this.capT = now + 3e4; this.slow = this.fine = 0; return T.px; } } // fewer lines did not help: they come back, and for half a minute this is as fast as it gets here
    if (late) { this.slow++; this.fine = 0; } else { this.slow = 0; if (++this.fine > 3) this.good = Math.max(this.good, px); }
    if (this.slow > 1 && px > min) {
      // As many lines as fit, in one go: every change can be seen. It tries the fewest, sees whether that helps, and climbs back.
      this.slow = 0; if (this.good >= px) this.good = 0; const n = Math.min(to(px - step), to(this.good || (mean > W * 1.3 ? min : px * 0.86)));
      this.ceil = px; this.fails++; this.until = now + Math.min(6e5, 45e3 * 2 ** this.fails); this.trial = { px, mean, want, skip: 1 }; return n;
    }
    // Sharper again in steps, and not soon again to where it failed.
    if (this.fine > 7 && px < top) { this.fine = 0; const roof = Math.min(top, now > this.until ? top : this.ceil), n = roof - px > px * 0.17 ? to((px + roof) / 2) : roof === top && now > this.until ? top : px; if (now > this.until || n < this.ceil) return n; }
    return px;
  }
}
const ROOM = 0.84;

// The game has one of each.
export const pace = new Pace(), sharp = new Sharp(); pace.limit = 120;
// What the chosen limit really gives on this screen, in a sentence.
export function aboutRate(deck) {
  const s = pace.hz, n = pace.limit, g = pace.gives(n); if (!s) return 'Frames a second. Lower saves battery.';
  if (g > n) return `${n} would be uneven here, so you get a steady ${g}.`;
  if (g < n && g < s) return `${n} would be uneven on a screen that shows ${s}, so you get a steady ${g}.${deck && n < s && pace.lim !== s ? ` For a true ${n}, set the Deck's own limit to ${n} as well.` : ''}`;
  if (s < n) return pace.lim === s ? `The Deck's own limit is ${s}, so you get ${s}.` : `This screen shows ${s} at most, so you get ${s}.`;
  return n <= 45 ? 'Saves battery and keeps the device cooler.' : g === n ? `You get a steady ${n}.` : `You get ${g}.`;
}
