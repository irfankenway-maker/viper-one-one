// Everything said on the radio. Each event has several versions; a version is one or more calls in a row. S Skywatch, H Hammer 2-6, V Viper 1-1, A and B enemy pilots.
export const WHO = { S: ['SKYWATCH', 'ally'], H: ['HAMMER 2-6', 'ground'], V: ['VIPER 1-1', 'self'], A: ['ENEMY PILOT', 'foe'], B: ['ENEMY PILOT', 'foe'] };
export const LINES = {
  checkin: [
    [['S', 'Viper One-One, Skywatch. Radar contact. You are cleared into the box.'], ['V', 'Skywatch, Viper One-One. One F-16, on station.']],
    [['V', 'Skywatch, Viper One-One, checking in as fragged.'], ['S', 'Viper One-One, Skywatch, read you five by five. Merrin is hot. Stand by for tasking.']],
    [['S', 'Viper One-One, Skywatch. You are the only fast mover on station. Good to have you.'], ['V', 'Copy, Skywatch. Viper is ready to work.']],
  ],
  tic_bridge: [
    [['H', 'Any station, any station, this is Hammer Two-Six. Troops in contact, we are pinned at the bridge!'], ['S', 'Hammer, Skywatch. Viper One-One is overhead. One F-16, plenty of ordnance.'], ['H', 'Viper, three tanks, north side of the bridge. We are south side, marked with green smoke. Danger close.'], ['V', 'Tally three tanks. Visual your smoke. Viper is in hot.'], ['H', 'Cleared hot! Heads down, heads down!']],
    [['H', 'Skywatch, Hammer Two-Six! We are taking main gun fire at the bridge. We need air, now!'], ['S', 'Hammer, Skywatch. Viper One-One is one minute out. Mark your position.'], ['H', 'Green smoke is out, south side. Three tanks on the north ramp. Anything north of the water is hostile.'], ['V', 'Viper, contact the smoke. Tally armor on the ramp. In from the south.'], ['H', 'You are cleared hot, Viper! Bring it in!']],
    [['H', 'Viper, this is Hammer Two-Six. We are stuck on the south end of the bridge. Three heavies on the far side.'], ['V', 'Hammer, Viper. Say your mark.'], ['H', 'Mark is green smoke. We are all south of it. Danger close, my initials are Delta Kilo.'], ['V', 'Copy, Delta Kilo. Viper is in.']],
  ],
  tic_avenue: [
    [['S', 'Viper, Skywatch. Armor column moving south on the main avenue, half a mile north of the bridge.'], ['H', 'We hear them. Viper, do not let that column reach us.'], ['V', 'Viper copies. Rolling in on the column.']],
    [['H', 'Viper, Hammer. More armor, on the avenue, straight up the road from us.'], ['S', 'Confirmed. Hostile column, multiple vehicles. Anti-air guns in the mix.'], ['V', 'Tally the column. Watching for guns. Viper is in hot.']],
  ],
  tic_port: [
    [['S', 'Viper One-One, new tasking. Hostile armor in the container port, east side.'], ['V', 'Viper, copy. Port, east side. Turning now.'], ['S', 'No friendlies in the port. You are weapons free on all ground targets.']],
    [['S', 'Viper, Skywatch. They are unloading armor at the harbor. Shut it down.'], ['V', 'Wilco. Viper is inbound to the harbor.'], ['S', 'Be advised, guns on the pier. Stay fast.']],
  ],
  good_hit: [
    [['H', 'Good hit! Good hit!']], [['H', 'Direct hit! That one is burning.']], [['H', 'Splash one tank! Keep it coming, Viper!']], [['H', 'Oh, that was close! Good effect, Viper, good effect!']], [['H', 'Turret just came off that thing!']], [['H', 'On target. Next one, same place.']], [['S', 'Skywatch confirms, vehicle destroyed.']], [['S', 'Good effect on target.']],
  ],
  near_miss: [[['H', 'Short! Adjust north, fifty meters!']], [['H', 'Close, but no effect. Go again.']], [['H', 'Viper, that landed wide. Come around.']]],
  danger: [[['H', 'Too close! Too close! Check your fire, Viper!']], [['H', 'Viper, that was on our side of the smoke! Shift north!']]],
  bridge_clear: [
    [['H', "Good hits! Good hits! Hammer's moving."], ['V', 'Viper copies. Go get it, Hammer.']],
    [['H', 'All three are down! Second squad, on your feet! Hammer is crossing.'], ['S', 'Skywatch copies, Hammer is on the bridge.']],
    [['H', 'That is all of them! Viper, we owe you a drink. Hammer is moving up.'], ['V', 'I will hold you to that. Viper is overhead.']],
  ],
  ground_clear: [
    [['H', 'Column is finished. You just opened the whole avenue for us.'], ['V', 'Viper copies. Coming off target.']], [['S', 'Viper, Skywatch. All ground targets destroyed. Outstanding.'], ['V', 'Viper is off, safe.']], [['H', 'Nothing left moving out there. Nice work, Viper.']],
  ],
  bandits: [
    [['S', 'Viper, Skywatch. Pop-up group, hostile. Fast movers, closing on you.'], ['V', 'Viper is turning in.']], [['S', 'Heads up, Viper. Bandits inbound. Cleared to engage.'], ['V', 'Viper is engaged, defensive for now.']], [['S', 'Viper One-One, new picture. Hostile fighters, inbound to the city.'], ['V', 'Copy. Fight is on.']], [['S', 'Viper, threat group, low, fast. They are coming for you.'], ['V', 'Let them come.']],
  ],
  enemy_talk: [
    [['A', 'Who is hitting the column? How many aircraft?'], ['B', 'Radar shows one.'], ['A', 'One? Check it again.']], [['A', 'There he is. The gray one, over the river.'], ['B', 'He is alone. Take him.']], [['B', 'He is turning inside me!'], ['A', 'Hold him there. I am coming around.']], [['A', 'Command said this sky was ours.'], ['B', 'Tell that to him.']], [['A', 'Stay high. Do not follow him between the towers.'], ['B', 'Too late for that.']], [['B', 'Is it the same pilot who hit the bridge?'], ['A', 'It has to be.']],
  ],
  splash: [
    [['V', 'Splash one.']], [['S', 'Splash one bandit. Good kill, Viper.']], [['V', 'Good kill, good kill.']], [['S', 'Skywatch confirms, one hostile down.']], [['V', "That's a hit. He is going down."]], [['H', 'We saw that from the ground! Bandit is falling!']], [['A', 'I am hit! I am hit! Ejecting!']], [['B', 'We lost another one. Where is he?']], [['A', 'No, no, engine is gone. I am getting out!']],
  ],
  air_clear: [[['S', 'Picture clean. No hostile air.'], ['V', 'Viper copies, picture clean.']], [['S', 'Viper, the sky is yours. Nice shooting.']], [['S', 'All bandits down. Catch your breath, Viper.'], ['V', 'Copy. Back to work in a second.']]],
  last_one: [[['A', 'I am the only one left. Command, I need support!']], [['S', 'One bandit remaining.']], [['B', 'Where did everybody go?']]],
  missile: [[['S', 'Viper, missile in the air! Break, break!']], [['S', 'Launch, launch! Defend!']], [['V', 'Viper is defending!']], [['S', 'Missile on you. Flares, now.']]],
  dodged: [[['V', 'It missed. Viper is still here.']], [['S', 'Missile defeated.']], [['A', 'He slipped it. How?']]],
  flared: [[['V', 'Flares worked. Back in the fight.']], [['S', 'Missile defeated.']]],
  hurt: [[['V', 'Viper is hit. Still flying.']], [['S', 'Viper, you are trailing smoke. Say status.'], ['V', 'Jet is still good. Staying on station.']], [['V', "I took one. I've got it."]]],
  critical: [[['S', 'Viper, one more hit and you are done. Get clear for a moment.']], [['V', 'Lots of warning lights. Not leaving yet.']]],
  down: [[['S', 'Viper One-One, respond. Viper, respond!']], [['H', 'Viper is down! I say again, Viper is down!']], [['S', 'Viper One-One is off my scope. Any station, check for a chute.']]],
  shot_msl: [[['V', 'Fox two.']], [['V', 'Fox two, fox two.']], [['V', 'Fox two. Tracking.']]],
  shot_far: [[['V', 'Fox three.']], [['V', 'Fox three, multiple.']]],
  shot_at: [[['V', 'Rifle.']], [['V', 'Rifle, rifle.']]],
  shot_bomb: [[['V', 'Bombs away.']], [['V', 'Pickle. Weapon away.']], [['V', "Viper, bombs away."]]],
  shot_gun: [[['V', 'Guns, guns, guns.']], [['V', 'Going guns.']]],
  low: [[['H', 'Whoa! He just went under the rooftops!']], [['H', 'That is low, Viper. I like it.']], [['H', 'You feel that? He shook the whole street.']]],
  idle: [[['H', 'Hammer to all squads, check your ammo and keep moving.']], [['S', 'Viper, fuel looks good from here. Hold your station.']], [['H', 'Two-Six actual, we are setting up on the north side.']], [['S', 'Skywatch to all stations, no change to the picture.']], [['H', 'Anybody else think that sunset is kind of pretty?'], ['S', 'Hammer, keep this channel clear.'], ['H', 'Copy. It is, though.']]],
  back: [[['S', 'Viper One-One, Skywatch. You are leaving the area. Turn back to the city.']], [['S', 'Viper, the fight is behind you. Come about.']]],
  wave: [[['S', 'Viper, Skywatch. That was the first wave. More on the way.'], ['V', 'Viper is staying.']], [['S', 'They are not done, Viper. New contacts building to the east.']], [['H', 'They are sending more. Tell me you still have weapons, Viper.'], ['V', 'Always.']]],
};
export const clipId = (who, text) => { let h = 5381; for (const c of who + text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
