// What is different from one aircraft to the next: where things sit on it, and how its parts move. The class Jet (jet.js) does the rest.
// Lengths in metres, nose toward -z. axis: the hinge; from: which control moves it (e pitch, a roll, r yaw, l droop and flaps, b brake), as [angle per unit]
const H16 = { wingR_lef: [3.175, 0, 2.227], wingL_lef: [-3.175, 0, 2.227], wingR_flap: [2.54, 0, .419], wingL_flap: [2.54, 0, -.419], fin: [0, 1.925, 1.324] }, X = [1, 0, 0];
export const SPEC = {
  f16: {
    file: 'f16', centre: true, paleTanks: true, flames: [[0, .255, 5.95, .44, 6.4]], tip: [4.62, .1, .8], mist: [1, 0],
    red: [-4.72, .335, .45], green: [4.72, .335, .45], strobe: [[0, 3.60, 6.0]], tail: [0, 3.2, 6.35],
    strips: [[.42, -5.6, .95, .10], [.75, 3.1, .95, .10], [2.35, 5.55, .10, .80]], gun: [-.62, .55, -3.4],
    soot: [-4.35, 2.7, .28, .62], jacks: [[0, -4.9], [1.55, 1.9], [-1.55, 1.9]],
    rail: { msl: [4.85, .2, 1.42], fall: [1.4, -1.1, .6], big: [3.2, -.9, .4], many: [2.6, -1, -.4] },
    paint: [1.72, 2, 4.05, -7.1, 2.35, 5.3, .16],
    move: {
      stabR: [X, { e: -.36, a: -.20 }], stabL: [X, { e: -.36, a: .20 }], wingR_flap: [H16.wingR_flap, { a: -.30, l: .10 }], wingL_flap: [H16.wingL_flap, { a: .30, l: .10 }], rudder: [H16.fin, { r: .4 }],
      wingR_lef: [H16.wingR_lef, { l: -.30 }], wingL_lef: [H16.wingL_lef, { l: .30 }], brakeRT: [X, { b: -.85 }], brakeLT: [X, { b: -.85 }], brakeRB: [X, { b: .85 }], brakeLB: [X, { b: .85 }],
    },
  },
  // two engines, two fins that lean out, and three tanks that belong to the model
  f18: {
    file: 'f18', size: 1.22, reach: 11.4, paleTanks: true, glass: [.030, .034, .036], flames: [[.50, .05, 6.72, .36, 6.0], [-.50, .05, 6.72, .36, 6.0]], tip: [6.62, -.21, 2.6], mist: [1.36, .4],
    red: [-6.40, -.21, .45], green: [6.40, -.21, .45], strobe: [[-1.73, 2.55, 5.74], [1.73, 2.55, 5.74]],
    strips: [[-.04, -6.85, .60, .10], [.25, 2.60, .80, .10], [1.77, 3.82, .10, .64]], gun: [0, .39, -8.5],
    soot: [-8.35, 1.5, -.24, .48, 'top'], jacks: [[0, -7.30], [1.60, .80], [-1.60, .80]],
    rail: { msl: [6.6, -.21, .4], fall: [3.45, -.85, .75], big: [3.45, -.9, .6], many: [4.47, -.8, .3] },
    paint: [1.0, 2.4, 5.75, -8.7, 2.7, 5.6, .30],
    views: { msl: [1.25, .10, 9.4, 4.6, -.1, 1.2], spc: [.90, -.06, 9.0, 2.9, -.4, .8], gun: [-.62, .42, 7.6, -.2, .3, -7], eng: [2.72, .13, 9.0, 0, .2, 5.4], all: [.56, .20, 18.4, 0, .1, -2.0], paint: [.95, .46, 16, 0, .2, -.6], arm: [1.15, .34, 13.6, 0, .2, -.6] },
    move: {
      stabR: [X, { e: -.36, a: -.20 }], stabL: [X, { e: -.36, a: .20 }], wingR_flap: [[2.775, -.200, .311], { a: -.10, l: .24 }], wingL_flap: [[2.775, .200, -.311], { a: .10, l: .24 }],
      wingR_ail: [[1.95, -.140, .218], { a: -.36, l: .10 }], wingL_ail: [[1.95, .140, -.218], { a: .36, l: .10 }], wingR_lef: [[4.13, -.297, 1.702], { l: -.34 }], wingL_lef: [[4.13, .297, -1.702], { l: -.34 }],
      rudderR: [[.568, 1.56, .562], { r: .4, b: .35 }], rudderL: [[-.568, 1.56, .562], { r: .4, b: -.35 }], brakeRT: [X, { b: -.85 }], brakeLT: [X, { b: -.85 }],
    },
  },
  // everything it carries is inside, behind doors that open for a second when it fires; only the two tanks hang outside
  f35: {
    file: 'f35', size: 1.06, pale: 1.22, flames: [[0, .31, 5.78, .47, 6.8]], tip: [5.35, .33, 2.9], mist: [1.12, .6],
    red: [-5.25, .33, 1.31], green: [5.25, .33, 1.31], strobe: [[-2.13, 2.44, 6.44], [2.13, 2.44, 6.44]],
    strips: [[.42, -5.9, .8, .10], [.62, .4, .8, .10], [1.75, 6.05, .10, .60]], gun: [-1.36, .61, -3.5],
    soot: [-4.2, 2.4, .42, .5], jacks: [[0, -6.65], [1.86, 1.35], [-1.86, 1.35]],
    rail: { msl: [.62, -.85, -.6], fall: [1.05, -1.1, -.6], big: [1.05, -1.0, -.6], many: [.95, -1.0, -.6] }, push: 9,
    paint: [1.15, 3.6, 4.75, -7.5, 3.0, 5.6, .20],
    bays: { bayR_in: [[.024, -.075, 4.095], -1.50, 0], bayR_out: [[.207, .165, 4.092], 1.75, 0], bayL_in: [[-.024, -.075, 4.095], 1.50, 1], bayL_out: [[-.207, .165, 4.092], -1.75, 1] },
    views: { msl: [.30, -.10, 9.2, .3, -.2, -1.2], spc: [-.34, -.10, 9.2, -.3, -.2, -1.2], gun: [-.85, .30, 7.4, -1.2, .6, -3], eng: [2.72, .13, 8.6, 0, .4, 4.2] },
    move: {
      stabR: [X, { e: -.36, a: -.20 }], stabL: [X, { e: -.36, a: .20 }], wingR_flap: [[2.83, -.012, -.671], { a: -.30, l: .16 }], wingL_flap: [[2.83, .012, .671], { a: .30, l: .16 }],
      rudderR: [[.694, 1.825, .987], { r: .4, b: -.45 }], rudderL: [[-.694, 1.825, .987], { r: .4, b: .45 }], wingR_lef: [[2.93, -.012, 1.869], { l: -.30 }], wingL_lef: [[-2.93, -.012, 1.869], { l: .30 }],
    },
  },
  // canards in front, two upright fins, a boom between the engines, and nozzles that swing with the stick
  su37: {
    file: 'su37', plain: 'su37_g', size: 1.40, reach: 14, glass: [.024, .040, .040], flames: [[1.205, -.3, 7.42, .42, 6.6], [-1.205, -.3, 7.42, .42, 6.6]], vector: ['nozzleR', 'nozzleL'], tip: [7.40, .2, 4.7], mist: [1.50, .4],
    red: [-7.40, .36, 1.35], green: [7.40, .36, 1.35], strobe: [[-2, 2.94, 6.03], [2, 2.94, 6.03]], tail: [0, -.09, 9.7],
    strips: [[.68, -9.0, .44, .10], [-.22, 1.25, .66, .10], [1.85, 3.75, .10, .60]], gun: [.70, .56, -5.35],
    soot: [-5.55, 2.6, .32, .48, 'right'], jacks: [[0, -8.90], [2.6, 1.0], [-2.6, 1.0]],
    rail: { msl: [6.10, -.21, 2.0], fall: [1.10, -1.36, .55], big: [4.62, -.44, 1.2], many: [4.62, -.44, 1.2] },
    paint: [1.12, 2.4, 5.70, -9.39, 4.0, 5.6, .42],
    views: { msl: [1.25, .10, 10.4, 5.0, -.1, 1.6], spc: [.90, -.06, 10.4, 3.4, -.4, 1.0], gun: [.62, .42, 8.4, .4, .4, -6.4], eng: [2.72, .13, 10.4, 0, 0, 6.2], all: [.56, .20, 21.5, 0, .1, -1.6], paint: [.95, .46, 19, 0, .2, -.6], arm: [1.15, .34, 16, 0, .2, -.6] },
    move: {
      stabR: [X, { e: -.34, a: -.20 }], stabL: [X, { e: -.34, a: .20 }], canardR: [X, { e: .22, l: .12 }], canardL: [X, { e: .22, l: .12 }],
      wingR_flap: [[3.07, -.037, 1.32], { a: -.34, l: .16 }], wingL_flap: [[3.07, .037, -1.32], { a: .34, l: .16 }], wingR_lef: [[4.84, -.058, 3.751], { l: -.36 }], wingL_lef: [[4.84, .058, -3.751], { l: -.36 }],
      rudderR: [[0, 2.52, .504], { r: .4, b: .35 }], rudderL: [[0, 2.52, .504], { r: .4, b: -.35 }], brakeRT: [X, { b: -.80 }], nozzleR: [X, { e: -.24, a: -.12 }], nozzleL: [X, { e: -.24, a: .12 }],
    },
  },
  // wings that sweep: twenty degrees out when slow, sixty-eight when fast. Slats, flaps and spoilers ride on the wings; the spoilers rise on one side only, and all of them rest while the wings are back
  f14: {
    file: 'f14', plain: 'f14_g', size: 1.46, reach: 14.6, glass: [.036, .040, .038], flames: [[1.48, -.3, 7.2, .47, 6.8], [-1.48, -.3, 7.2, .47, 6.8]], tip: [9.5, .25, 3.1], mist: [1.7, .3],
    red: [-9.40, .26, 2.30], green: [9.40, .26, 2.30], strobe: [[-1.70, 2.96, 7.6], [1.70, 2.96, 7.6]], tail: [0, -.13, 7.5],
    strips: [[.60, -7.25, .48, .09], [-.03, .9, .60, .09], [1.95, 6.35, .10, .46]], gun: [-.53, -.21, -8.5],
    soot: [-9.7, 2.6, .30, .44, 'left'], jacks: [[0, -6.0], [1.45, 1.0], [-1.45, 1.0]],
    rail: { msl: [3.65, -.1, -.45], fall: [.52, -.81, 2.1], big: [3.28, -.68, -.3], many: [3.28, -.68, -.3] },
    paint: [.62, 3.6, 7.70, -7.72, 3.8, 3.9, .02],
    sweep: { rad: .838, wings: ['wingR', 'wingL'], ride: ['_lef', '_flap', '_spoil'] },
    views: { msl: [1.25, .10, 10.4, 3.4, -.2, -.8], spc: [.90, -.10, 10.4, 2.6, -.6, -.4], gun: [-.62, .20, 8.4, -.3, .1, -8.2], eng: [2.72, .13, 10.4, 0, 0, 6.0], all: [.56, .24, 24, 0, .1, -1.6], paint: [.95, .46, 22, 0, .2, -.6], arm: [1.0, .10, 17, 0, -.1, -.8] },
    move: {
      stabR: [X, { e: -.36, a: -.16 }], stabL: [X, { e: -.36, a: .16 }], rudderR: [[.213, 2.17, 1.217], { r: .45 }], rudderL: [[-.213, 2.17, 1.217], { r: .45 }], brakeRT: [X, { b: -.90 }], brakeRB: [X, { b: .80 }],
      wingR_lef: [[5.56, -.158, 1.768], { o: -.28 }], wingL_lef: [[5.56, .158, -1.768], { o: -.28 }], wingR_flap: [[4.63, -.132, .62], { o: .42 }], wingL_flap: [[4.63, .132, -.62], { o: .42 }], wingR_spoil: [[3.95, -.145, .545], { ur: -.85 }], wingL_spoil: [[3.95, .145, -.545], { ul: -.85 }],
    },
  },
};
