// The colours of the flight display. pale: everything that is always there, amber: what is chosen or running out, ice: friends, green: good news, glass: the head-up glass of the cockpit, bar: messages, swatch: for the settings page.
// Red stays red in all of them: it is the enemy and it is danger.
export const THEMES = {
  steel: { n: 'Chalk', pale: [232, 233, 224], amber: [240, 190, 92], ice: [160, 200, 222], green: [168, 210, 146], glass: [120, 255, 140], scope: [96, 108, 104], bar: [74, 80, 78] },
  green: { n: 'Green', pale: [134, 255, 170], amber: [255, 196, 84], ice: [150, 214, 255], green: [120, 235, 140], glass: [66, 255, 84], scope: [40, 190, 95], bar: [18, 120, 176] },
  amber: { n: 'Amber', pale: [255, 184, 74], amber: [255, 246, 214], ice: [126, 222, 255], green: [150, 255, 150], glass: [255, 176, 56], scope: [200, 110, 20], bar: [150, 78, 8] },
  neon: { n: 'Neon pink and cyan', pale: [92, 236, 255], amber: [255, 112, 206], ice: [150, 255, 140], green: [150, 255, 140], glass: [80, 236, 255], scope: [120, 40, 190], bar: [168, 24, 122] },
  ice: { n: 'Ice blue', pale: [178, 220, 255], amber: [255, 206, 96], ice: [140, 255, 176], green: [140, 255, 176], glass: [150, 210, 255], scope: [40, 100, 190], bar: [24, 84, 170] },
  white: { n: 'White', pale: [240, 244, 248], amber: [255, 200, 88], ice: [130, 214, 255], green: [140, 245, 160], glass: [236, 244, 240], scope: [120, 130, 140], bar: [70, 78, 90] },
};
const S = Object.fromEntries(Object.entries(THEMES).map(([k, t]) => [k, Object.fromEntries(Object.entries(t).filter(([, v]) => Array.isArray(v)).map(([n, v]) => [n, `rgba(${v.join()},`]))]));
export const shades = (k) => S[k] || S.green;
