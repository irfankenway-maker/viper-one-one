// The serious radio (modern style), second part: the helicopters, Singapore, the giants and the big air targets. Same form and same rules as script10.js.
// In the helicopters' own war (hi_h_patrol, war_h_*, hw_street to hw_duel) and in hx_* nothing names a place, a number or who the passengers are: those missions are made up.
export default `
# hi_apache
S: Viper One-One, Skywatch. Hammer Two-Six is surrounded at the ford, with wounded. | V: Copy. Two minutes out, staying low.
S: Viper One-One, Skywatch. Nobody else can reach that outpost. It's you or nobody. | V: Copy. Tell them I'm coming.
V: Skywatch, Viper One-One, in the canyon. | S: Copy. Hammer's nearly out of ammunition. I've lost contact with them twice. | V: Then I'll hurry.
S: Viper One-One, Skywatch. Eleven people at the ford, some of them can't walk. | V: Copy, eleven. We bring back eleven.
# hx_1
H: Any station, Hammer Two-Six! We're surrounded! | V: Hammer, Viper One-One, coming in low behind you. Mark your position. | H: Green smoke! Everything past it is hostile. Cleared hot!
H: Viper, Hammer. We're on our last magazines. | V: Copy. Stay behind your smoke. | H: We're behind it. Cleared hot!
# hx_1c
H: They're falling back. We have time to load the wounded. | V: Copy. Load them. | S: Viper, the way out is west along the river, and it's blocked.
H: Outpost's holding. Everybody's still here. | V: Copy, Hammer. Get them on the trucks. | S: More of them in the river bend, Viper.
# hx_2
S: Armor and guns in the river bend, between Hammer and home. | V: Copy. Missiles for the armor, guns for the rest. | H: Hammer's behind you. Cleared hot!
S: They've closed the canyon behind the bend. Anti-air with them. | V: Copy. Staying low. | H: We're holding short. Cleared hot!
# hx_2c
H: Road's open. We're moving! | S: Viper, new contact, low and fast, coming up the canyon. | V: Copy. I hear it.
S: The bend's clear. Hammer, go. | H: Rolling! | S: Viper, heavy gunship lifting off behind the ridge.
# hx_3
Q: This is my canyon. You should have stayed high. | V: Skywatch, heavy gunship on my nose. | S: That's Kodiak. Nobody's ever brought him down. Keep moving.
Q: Turn around, and the trucks can go. | V: The trucks go either way. | S: That's Kodiak, Viper. Rockets, guns and seekers. Don't trade hits.
# hx_3c
S: Kodiak's down. | H: The way's clear! | V: Copy. Go, Hammer. I'm right above you.
V: Splash one gunship. | S: Confirmed. Hammer's out of the canyon. | V: Count them, Hammer. | H: Eleven, Viper. Eleven.
# hx_half
H: They're getting close, Viper! We can't hold much longer!
H: We've lost the east wall! Get them off us!
# hx_low
H: They're inside the wire! Now, Viper!
S: The outpost's about to fall! Hit the closest ones, now!
# hx_lock
S: Seeker on you! Break!
S: He's locking you up! Flares, or roll!
V: Spiked by the gunship. Stand by to break.
S: Lock warning! Get behind something!
V: He has a lock. Moving.
# hx_ph1
S: Good hits, he's smoking! Stay on him! | Q: It takes more than that.
Q: You can shoot. Good. | S: He's changing his attack. Watch for rockets!
# hx_ph2
S: He's burning! Finish it! | Q: Not yet. Not to you.
Q: My crew stays with me. All of us. | S: One more push, Viper!
# hx_flr
S: He's flaring! Go again!
V: Decoyed. Switching to guns.
S: Missile's gone for the flares. Close in!
Q: Flares. Again.
# hx_chat
H: We can hear your rotors, Viper. Don't leave.
H: Keep it coming! They can't lift their heads!
S: Your dust's hiding you, Viper. Use it.
S: Watch your tail. There's no room back there.
D: Helicopter! Get under cover!
D: Rockets! Use the rockets on it!
D: I hear it, but I can't see it!
D: It's behind the houses! No, the other side!
V: Taking small arms fire. Nothing serious.
V: Repositioning. Coming around the other side.
V: Hammer, keep your heads down. Rounds close to you.
H: That was close, Viper. Good close. Keep going.
S: Movement left of you, low.
V: Eyes on. Slowing down.
D: Don't run in the open! It'll cut you down!
H: Wounded are stable. Take your time, but not too much.
# win_apache
S: Hammer Two-Six is out. All eleven. Come home. | V: Copy, all eleven. RTB.
H: Nobody left behind, Skywatch. I say again, nobody left behind. | S: Copy, Hammer. | V: Good. That's good.
# loss_apache
S: The outpost's gone. Break off, Viper. | V: Copy.
S: Hammer Two-Six is off the air. Come home. | V: Did they know I was close? | S: They heard you.
# hi_h_sabil
S: Viper One-One, Skywatch. Hammer's pinned in Sabil, enemy infantry in the houses on both sides. | V: Copy. Find the windows that are firing.
S: Viper, Skywatch. There are families in the cellars of that town. | V: Copy. I'll be careful where I shoot.
V: Skywatch, Viper One-One, over Sabil. Taking fire from the houses. | S: Copy. Hammer's right below you.
# hs_1
H: Viper, Hammer Two-Six! They're in the houses, both sides of the street! | V: Copy. I see muzzle flashes. | H: We're flat on the ground. Cleared hot!
H: We can't move, Viper! Windows and roofs! | V: Stay down. Working the windows. | H: Cleared hot!
# hs_1c
H: Street's clear. Moving up. | S: Viper, wounded at the market. They need you on the ground. | V: Copy. Coming to them.
H: Windows are quiet. | S: Six wounded at the market. No road out. | V: Then I'll land.
# hs_2
H: Six wounded, green smoke at the market. One of them won't last. | V: Copy. Put that one on first.
S: Set down at the smoke. The aid station's north, by the pump field. | V: Copy. I'll be quick.
# hs_2c
S: All six are with the doctors. | V: And the bad one? | S: In surgery. Alive.
H: The aid station has them. All six. Thank you, Viper. | V: Copy, Hammer. Back to you now.
# hs_3
S: Last street. Armor, and more infantry in the houses. | V: Copy. Armor first. | H: We're holding short. Cleared hot!
H: One street to the gate, and it's full of them. | V: Copy. Stay behind me. | H: Cleared hot!
# hs_3c
H: We're through the gate. All of us. | V: Copy, Hammer.
S: Sabil's clear. People are coming out of the cellars. | V: Copy. Holding fire.
# win_h_sabil
S: Hammer's out, the wounded are out. Come home, Viper. | V: Copy. RTB.
H: The sixth one woke up, Viper. | V: Thank you for telling me.
# loss_h_sabil
S: Hammer's off the air. Come home. | V: Copy.
S: They couldn't hold the street. RTB, Viper. | V: Write their names down. | S: I have them.
# hi_h_city
S: Viper One-One, Skywatch. Hammer's going house to house in the Old Quarter. They need eyes and guns above them. | V: Copy. On my way.
S: Viper, Skywatch. Three hundred civilians are sheltering in the cathedral. Hammer's trying to reach them. | V: Copy. We'll get them there.
V: Skywatch, Viper One-One, low over the Old Quarter. | S: Copy. Watch the upper floors.
# hc_1
H: We're pinned in the street! Rifles in the upper windows! | V: Copy. Which side? | H: Both sides! Cleared hot!
H: They're above us, Viper! | V: Copy. I'm above them. | H: Cleared hot!
# hc_1c
H: First street's clear. | S: More of them on Cathedral Street, with armor. | V: Copy.
H: Moving on to the cathedral. | V: Copy. Stay close to the walls.
# hc_2
H: Cathedral Street! Armor in front, rifles upstairs! | V: Copy. Armor first. | H: Cleared hot!
S: Civilians are inside the cathedral. Nothing goes near it. | V: Copy. Shooting away from it. | H: Cleared hot!
# hc_2c
H: We're inside. Three hundred people in the cellar, all alive. | S: Copy, three hundred. Viper, contact, one heavy helicopter from the north.
H: Hammer has the cathedral. | S: Viper, gunship inbound. It looks like Kodiak. | V: Copy. Turning north.
# hc_3
Q: I walked four days out of that canyon. I had time to think about you. | V: You could have stayed home. | S: That's Kodiak. Keep moving, Viper.
Q: You left me alive. That was a mistake. | V: It wasn't a mistake. | S: Heavy gunship, nose on!
# hc_3c
S: Kodiak's down. There's a parachute. | V: Copy. Leave him be.
V: Splash one. | H: The street's safe, Viper. We're bringing them out. | V: Copy. Covering.
# win_h_city
S: Three hundred people walked out of that cathedral. Come home. | V: Copy, three hundred. RTB.
H: Old Quarter's ours. | V: Copy. Get some sleep, Hammer.
# loss_h_city
S: We've lost Hammer. Come home, Viper. | V: Copy.
S: The street's gone. Break off. | V: And the cathedral? | S: I don't know.
# hi_h_velm
S: Viper One-One, Skywatch. A medical team's trapped in Velm. The road's buried and the enemy's in the village. | V: Copy. I'll land.
S: Viper, Skywatch. Twenty below in Velm. They've been outside for an hour. | V: Copy. Going direct.
V: Skywatch, Viper One-One, over Velm. Visibility's poor. | S: Copy. Look for green smoke.
# hv_1
M: Viper, this is Mercy. Six of us, at the green smoke. They're shooting at us. | V: Copy, Mercy. Stay low. I'm coming down to you.
M: They're in the houses across the street! | V: Copy. I'll clear them, then I'll land. Don't run until I'm down.
# hv_1c
M: We're down safe. All six. | V: Copy, Mercy. | S: They're asking to go back for the others. | V: I'll go.
S: The medical team's out. | V: Copy. Who's left in there? | S: Hammer and eight villagers.
# hv_2
H: Hammer's in Velm, on foot. They have the houses, we have the snow. | V: Copy. Working the houses. | H: Cleared hot!
S: Hammer walked eleven hours over the pass to get there. | V: Then let's not waste it. | H: We're pinned, Viper. Cleared hot!
# hv_2c
H: Village's clear. We're getting warm. | S: Eight villagers at the north end, Viper. | V: Copy. Last trip.
H: That was all of them. | V: Copy. Going for the villagers.
# hv_3
S: Eight villagers at the smoke. The youngest is six. | V: Copy. I'll be gentle.
S: Last pickup. The enemy's coming back up the road. | V: Copy. Keep them low until I'm on the ground.
# hv_3c
S: That's all of them. Velm's empty. | V: Copy. Nobody left? | S: Nobody left.
M: All eight are with us. The little one's asleep already. | V: Copy, Mercy.
# win_h_velm
S: Fourteen people, Viper. Fourteen out, none lost. Come home. | V: Copy. RTB.
S: I have no names to write down today. | V: Then close the book, Skywatch. Coming home.
# loss_h_velm
S: The smoke's gone out. There's nobody left at the landing zone. | V: I was right there. | S: I know. Come home.
S: We were too late. RTB, Viper. | V: Copy.
# hi_h_quay
S: Viper One-One, Skywatch. Hammer landed at the harbor town at dawn. They're stopped at the first houses. | V: Copy. Getting them moving.
S: Viper, Skywatch. We need that harbor. There's medicine on a ship out there and nowhere to unload it. | V: Copy.
V: Skywatch, Viper One-One, over the islands. | S: Copy. Hammer's in the main street.
# hq_1
H: Pinned in the main street, Viper! | V: Copy. I see the windows. | H: Cleared hot!
H: They're in the houses all the way up the street! | V: Copy. Stay flat. | H: We're flat. Cleared hot!
# hq_1c
H: Street's clear. | S: Viper, one of our transports went down inland. Four survivors. | V: Copy. Give me the heading.
S: Mayday call from the plantation. Crew of four on the ground. | V: Copy. Going for them.
# hq_2
T: Mayday, Atlas crew, four of us, on foot. They're searching for us. | V: Atlas, Viper One-One. Stay hidden until you hear me.
S: They're at the plantation. The enemy's seen the smoke too. | V: Copy. I'll get there first.
# hq_2c
S: Atlas crew's at the aid station. All four. | V: Copy. | S: Hammer needs you back at the harbor.
T: We're down. Thank you, Viper. We'd stopped hoping. | V: Don't do that. Turning back to the harbor.
# hq_3
S: Counterattack at the harbor. Armor, trucks and helicopters. Hammer has the sea behind them. | V: Copy. In hot. | H: Cleared hot!
H: They want the harbor back! | V: Copy. Hold the quay. | H: Holding. Cleared hot!
# hq_3c
H: They're pulling back. The harbor's ours. | V: Copy, Hammer.
S: The harbor holds. First ship's coming in. | V: Copy.
# win_h_quay
S: Forty tons of medicine, coming ashore. Come home, Viper. | V: Copy. RTB.
S: Hammer holds the harbor. The Atlas crew's asking to fly again tomorrow. | V: Copy. Of course they are.
# loss_h_quay
S: The line at the harbor's gone. Come home. | V: Copy.
S: Hammer's not answering. I'll keep trying. RTB. | V: Copy, Skywatch.
# hi_h_hesk
S: Viper One-One, Skywatch. Armored column on the road to Hesk. Forty houses, all occupied. | V: Copy. Stopping them in the fields.
S: Viper, Skywatch. Hammer has two trucks between that column and the village. | V: Copy. I'm on my way.
V: Skywatch, Viper One-One, over the Brenholt Plain. I have dust on the road. | S: That's them.
# hf_1
H: Tanks in the corn, Viper! | V: Copy. Tally the lead tank. | H: Nobody's in front of us. Cleared hot!
H: The column's here, and we can't stop it. | V: I can. | H: Cleared hot!
# hf_1c
H: Column's stopped. | S: Viper, their infantry got into the village. | V: Copy. House by house.
S: Column's destroyed. Survivors are in the houses. | V: Copy. Going slow.
# hf_2
H: We're in the village and so are they. | V: Copy. Mark the houses. | H: They're the ones firing. Cleared hot!
H: Pinned again, by the square! | V: Copy. Two minutes. | H: Cleared hot!
# hf_2c
H: Hesk is clear. | S: Viper, heavy rotor noise from the north. | V: Copy. I know who that is.
S: The village is ours. One contact, fast. | V: Copy. Kodiak.
# hf_3
Q: You're defending a village. I used to have one. | V: Then don't do this. | Q: It's too late for that. | S: Keep moving, Viper!
Q: We keep meeting. | V: Yes. | Q: One day one of us won't walk away. | S: Kodiak's nose on!
# hf_3c
S: Kodiak's down, in the fields. Someone's climbing out. | V: Copy. Holding fire.
V: Splash one gunship. | S: Confirmed. Hesk is safe.
# win_h_hesk
S: Every house in Hesk still stands. Come home. | V: Copy. RTB.
H: The whole village is outside, Viper. They're just standing there, looking up. | V: Copy. One pass, then home.
# loss_h_hesk
S: They're in the village. It's over. | V: Copy.
S: Hesk is lost. Most of the people got out. | V: Most. | S: Come home, Viper.
# hx_nest
S: New positions in the houses ahead.
H: More of them, further up the street!
H: Windows! Both sides!
S: They're moving into the next houses, Viper.
V: Movement in the windows. Working it.
# hx_rpg
S: Rocket! Break!
H: Rocket, from the window!
V: Rocket in the air. Moving!
S: Rocket team in the houses! Move, Viper!
D: Fire! Hit the helicopter!
H: They have rockets up there, watch out!
# hx_land
S: You're over the spot. Hold it there.
V: Setting down.
H: They see you. They're moving to you now.
S: Hold steady. They're running to you.
V: Holding. Get them in.
# hx_hot
S: The landing zone's hot. Clear it first.
H: Don't land yet! They're covering the whole field!
S: They're firing on the landing zone from all sides. Suppress them first.
V: Landing zone's hot. Clearing it.
# hx_cold
S: Landing zone's cold. Go in now.
H: It's quiet. Now, Viper!
V: Landing zone's cold. Going in.
S: You're clear to land. Make it fast.
# hx_up
S: That's everybody. Go, go!
V: Everyone's in. Lifting.
S: All aboard. Get out of there.
V: Hold on back there. We're leaving.
# hx_ride
V: Stay with me back there. Few minutes.
S: How are they? | V: Quiet. Holding hands.
V: Flying smooth. They've had enough today.
S: The aid station's ready for you.
V: Keep pressure on that wound. We're close.
S: You have people on board, Viper. No risks. | V: Copy. No risks.
# hx_hold
H: We're taking heavy fire! We need you now!
H: They're cutting us off! Hit those windows!
S: Hammer's taking casualties. Hurry, Viper.
H: We can't hold this, Viper!
# hx_last
H: We're out of time, Viper!
S: They can't take any more. Everything you have, now!
H: This is it. If you have anything left, use it!
S: Hammer's about to break. Now, Viper!
# hit_nest
H: Window's clear! Next one!
H: Good hit! They've stopped firing!
S: House is clear.
V: Position's down.
V: Good hit. Shifting.
H: That's the one that had us pinned. Thank you.
D: They hit the house! Get out!
S: One position less.
V: Window's quiet.
H: Moving up!
# hi_h_patrol
S: Viper One-One, Skywatch. Several calls for help and one helicopter. Closest one first. | V: Copy. Send it.
S: Viper One-One, Skywatch. Low level all the way. They're watching the sky. | V: Copy. Staying in the dirt.
V: Skywatch, Viper One-One, airborne. What do we have? | S: Friendlies in trouble. More than I like. | V: Copy. One at a time.
S: Viper, Hammer's asking for you. | V: Copy. Tell them I'm lifting now.
S: Viper One-One, Skywatch. Nobody else can fly in this. | V: Copy. Then it's me.
S: Good to have you up, Viper. It's been a bad day down there. | V: Then let's change it.
# war_h_new
S: One helicopter for the whole front, Viper. | V: Copy. We'll make it do.
S: New sector. The people on the ground haven't seen one of ours in weeks. | V: They will today.
S: Maintenance has cleared your aircraft. | V: Copy. Thank them for the night shift.
S: Viper, this starts again from the beginning. | V: Copy. First call.
# war_h_on
S: Fueled and loaded. How are you holding up? | V: Good. Who's next?
S: Maintenance counted the holes. None of them hit anything important. | V: Copy. Patch it and go.
S: They're moving anti-aircraft teams in to stop you. | V: Copy. Then I stay lower.
S: You slept for nine minutes, Viper. | V: It'll do.
S: The people you brought in are asking for you. | V: Later. Next call.
S: Wounded are out, supplies are in. Sector's holding. | V: Copy. Next one.
S: You've been shot at in every sector so far. | V: So has everyone I'm flying for.
# war_h_deep
S: Nobody's flown this many in a row. | V: Nobody's had to.
S: They have your description, Viper. They're hunting you. | V: Copy. Keep moving.
S: I've stopped counting your flights. I count the people. | V: What's the number? | S: High.
S: Your hands are shaking. I can hear it in the transmit key. | V: They're steady when it matters.
# hw_street
H: They're in the houses, Viper, and we're in the street! | V: Copy. Stay down. | H: Cleared hot!
S: Dug-in infantry on both sides of the road. Hammer can't move. | V: Copy. Working the windows. | H: Cleared hot!
H: Taking fire from the upper floors! | V: Copy. I see them. | H: Cleared hot!
H: We have people hit and we can't reach them! | V: Copy. I'll get you the space. | H: Cleared hot!
# hw_street_c
H: Street's clear. Moving up. | V: Copy. Slowly.
S: Good work. Hammer's moving again. | V: Copy.
H: We've got our people back. Thank you, Viper. | V: Copy, Hammer.
H: They've pulled out. The street's ours. | V: Copy. Watch the corners.
# hw_lift
S: People waiting at the green smoke. No road out. | V: Copy. I'll get them.
H: We have people here who can't walk, Viper. | V: Copy. I'll come to you.
S: Clear the landing zone, pick them up, bring them home. | V: Copy.
S: They've been waiting for hours. They've stopped answering the radio. | V: Copy. Going direct.
# hw_lift_c
S: They're all down safe. | V: Copy. All of them? | S: All of them.
H: They made it, Viper. | V: Copy. Go and sit down, Hammer.
S: Everyone's with the doctors. | V: Good. What's next?
S: Pickup complete. No losses. | V: Copy.
# hw_hold
H: They're coming, and there are a lot of them! | V: Copy. I'm with you. | H: Cleared hot!
S: Hammer has to hold here. There's nothing behind them but wounded. | V: Copy. We hold. | H: Cleared hot!
S: Armor and trucks, straight at our line. | V: Copy. Armor first. | H: Cleared hot!
H: We've been told to hold until help arrives. | V: Help's here. | H: Then you're cleared hot!
# hw_hold_c
H: They're turning back. We held. | V: You did, Hammer.
H: Still here, Viper. All of us. | V: Copy. All of you.
S: The line's holding. | V: Copy.
H: It's gone quiet. | V: Stay sharp. Get some water.
# hw_hunt
S: Enemy column, stopped to refuel. | V: Copy. Before they start again.
S: Armor, fuel and ammunition in one place. | V: Copy. In hot.
H: Column ahead of us! If they get moving, we can't stop them! | V: Copy. They won't. | H: Cleared hot!
S: Break up that column before it reaches our lines. | V: Copy.
# hw_hunt_c
S: Column destroyed. | V: Copy.
H: Nothing's moving out there. | V: Copy, Hammer.
S: That was an attack that won't happen. | V: Good. Next.
# hw_duel
Q: You again. | V: Go home, Kodiak. | Q: This is home. | S: Heavy gunship, nose on!
S: Viper, one heavy gunship. It's Kodiak. | V: Copy. Engaging. | Q: No talking today.
Q: They gave me another crew. I promised to bring them back. | V: Then turn around. | S: He's not turning, Viper!
Q: You could have shot me on the ground, last time. | V: I know. | S: Kodiak's hot! Defend!
# hw_duel_c
S: Kodiak's down. The crew's getting out. | V: Copy. Leave them.
S: Splash Kodiak. | V: Copy. Is he moving? | S: He's walking.
H: The gunship's down! | V: Copy. Back to work.
# win_h_patrol
S: That's all of them, Viper. Come home. | V: Copy. RTB.
S: Every call answered. | V: Every one? | S: Every one. Come home.
H: We're all here because of you, Viper. | V: You held on. That's the hard part.
S: Mission complete. Shut it down and sleep. | V: Copy, Skywatch. You too.
# loss_h_patrol
S: We were too late. Come home. | V: Copy.
S: It's over down there. RTB. | V: I almost had them. | S: I know, Viper.
S: Come back, Viper. There's nothing more to do. | V: Copy.
# hi_lioncity
S: Viper One-One, Skywatch. Enemy landing at Marina South, gunboats in the Singapore Strait. | V: Copy. Six million people behind me.
S: Viper, Skywatch. The fighting's in the middle of a living city. Precision only. | V: Copy. Confirming every target.
V: Skywatch, Viper One-One, over Singapore. | S: Copy. They're ashore south of Marina Bay. Push them back into the sea.
# mb_1
H: Hammer's dug in at Marina South. The towers are right behind us. | V: Copy. Attacking away from the city. | H: Cleared hot!
S: Enemy ashore at Marina South. | V: Copy. In hot.
# mb_1c
H: Marina South's clear. | V: Copy, Hammer.
S: Beachhead's gone. Gunboats next, east side. | V: Copy.
# mb_2
S: Gunboats off Marina East, fighters above. | V: Copy both.
V: Tally the boats. | S: Sink them before they reach the bay.
# mb_2c
S: Marina East's clear. | V: Copy.
V: Boats are down. | S: Copy. Mercy's calling, at the port.
# mb_3
M: Viper, Mercy, on the quay at Tanjong Pagar. Vehicles on the port road! | V: Get behind the containers. | M: We're behind them. Cleared hot!
S: Column moving on the container port. Mercy's there. | V: Copy. Intercepting.
# mb_3c
M: They've stopped. | V: Copy, Mercy. Stay in cover.
S: The port's safe. | V: Copy. South side next.
# mb_4
S: Fuel point on Brani, across from Sentosa. | V: Copy. In hot.
V: Fuel trucks on Brani, fighters over the channel. | S: Take both, Viper.
# mb_4c
S: Brani's clear. | V: Copy. What's left?
S: Fuel point's destroyed. They're massing for the bay. | V: Copy.
# mb_5
H: They're coming at the bay with everything! | V: Copy. I'm above you. | H: Cleared hot!
S: Last push, straight at Marina Bay. | V: Copy. It stops here.
# mb_5c
H: The bay's ours. | V: Copy, Hammer.
S: Marina Bay's clear. | V: Copy. City status? | S: Lights are on.
# win_lioncity
S: The island's secure. Come home, Viper. | V: Copy. RTB.
H: People are on their balconies, Viper. Thousands of them. | V: Copy. Tell them it's safe.
S: Singapore's standing. | V: Copy. One look, then home.
# loss_lioncity
S: They're through to the bay. Break off. | V: Copy.
S: We've lost the waterfront. RTB, Viper. | V: Copy. We're coming back for it.
# hi_eastgate
S: Viper One-One, Skywatch. They want Changi. With those runways they can land an army. | V: Copy. They don't get the runways.
S: Viper, Skywatch. East Coast first, then up to Changi. | V: Copy. Pushing.
V: Skywatch, Viper One-One, over the East Coast. | S: Copy. Civilians are still leaving through the terminals. Buy them time.
# ec_1
S: Gunboats off East Coast Park, vehicles on the shore. | V: Copy. In hot.
N: Viper, Anchor. They're landing on the beach! | V: Copy. Pull back from the sand. | N: We're back. Cleared hot!
# ec_1c
S: The beach is clear. | V: Copy.
V: Landing's stopped. | S: Copy. Next group's up the coast.
# ec_2
S: Fighters over the East Coast, vehicles below. | V: Copy. Air first.
V: Contacts along the parkway. | S: All hostile. Engage.
# ec_2c
S: East Coast's clear. | V: Copy. On to Changi.
V: Parkway's clear. | S: Copy.
# ec_3
J: Viper, Sentry. Launchers by the beach, short of the airport. | V: Copy, spiked. | J: We're clear. Cleared hot!
S: Launchers covering the approach to Changi. | V: Copy. Magnum.
# ec_3c
J: Launchers are down. | V: Copy, Sentry.
S: The approach is open. | V: Copy.
# ec_4
S: Gunships over the airport. | V: Copy. Engaging.
V: Rotors over the runway. | S: Hostile. Keep them off the terminals.
# ec_4c
S: Airspace over Changi is clear. | V: Copy.
V: Gunships are down. | S: Copy. One group left, on the ground.
# ec_5
H: Hammer's on the airfield. They're across the runway from us. | V: Copy. Stay on your side. | H: Cleared hot!
S: Last of them. Take the field back. | V: Copy. In hot.
# ec_5c
H: The runway's ours. | V: Copy, Hammer.
S: Changi's secure. | V: Copy.
# win_eastgate
S: Changi's open. Evacuation flights are resuming. Come home. | V: Copy. RTB.
S: First flight's airborne. Three hundred on board. | V: Copy. I'll see them off, then home.
# loss_eastgate
S: They hold the field. Break off. | V: Copy.
S: We've lost Changi. RTB, Viper. | V: Copy. Keep the other runways open.
# hi_nightshift
S: Viper One-One, Skywatch. Enemy forces on Jurong Island. One fire in the wrong place and the whole island goes. | V: Copy. Precision only.
S: Viper, Skywatch. Plant workers are still inside, shutting it down by hand. | V: Copy. I'll cover them.
V: Skywatch, Viper One-One, over Jurong Island. | S: Copy. Launchers first.
# ns_1
J: Viper, Sentry. They've set up launchers between the plants. | V: Copy. How close to the tanks? | J: Close. You're cleared hot. Be careful.
S: Launchers on Jurong Island. | V: Copy. In hot.
# ns_1c
J: Launchers are down. No fires. | V: Copy, Sentry.
S: The sky's open over Jurong. | V: Copy.
# ns_2
S: Gunboats off the south shore, fighters above, no lights. | V: Copy. I have them on infrared.
V: Wakes on the south side. | S: Hostile, Viper. Engage.
# ns_2c
S: The water's clear. Tuas next. | V: Copy.
V: South shore's quiet. | S: Copy. Head west.
# ns_3
N: Viper, Anchor. Heavy vehicles at the end of Tuas. | V: Copy. Get clear. | N: We're clear. Cleared hot!
S: Armor at Tuas. | V: Copy. In hot.
# ns_3c
N: Tuas is quiet. | V: Copy, Anchor.
S: The west side's clear. | V: Copy.
# ns_4
S: Movement on the east side of Jurong Island, bandits above. | V: Copy. Engaging.
V: Vehicles between the pipelines. | S: Hostile. Short bursts, Viper.
# ns_4c
S: East side's clear. One group left. | V: Copy.
V: Clear to the east. | S: Copy.
# ns_5
H: They're coming for the plants! We're right in front of them! | V: Copy. Hold there. | H: Holding. Cleared hot!
S: Final push, at the plants. | V: Copy. It ends here.
# ns_5c
H: They've stopped. The plants are safe. | V: Copy, Hammer.
S: Jurong Island's secure. | V: Copy.
# win_nightshift
S: No fires on the island. Come home, Viper. | V: Copy. RTB.
H: The workers are coming out, Viper. All of them. | V: Copy. Walk them home.
# loss_nightshift
S: They're among the plants. Break off, we can't risk it. | V: Copy.
S: The island's lost. RTB. | V: Copy. Get the workers out.
# boss_in_bomber
S: Viper, massive contact over the city. Six engines, heavy turrets. Codename Colossus. | V: Copy. Taking it apart.
S: Colossus is overhead. If that bay empties, we lose a district. | V: Copy. It won't.
S: Heavy bomber on your scope, bigger than anything on file. Engines and turrets first. | V: Copy. Engaging.
# boss_half_bomber
S: It's losing altitude. Keep hitting it! | V: Copy.
V: Pieces coming off. It's still flying. | S: Stay on it, Viper.
# boss_core_bomber
S: The bomb bay's open! That's your shot! | V: Copy. Going for the bay.
V: I can see the load. | S: Hit it, and get clear!
# boss_down_bomber
S: Colossus is breaking up! Get out from under it! | V: Clear.
S: Colossus is down, in the water. Nobody hurt on the ground. | V: Copy.
# boss_in_ship
S: Battleship in the bay. Codename Leviathan. It can shell every street in the city. | V: Copy. Guns first.
S: Leviathan's in range of the city. Launchers, flak, three main turrets. | V: Copy. Going in low.
S: Viper, that ship's preparing to fire on the harbor. | V: Copy. Engaging.
# boss_half_ship
S: Leviathan's burning. Half its guns are out. | V: Copy. Going again.
V: Fires along the deck. | S: It's listing. Press the attack!
# boss_core_ship
S: The armor's open around the funnel! | V: Copy. Last run.
V: I can see the engine room. | S: Put it in there, Viper!
# boss_down_ship
S: Its back's broken. Leviathan's going down. | V: Copy. Boats for the crew? | S: On their way.
V: It's sinking. | S: Confirmed. The city's out of range.
# boss_in_carrier
S: Contact over the city, wider than two bombers. Codename Broodwing. It's launching drones. | V: Copy. I'll hit the launch cells.
S: Broodwing's overhead. The drones won't stop until it does. | V: Copy. Going in from above.
S: Drone carrier, Viper. Thin out the swarm, then the launch cells. | V: Copy.
# boss_half_carrier
S: Half its engines are out. | V: Copy. Staying on it.
V: Big pieces coming off the wing. | S: Don't let up!
# boss_core_carrier
S: The launch hall's open! It'll close again! | V: Copy. In now.
V: Doors are opening underneath. | S: That's your window, Viper!
# boss_down_carrier
S: Broodwing's breaking up. The drones are falling with it. | V: Copy. Clear.
V: Carrier's down. | S: Confirmed. The swarm's dead.
# boss_in_crawler
S: Viper, a rail battleship in the goods yard. Codename Goliath. | V: Copy. Tracks first.
S: Goliath's main gun needs time to charge. When the barrel glows, get out of the way. | V: Copy.
S: Goliath's rolling for the station. Break the tracks and it stops. | V: Copy. In hot.
# boss_half_crawler
S: It's dragging one side. Half its guns are silent. | V: Copy. Again.
V: Armor plates are coming off. | S: Keep hitting it!
# boss_core_crawler
S: The reactor's exposed, on top! | V: Copy. Coming in from above.
V: I have the reactor in sight. | S: Everything you have, Viper!
# boss_down_crawler
S: The reactor's going! Climb, Viper! | V: Climbing!
V: Goliath's stopped. | S: Confirmed. It won't move again.
# boss_in_cannon
S: Fortress in the bay. Codename Skybreaker. That gun can hit you anywhere. | V: Copy. Generators first.
S: Skybreaker's shielded. Three generators feed the dome. | V: Copy. Taking them out.
S: The red line's its aim. When the line stops, you move! | V: Copy.
# boss_half_cannon
S: The vents open after every shot. That's your chance! | V: Copy. Waiting for the shot.
V: Half the fort's burning. | S: Keep to the rhythm, Viper.
# boss_core_cannon
S: It can't cool down. The breech is open, behind the barrel! | V: Copy. Coming in from behind.
V: The tower's glowing. | S: Hit the breech!
# boss_down_cannon
S: The charge has nowhere to go! Get away from it! | V: Extending!
V: Skybreaker's down. | S: Copy. The sky's ours again.
# boss_in_sovereign
S: Viper, an airborne battleship over the city. Codename Sovereign. Four lift rings hold it up. | V: Copy. Rings first.
S: Sovereign's here. Stay out of the main turrets' arc and break the rings. | V: Copy. Engaging.
S: Its reactor's under the keel, behind shutters. You need the rings down first. | V: Copy.
# boss_half_sovereign
S: It's leaning. It can't hold altitude. | V: Copy. Going again.
S: Half its guns are silent. | V: Copy. Staying on it.
# boss_core_sovereign
S: The shutters are open! Reactor's under the keel! | V: Copy. Going in from below.
V: Reactor in sight. | S: Hit it and get out!
# boss_down_sovereign
S: Sovereign's breaking in two! Get clear! | V: Clear!
S: It's going down, away from the houses. | V: Copy. Good.
# boss_in_moonliner
S: Giant airship overhead, full of drones. Codename Moonliner. | V: Copy. Hangars first.
S: Moonliner's launching. Burn the two hangars under its belly. | V: Copy. In hot.
S: That light isn't the moon, Viper. It's an airship, and it's launching drones. | V: Copy. Engaging.
# boss_half_moonliner
S: Its skin's burning. I can see the frame. | V: Copy. Continuing.
V: Hangars are out. | S: Copy. It's not finished yet.
# boss_core_moonliner
S: The gas cells are exposed! | V: Copy. One pass.
V: I can see the cells. | S: Hit it, and get far away!
# boss_down_moonliner
S: Moonliner's burning, end to end. Get clear! | V: Extending.
S: It's coming down over the water. | V: Copy.
# sky_raid_in
S: Bomber formation, slow and low. Our people are under cover. | V: Copy. Turning to intercept.
S: Heavy bombers on the scope. They're holding over the front. Take them one at a time. | V: Copy. Committing.
S: Bombers with two escorts. No friendlies under them. | V: Copy. Working the formation.
# sky_raid_out
S: Last bomber's down. | V: Copy. Anything behind them? | S: Nothing. You're clear.
V: Splash, last bomber. | S: Confirmed. The raid's broken.
# sky_seer_in
S: Radar aircraft, high and wide. It's guiding everything that shoots at you. | V: Copy. Going for it.
S: Enemy early warning's on station. Take it down and they're half blind. | V: Copy. Climbing.
# sky_seer_out
S: Radar aircraft's down. They've lost their picture. | V: Copy.
V: Splash one, early warning. | S: Confirmed. Their coordination just broke up.
# sky_dog_in
S: Heavy gunship on station. Its guns are on the left side. | V: Copy. Attacking from the right.
H: Gunship overhead. We're under cover, Viper. Take your time. | V: Copy, Hammer. Stay down.
S: Enemy gunship, circling. Friendlies are clear of it. | V: Copy. Engaging.
# sky_dog_out
S: Gunship's down. The guns have stopped. | V: Copy.
H: It's down! We can move! | V: Copy, Hammer. Get your people into cover.
# sky_wisp_in
S: I had two contacts. Now I have none. Stealth fighters, Viper. | V: Copy. Going visual.
S: Stealth fighters in the area. You'll have to get close for a lock. | V: Copy. Eyes out.
# sky_wisp_out
S: That was the last stealth fighter. | V: Copy. Radar's clean? | S: As far as I can see.
V: Splash one stealth. | S: Copy. I never had it on the scope.
# sky_gnat_in
S: Drone swarm inbound! Use the multi-target missiles! | V: Copy. Engaging.
S: Drones, too many to count. Our people are under cover. | V: Copy. Thinning them out.
# sky_gnat_out
S: The swarm's gone. | V: Copy.
S: No drones left. Our people are safe. | V: Copy. Back to the mission.
# hi_redisland
S: Viper One-One, Skywatch. They've landed on every side of the island. | V: Copy. How many positions? | S: It's all on your chart.
S: Viper, Skywatch. The enemy holds ground from Tuas to Changi. The whole island is your area. | V: Copy. Pushing.
# hi_fourbases
S: Viper One-One, Skywatch. Tengah, Sembawang, Paya Lebar and Changi are in enemy hands. | V: Copy. We're taking them back.
S: Viper, Skywatch. Four bases lost in one night. Heavy aircraft over all of them. | V: Copy. In any order? | S: Your call.
# hi_blackout
S: Viper One-One, Skywatch. They came ashore in the dark, all along the coast. | V: Copy. Lights out.
S: Viper, Skywatch. The island's gone dark, and they're dug in from west to east. | V: Copy. Going hunting.
# wi_1
S: Enemy positions are marked on your chart. Take them in any order. | V: Copy. Starting with the nearest.
S: No clock on this one, Viper. Clear them one by one. | V: Copy. One by one.
# wi_2
S: The heavies are circling over the bases. They've nowhere to land. | V: Copy. No hurry, then.
S: Four bases, and what stands between them. You choose the order. | V: Copy. Inbound.
# wi_3
S: Fuel and ammunition, hidden along the coast. Take your time and find it. | V: Copy. Eyes on the ground.
S: What's marked on the chart is all we know. | V: Copy. I'll find the rest.
# wi_1c
S: That was the last position. The island's ours. | V: Copy. All of it.
# wi_2c
S: All four bases are ours again. | V: Copy. Get the crews back in.
# wi_3c
S: The coast's clear, west to east. | V: Copy. Bring the lights up.
# wide_go
S: Enemy position below you. | V: Tally.
S: You're over the next group, Viper. | V: Copy. Setting up.
V: Eyes on the position. | S: Copy. Engage at will.
S: Multiple vehicles, spread out. | V: Copy. Working the edge first.
V: I have them on the ground. | S: Copy. No friendlies in the target area.
S: That's one of the marked positions. | V: Copy. In hot.
# wide_clear
S: Position's clear. Pick your next one. | V: Copy.
V: Nothing moving down there. | S: Confirmed. Check your chart.
S: Good work. The rest are still holding. | V: Copy. Moving on.
S: Clear. Mercy's sending people in. | V: Copy. Tell them it's quiet.
V: Position's down. | S: Copy. Next one's yours to choose.
# wide_half
S: That's half the island. | V: Copy. Fuel's good. Continuing.
S: Halfway, Viper. They're pulling in what's left. | V: Copy.
# wide_last
S: One position left. | V: Copy. Turning for it.
V: Skywatch, how many? | S: One, Viper. Finish it.
# win_redisland
S: The island's clear from Tuas to Changi. Come home, Viper. | V: Copy. RTB.
H: We've got people out on every balcony, Viper. | V: Copy, Hammer. Tell them it's over.
# win_fourbases
S: All four runways are ours. Changi's holding a slot for you. | V: Copy. Inbound for landing.
H: Hammer's on the ground at Paya Lebar. The crews are back at work. | V: Copy. Good to hear.
# win_blackout
S: Power's coming back, district by district. | V: Copy. I can see it from here.
H: Quiet all along the coast, Viper. | V: Copy, Hammer. Get some sleep.
`;
