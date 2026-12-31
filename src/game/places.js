// Where the ground fights happen. Every field is a frame: o = the friendly line, dir = the way to the enemy (v), u = to the right of it.
// Spots that turn out to be inside a building or in the water are moved to the nearest free ground, so a field also works on land that is still being built.
import * as L from '../world/layout.js';
const { solids, coast, ground, deckAt, BR, QUAY, PORT } = L, N = [0, -1], S = [0, 1], E = [1, 0], W = [-1, 0];
export const standAt = (x, z) => Math.abs(x) < BR.wide + .6 && Math.abs(z) < BR.half + 8 + BR.ramp ? deckAt(z) + .25 : Math.max(QUAY, ground(x, z));
// front: how far away the enemy line stands. w: half width of the road. sam, radar: places beside the road. guard: what is protected
export const FIELDS = {
  bridge: { name: 'the bridge', o: [0, 62], dir: N, front: 262, w: 9, sam: [[-34, 372], [38, 398], [-40, 296]], radar: [44, 330], truck: [[30, 300], [36, 318], [-30, 330]], guard: [0, -92], side: 1 },
  avenue: { name: 'the avenue', o: [0, -452], dir: N, front: 176, w: 9, sam: [[-46, 134], [48, 136], [0, 372]], radar: [-4, 318], truck: [[-46, 142], [46, 146], [6, 306]], guard: [0, -64], side: 0 },
  south: { name: 'the south avenue', o: [0, 452], dir: S, front: 176, w: 9, sam: [[-46, 150], [48, 150], [0, 372]], radar: [-4, 318], truck: [[-40, 150], [42, 152], [6, 306]], guard: [0, -64], side: 0 },
  port: { name: 'the port', o: [1980, 632], dir: E, front: 178, w: 15, sam: [[60, 250], [-24, 330], [96, 190]], radar: [84, 330], truck: [[26, 226], [32, 244], [44, 264]], guard: [6, -58], side: 1 },
};
// the four new districts. The airport and the goods yard are fought over from two sides
const site = (id) => (Array.isArray(L.SITES) ? L.SITES : []).find((s) => s.id === id) || { guard: [0, 380] };
Object.assign(FIELDS, {
  stadium: { name: 'the Harbour Bowl', o: [-876, -752], dir: E, front: 170, w: 9, sam: [[-128, 26], [118, 40], [0, 262]], radar: [-132, -34], truck: [[-60, 100], [60, 96], [0, 232]], guard: site('stadium').guard, abs: true, side: 1 },
  power: { name: 'the power station', o: [2330, -496], dir: W, front: 176, w: 16, sam: [[50, 232], [-50, 252], [52, 124]], radar: [-50, 196], truck: [[30, 214], [38, 226], [-34, 150]], guard: site('power').guard, abs: true, side: 1 },
  airport: { name: 'the airfield', o: [-3310, 806], dir: S, front: 160, w: 17, sam: [[60, 214], [-70, 196], [20, 226]], radar: [-20, 216], truck: [[44, 176], [52, 188], [-52, 170]], guard: site('airport').guard, abs: true, side: 1 },
  airport2: { name: 'the airfield', o: [-3310, 754], dir: N, front: 160, w: 17, sam: [[-60, 214], [70, 220], [20, 236]], radar: [-20, 232], truck: [[-44, 176], [-52, 188], [52, 170]], guard: site('airport').guard, abs: true, side: 1 },
  rail: { name: 'the goods yard', o: [930, 2070], dir: E, front: 160, w: 15, sam: [[-56, 236], [58, 214], [56, 120]], radar: [54, 246], truck: [[30, 178], [40, 188], [-34, 172]], guard: site('rail').guard, abs: true, side: 1 },
  rail2: { name: 'the goods yard', o: [850, 2070], dir: W, front: 170, w: 15, sam: [[56, 236], [-58, 214], [-56, 120]], radar: [-54, 246], truck: [[-30, 178], [-40, 188], [34, 172]], guard: site('rail').guard, abs: true, side: 1 },
});
// the Hadar Basin
Object.assign(FIELDS, {
  d_gate: { name: 'the refinery gate', o: [1130, -20], dir: N, front: 176, w: 11, sam: [[-54, 134], [56, 150], [0, 330]], radar: [48, 300], truck: [[-40, 150], [42, 152], [30, 300]], guard: [-34, -46], side: 1 },
  d_ref: { name: 'the refinery', o: [1500, -560], dir: W, front: 176, w: 11, sam: [[-46, 210], [48, 232], [0, 372]], radar: [-40, 318], truck: [[-34, 150], [36, 152], [6, 306]], guard: [24, -64], side: 1 },
  d_depot: { name: 'the tank farm', o: [2460, -100], dir: N, front: 176, w: 11, sam: [[-60, 200], [62, 190], [0, 370]], radar: [40, 330], truck: [[-36, 180], [36, 190], [30, 306]], guard: [-30, -50], side: 1 },
  d_wells: { name: 'the pump field', o: [-250, -960], dir: N, front: 176, w: 15, sam: [[-90, 220], [96, 240], [40, 372]], radar: [-60, 330], truck: [[-46, 150], [48, 166], [30, 306]], guard: [30, -60], side: 1 },
  d_pumps: { name: 'the west pumps', o: [-1640, -1250], dir: W, front: 176, w: 15, sam: [[-90, 220], [96, 240], [40, 372]], radar: [-60, 330], truck: [[-46, 150], [48, 166], [30, 306]], guard: [30, -60], side: 1 },
  d_hwy: { name: 'the highway', o: [-20, 0], dir: W, front: 200, w: 12, sam: [[70, 240], [-60, 180], [80, 380]], radar: [60, 330], truck: [[8, 226], [-7, 250], [8, 290]], guard: [30, -60], side: 1 },
  d_hwy2: { name: 'the highway', o: [1260, 0], dir: E, front: 200, w: 12, sam: [[70, 240], [-60, 200], [80, 380]], radar: [60, 330], truck: [[8, 226], [-7, 250], [8, 290]], guard: [30, -60], side: 1 },
  d_town: { name: 'Sabil', o: [-190, 500], dir: W, front: 176, w: 8, sam: [[60, 220], [-60, 240], [0, 380]], radar: [0, 350], truck: [[4, 200], [-4, 230], [4, 280]], guard: [22, -50], side: 1 },
  d_strip: { name: 'the airstrip', o: [1300, 1640], dir: E, front: 176, w: 17, sam: [[-70, 230], [96, 250], [-60, 370]], radar: [-70, 316], truck: [[-44, 170], [50, 190], [60, 290]], guard: [40, -60], side: 1 },
  d_strip2: { name: 'the airstrip', o: [2760, 1640], dir: W, front: 176, w: 17, sam: [[70, 230], [-96, 250], [60, 370]], radar: [70, 316], truck: [[44, 170], [-50, 190], [-60, 290]], guard: [-40, -60], side: 1 },
});
// the Karsk Range
Object.assign(FIELDS, {
  s_road: { name: 'the valley road', o: [-690, 0], dir: W, front: 190, w: 8, sam: [[62, 230], [-60, 180], [66, 380]], radar: [56, 320], truck: [[6, 216], [-6, 240], [8, 290]], guard: [30, -60], side: 1 },
  s_rail: { name: 'the viaduct', o: [930, 0], dir: E, front: 190, w: 8, sam: [[-60, 220], [58, 190], [-62, 360]], radar: [56, 330], truck: [[6, 216], [-6, 240], [8, 290]], guard: [-28, -50], side: 1 },
  s_village: { name: 'Velm', o: [400, 330], dir: W, front: 186, w: 14, sam: [[60, 230], [-62, 240], [0, 400]], radar: [30, 350], truck: [[-34, 170], [36, 190], [20, 300]], guard: [34, -10], side: 1 },
  s_radar: { name: 'the radar shelf', o: [90, -1240], dir: W, front: 180, w: 12, sam: [[-60, 220], [60, 240], [-50, 390]], radar: [48, 340], truck: [[-36, 160], [38, 176], [-30, 300]], guard: [30, -30], side: 1 },
  s_depot: { name: 'the depot', o: [2040, -480], dir: N, front: 180, w: 14, sam: [[-64, 260], [64, 250], [0, 400]], radar: [44, 340], truck: [[-36, 236], [38, 246], [30, 310]], guard: [-34, -40], side: 1 },
  s_strip: { name: 'the airfield', o: [-2300, 1640], dir: E, front: 176, w: 16, sam: [[70, 230], [-66, 250], [60, 390]], radar: [64, 316], truck: [[44, 170], [-44, 190], [40, 290]], guard: [-40, -60], side: 1 },
  s_strip2: { name: 'the airfield', o: [-1000, 1640], dir: W, front: 176, w: 16, sam: [[-70, 230], [66, 250], [-60, 390]], radar: [-64, 316], truck: [[-44, 170], [44, 190], [-40, 290]], guard: [40, -60], side: 1 },
  s_lake: { name: 'the frozen lake', o: [-1500, -560], dir: W, front: 180, w: 15, sam: [[-80, 230], [80, 240], [0, 390]], radar: [-50, 330], truck: [[-40, 160], [42, 170], [30, 300]], guard: [40, -20], side: 1 },
  s_saw: { name: 'the sawmill', o: [2280, 130], dir: S, front: 180, w: 11, sam: [[-66, 220], [66, 240], [40, 380]], radar: [-50, 320], truck: [[-34, 160], [36, 176], [-30, 290]], guard: [-30, -30], side: 1 },
});
// the Maravei Islands
Object.assign(FIELDS, {
  j_port: { name: 'the harbour', o: [-60, -230], dir: E, front: 186, w: 12, sam: [[-34, 262], [50, 340], [-50, 480]], radar: [-58, 380], truck: [[4, 200], [-14, 270], [24, 310]], guard: [-30, -40], side: -1 },
  j_bay: { name: 'the landing beach', o: [-160, 240], dir: E, front: 186, w: 10, sam: [[36, 250], [-20, 330], [40, 440]], radar: [38, 350], truck: [[-14, 180], [20, 210], [6, 300]], guard: [24, -30], side: 1 },
  j_bridge: { name: 'the river bridge', o: [-620, -430], dir: W, front: 236, w: 6, sam: [[60, 270], [-56, 290], [58, 400]], radar: [-60, 370], truck: [[8, 250], [-10, 290], [6, 340]], guard: [26, -30], side: 1 },
  j_strip: { name: 'the jungle strip', o: [-2220, -700], dir: E, front: 186, w: 14, sam: [[-66, 240], [60, 260], [-60, 400]], radar: [-64, 330], truck: [[-40, 180], [44, 200], [90, 300]], guard: [40, -60], side: 1 },
  j_strip2: { name: 'the jungle strip', o: [-1240, -700], dir: W, front: 186, w: 14, sam: [[66, 240], [-60, 260], [60, 400]], radar: [64, 330], truck: [[40, 180], [-44, 200], [-90, 300]], guard: [-40, -50], side: 1 },
  // the Brenholt Plain (world/farm_layout.js, KEEP holds these open)
  f_vale: { name: 'the west swell', o: [540, -540], dir: E, front: 186, w: 14, sam: [[-66, 250], [64, 280], [-60, 410]], radar: [-70, 340], truck: [[-44, 190], [46, 200], [70, 390]], guard: [40, -20], side: 1 },
  f_vale2: { name: 'Corrow Vale', o: [1310, -120], dir: W, front: 186, w: 14, sam: [[66, 250], [-64, 280], [60, 410]], radar: [70, 340], truck: [[44, 190], [-46, 200], [-70, 390]], guard: [-40, -10], side: 1 },
  f_hesk: { name: 'the road to Hesk', o: [-1480, 605], dir: W, front: 186, w: 14, sam: [[60, 260], [-62, 290], [58, 420]], radar: [64, 340], truck: [[44, 190], [-46, 200], [-60, 400]], guard: [40, -10], side: -1 },
  f_dornby: { name: 'the fields at Dornby', o: [270, -1440], dir: E, front: 186, w: 14, sam: [[60, 250], [-62, 280], [58, 410]], radar: [64, 340], truck: [[44, 190], [-46, 200], [-60, 390]], guard: [40, -10], side: -1 },
  f_moto: { name: 'the motorway', o: [-120, 1180], dir: E, front: 186, w: 12, sam: [[-56, 250], [58, 280], [-54, 410]], radar: [60, 350], truck: [[-8, 200], [8, 300], [-8, 400]], guard: [44, -10], side: 1 },
  f_moto2: { name: 'the motorway', o: [1720, 1180], dir: W, front: 186, w: 12, sam: [[56, 250], [-58, 280], [54, 410]], radar: [-60, 350], truck: [[8, 200], [-8, 300], [8, 400]], guard: [-44, -10], side: -1 },
  f_silo: { name: 'the silos', o: [-1470, -1095], dir: W, front: 186, w: 14, sam: [[60, 260], [-62, 290], [58, 420]], radar: [64, 350], truck: [[44, 190], [-46, 200], [-60, 400]], guard: [-40, -10], side: 1 },
  f_bridge: { name: 'the mill bridge', o: [-690, 565], dir: W, front: 240, w: 5, sam: [[52, 300], [-48, 330], [50, 470]], radar: [54, 390], truck: [[36, 230], [-38, 240], [-46, 480]], guard: [-40, 10], side: 1 },
  f_ford: { name: 'the ford', o: [-800, -420], dir: W, front: 260, w: 6, sam: [[54, 300], [-54, 330], [52, 450]], radar: [-58, 420], truck: [[42, 240], [-42, 250], [0, 460]], guard: [40, 0], side: -1 },
  f_farm: { name: 'the fields at Ostley', o: [2030, 660], dir: E, front: 186, w: 14, sam: [[60, 250], [-62, 280], [58, 410]], radar: [64, 340], truck: [[44, 190], [-46, 200], [-60, 390]], guard: [40, -10], side: 1 },
  j_radar: { name: 'the radar station', o: [1200, -1390], dir: W, front: 176, w: 11, sam: [[-66, 210], [66, 260], [-64, 400]], radar: [60, 340], truck: [[-30, 170], [34, 200], [-40, 300]], guard: [30, -20], side: 1 },
  j_village: { name: 'the fishing village', o: [-1370, 935], dir: W, front: 176, w: 12, sam: [[-66, 230], [66, 250], [-50, 380]], radar: [60, 320], truck: [[-34, 170], [36, 190], [-30, 290]], guard: [20, -60], side: 1 },
  j_plant: { name: 'the plantation', o: [560, 700], dir: W, front: 180, w: 12, sam: [[-70, 230], [70, 250], [-60, 390]], radar: [66, 330], truck: [[-36, 170], [40, 190], [-34, 290]], guard: [30, -30], side: 1 },
  j_fuel: { name: 'the fuel point', o: [1530, 1240], dir: E, front: 180, w: 12, sam: [[-66, 230], [64, 250], [-56, 390]], radar: [60, 320], truck: [[-34, 170], [36, 190], [-30, 290]], guard: [30, -20], side: 1 },
});
// Singapore (world/sg_layout.js). sea: where the gunboats of this fight sail, as open water is not at the same place everywhere
Object.assign(FIELDS, {
  sg_south: { name: 'Marina South', o: [360, 1720], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_bay: { name: 'the bay front', o: [300, 880], dir: S, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: 1 },
  sg_east: { name: 'Marina East', o: [2660, 100], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [2860, 900] },
  sg_pagar: { name: 'Tanjong Pagar', o: [-1740, 1940], dir: W, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: -1 },
  sg_brani: { name: 'Brani', o: [-2360, 2700], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [-860, 3500] },
  sg_ecp: { name: 'East Coast Park', o: [9220, -2400], dir: W, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: 1, sea: [9220, -1800] },
  sg_ecp2: { name: 'the East Coast', o: [7360, -1920], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: -1 },
  sg_coast: { name: 'the coast by Changi', o: [12920, -4220], dir: E, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: 1, sea: [13220, -2920] },
  sg_apron: { name: 'the airport', o: [15680, -7320], dir: W, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_changi: { name: 'Changi', o: [15560, -7980], dir: N, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: -1 },
  sg_jurong: { name: 'the plants on Jurong Island', o: [-21760, 3180], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [-22660, 3480] },
  sg_jurong2: { name: 'the south shore', o: [-22120, 2160], dir: N, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: -1, sea: [-22660, 3480] },
  sg_tuas: { name: 'Tuas', o: [-26060, 3720], dir: S, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [-25520, 3420] },
  sg_seraya: { name: 'the east side of Jurong Island', o: [-16400, 1060], dir: E, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: 1 },
  sg_semba: { name: 'Sembawang', o: [-4680, -15580], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_wood: { name: 'Woodlands', o: [-8380, -17760], dir: N, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [-9087, -18467] },
  sg_thom: { name: 'Thomson', o: [-2760, -7180], dir: W, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_pasir: { name: 'Pasir Ris', o: [9560, -11140], dir: W, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [9860, -11660] },
  sg_punggol: { name: 'Punggol', o: [4200, -13980], dir: W, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [4900, -15193] },
  sg_holland: { name: 'Holland', o: [-8000, -4720], dir: W, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_kent: { name: 'Kent Ridge', o: [-7640, 180], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_lim: { name: 'Lim Chu Kang', o: [-17800, -15800], dir: S, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [-18250, -16579] },
  sg_tuas2: { name: 'the north of Tuas', o: [-24580, -1140], dir: N, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_panjang: { name: 'Bukit Panjang', o: [-10460, -11660], dir: N, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_yishun: { name: 'Yishun', o: [-3020, -13900], dir: S, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_ubin: { name: 'Pulau Ubin', o: [12060, -15680], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1, sea: [12310, -15247] },
  sg_tekong: { name: 'Pulau Tekong', o: [22240, -14160], dir: W, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_kallang: { name: 'Kallang', o: [2680, -840], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_tengah: { name: 'Tengah', o: [-14420, -7940], dir: W, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: 1 },
  sg_paya: { name: 'Paya Lebar', o: [5520, -8980], dir: N, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: 1 },
  sg_seletar: { name: 'Seletar', o: [2500, -15500], dir: S, front: 176, w: 11, sam: [[66, 220], [-64, 250], [58, 380]], radar: [62, 320], truck: [[34, 175], [-36, 195], [30, 300]], guard: [30, -20], side: 1 },
  sg_kranji: { name: 'Kranji', o: [-13880, -14880], dir: E, front: 176, w: 11, sam: [[-66, 220], [64, 250], [-58, 380]], radar: [-62, 320], truck: [[-34, 175], [36, 195], [-30, 300]], guard: [-30, -20], side: -1 },
});
// Caldrin Canyon
Object.assign(FIELDS, {
  c_power: { name: 'the foot of the dam', o: [180, 90], dir: E, front: 180, w: 13, sam: [[-62, 230], [60, 250], [-56, 390]], radar: [58, 330], truck: [[-34, 170], [36, 190], [30, 290]], guard: [34, -50], side: 1 },
  c_ford: { name: 'the canyon floor', o: [-180, 90], dir: W, front: 180, w: 13, sam: [[-60, 230], [60, 250], [-56, 400]], radar: [56, 330], truck: [[-34, 170], [36, 190], [30, 290]], guard: [-34, -50], side: 1 },
  c_bend: { name: 'the river bend', o: [-2070, 500], dir: W, front: 180, w: 13, sam: [[-66, 230], [66, 250], [-60, 390]], radar: [60, 330], truck: [[-34, 170], [36, 190], [30, 290]], guard: [34, -40], side: 1 },
  c_strip: { name: 'Redshelf Strip', o: [-2190, -1340], dir: E, front: 186, w: 14, sam: [[-76, 240], [96, 260], [-70, 400]], radar: [100, 330], truck: [[44, 180], [54, 200], [96, 300]], guard: [44, -50], side: 1 },
  c_strip2: { name: 'Redshelf Strip', o: [-830, -1340], dir: W, front: 186, w: 14, sam: [[76, 240], [-96, 260], [70, 400]], radar: [-100, 330], truck: [[-44, 180], [-54, 200], [-96, 300]], guard: [-44, -50], side: 1 },
  c_mine: { name: 'the copper mine', o: [-160, 1800], dir: W, front: 180, w: 13, sam: [[-70, 230], [70, 250], [-64, 390]], radar: [66, 320], truck: [[-36, 170], [40, 190], [-34, 290]], guard: [34, -30], side: 1 },
  c_hwy: { name: 'the rim highway', o: [-250, 1350], dir: W, front: 190, w: 7, sam: [[-46, 230], [48, 250], [-50, 390]], radar: [50, 330], truck: [[6, 216], [-6, 240], [6, 290]], guard: [-30, -50], side: 1 },
  c_hwy2: { name: 'the rim highway', o: [300, 1350], dir: E, front: 190, w: 7, sam: [[46, 230], [-48, 250], [50, 390]], radar: [-50, 330], truck: [[6, 216], [-6, 240], [6, 290]], guard: [30, -50], side: 1 },
  c_town: { name: 'Merrow', o: [1850, 785], dir: W, front: 180, w: 9, sam: [[-50, 230], [50, 250], [0, 400]], radar: [46, 330], truck: [[-14, 170], [14, 190], [10, 300]], guard: [16, -10], side: 1 },
  c_radar: { name: 'Signal Mesa', o: [1850, -990], dir: W, front: 176, w: 12, sam: [[-66, 210], [66, 260], [-64, 400]], radar: [60, 340], truck: [[-30, 170], [34, 200], [-40, 300]], guard: [30, -20], side: 1 },
});
export const land = (f, u, v) => { const [dx, dz] = f.dir; return [f.o[0] - dz * u + dx * v, f.o[1] + dx * u + dz * v]; };
export const free = (x, z, r) => { if (Math.abs(x) < BR.wide - 2 && Math.abs(z) < BR.half + 8 + BR.ramp) return true; if (coast(x, z) < r + 3) return false; if (Math.abs(x) < BR.wide + 5 && Math.abs(z) < BR.half + 8 + BR.ramp - 20) return false; return !solids.at(x, z, r) && !solids.at(x + r, z, 1) && !solids.at(x - r, z, 1); };
const taken = []; export const clearSpots = () => { taken.length = 0; };
export function spot(x, z, r, keep = true) { const ok = (a, b) => free(a, b, r) && !taken.some((t) => Math.hypot(t[0] - a, t[1] - b) < t[2] + r); let X = x, Z = z; if (!ok(x, z)) { out: for (let d = 4; d < 90; d += 4) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + d * .1, p = x + Math.cos(a) * d, q = z + Math.sin(a) * d; if (ok(p, q)) { X = p; Z = q; break out; } } } if (keep) taken.push([X, Z, r]); return [X, Z]; }
export const lane = (x0, z0, x1, z1, r) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 8); for (let i = 0; i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r)) return false; return true; };
export const LANDMARKS = L.LANDMARKS || [];
