// Low and short: a distant hit under the name of a mission, and the last note of a won one. a: Audio3
export const arrive = (a) => { if (!a?.ok) return; a.tone(62, 34, 1.5, .34, 'sine'); a.burst({ buf: a.brown, type: 'lowpass', f0: 260, f1: 90, g: .5, a: .01, d: 1.4, out: a.master }); };
export const close = (a) => { if (!a?.ok) return; a.tone(58, 30, 2.2, .42, 'sine'); a.burst({ buf: a.brown, type: 'lowpass', f0: 420, f1: 80, g: .6, a: .02, d: 2.2, out: a.master }); for (const [f, g] of [[73.4, .05], [110, .04], [146.8, .028]]) for (const q of [-1, 1]) a.tone(f * (1 + q * .002), f * (1 + q * .002), 3.2, g, 'triangle', .1); };
// the recording begins: one dry click
export const roll = (a) => { if (!a?.ok) return; a.burst({ buf: a.noise, type: 'bandpass', f0: 1700, f1: 900, q: 1.1, g: .16, a: .001, d: .035, out: a.master }); };
