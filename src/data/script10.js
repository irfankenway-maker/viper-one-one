// The serious radio (modern style): the city and the maps of the jets. Same form as script1.js. "@modern" marks every line from here on: it is said
// only while radio.vibe is 'modern', and the lines without the mark only while it is 'retro' (radio.js).
// Rules: calm, short, real brevity words, no jokes, no swearing. The war is heavy and nobody enjoys it. Where a call opens a ground fight, the last words are "cleared hot": they are kept if the player is already firing.
export default `
@modern
# hi_bridge
?f16 S: Viper One-One, Skywatch. Radar contact. | V: Skywatch, Viper One-One. Single F-16, on station, weapons safe. | S: Hammer Two-Six is pinned at the Strait Bridge with wounded. Push north, weapons free.
?f18 S: Viper One-One, Skywatch. Radar contact. | V: Skywatch, Viper One-One. Single Super Hornet, on station. | S: Hammer Two-Six is pinned at the Strait Bridge with wounded. Push north, weapons free.
?f35 S: Viper One-One, Skywatch. I only have your transponder. | V: Skywatch, Viper One-One. Single F-35, on station, going dark. | S: Hammer Two-Six is pinned at the Strait Bridge with wounded. Weapons free.
?su37 S: All stations, Skywatch. The Flanker over the strait is friendly. I say again, friendly. | V: Skywatch, Viper One-One. One Flanker, on station. | S: Hammer Two-Six is pinned at the Strait Bridge. Weapons free, Viper.
?f14 S: Viper One-One, Skywatch. Radar contact. | V: Skywatch, Viper One-One. Single Tomcat, on station, wings forward. | S: Hammer Two-Six is pinned at the Strait Bridge with wounded. Weapons free.
S: Viper One-One, Skywatch. Six ambulances are stopped at the Strait Bridge. Some of the people in them have an hour. | V: Copy. Then we do it in less.
V: Skywatch, Viper One-One, checking in as fragged. | S: Viper, your tasking is the Strait Bridge. Armor holds the north end, Hammer holds the south. | V: Viper copies. Pushing.
S: Viper One-One, Skywatch. You're the only aircraft I can give them. | V: Understood. Tell Hammer I'm two minutes out.
# hi_port
S: Viper One-One, Skywatch. Two ships unloaded at the docks before dawn. Fuel and shells for the whole front. | V: Copy. None of it leaves the harbor.
S: Viper, Skywatch. Target is the harbor. Anchor's post is inside the fence line, danger close. | V: Copy, danger close. I'll confirm every drop.
V: Skywatch, Viper One-One, inbound to the docks. | S: Viper, hit the fuel first. Without it, their offensive stops on the road.
S: Viper One-One, Skywatch. Intelligence gives us one chance at these depots. After today, the fuel is with their tanks. | V: Then it ends today.
# hi_power
S: Viper One-One, Skywatch. Surface-to-air battery active at Northgate Power Station. Three hospitals run on that grid. | V: Viper copies. Radar first, then the launchers.
V: Skywatch, Viper One-One. I'm getting spikes from the north. | S: That's the battery at Northgate. Stay low until you have the radar.
S: Viper, Skywatch. We lost two drones over Northgate this morning. Expect launches the moment you're inside ten miles. | V: Copy. Defending early.
S: Viper One-One, Skywatch. If Northgate falls, the city goes dark, and the surgeons with it. | V: Understood. It won't fall.
# hi_stadium
S: Viper One-One, Skywatch. Field hospital at the Harbour Bowl. Two hundred wounded, and enemy vehicles closing. | V: Copy. Put me between them.
S: Viper, Skywatch. The hospital is marked with red crosses. The enemy has seen the crosses. They're still coming. | V: Then so am I.
V: Skywatch, Viper One-One, on station. Who do I have on the ground? | S: Call sign Mercy. Medical staff, and a few rifles. They can't move the patients.
S: Viper One-One, Skywatch. Nobody is coming to relieve Mercy today. It's you. | V: Copy all. Viper is overhead.
# hi_rail
S: Viper One-One, Skywatch. Target is the Central Goods Yard. A full ammunition train, still being unloaded. | V: Copy. Expect secondaries.
S: Viper, Skywatch. Every shell in that yard is meant for our lines by the weekend. | V: Then it stays in the yard.
V: Skywatch, Viper One-One, five minutes from the yard. | S: Viper, be advised. One unidentified fighter at the edge of my radar. It isn't answering, and it isn't leaving. | V: Copy. Watching my six.
S: Viper One-One, Skywatch. Hammer is close to that yard. Give them time to get into cover. | V: Wilco. I'll call my runs.
# hi_airport
S: Viper One-One, Skywatch. Atlas Nine is still on the ground at Meridian Airport, with civilians boarding. Armor is closing from the south. | V: Copy. I'll hold the field until they're up.
T: Any station, Atlas Nine at Meridian. We have families on the ramp and we need more time. | V: Atlas, Viper One-One. You'll have it. Keep loading.
S: Viper, Skywatch. This is the last flight out. There won't be another. | V: Understood. It leaves full.
V: Skywatch, Viper One-One, on station over Meridian. | S: Sentry holds the fence line with one tank. Everything else out there is hostile.
# war_new
S: Viper One-One, Skywatch. Year thirty-one, day one of the new offensive. | V: Copy. Let's make it a short one.
S: Viper, the front moved four kilometers last night. In the wrong direction. | V: Then we move it back.
S: Command has given you the whole sector, Viper. No relief, no second flight. | V: Understood. Send me the first target.
S: Good to have you on the scope, Viper. We start again from the coast. | V: Copy. One sector at a time.
S: Viper One-One, all call signs are back on the net. They're waiting for you. | V: Then let's not keep them waiting.
V: Skywatch, Viper One-One, ready for tasking. | S: Copy, Viper. It's a long list.
S: The last campaign cost us eleven aircraft, Viper. | V: I know their names. Let's go to work.
S: Viper, nobody will order you to fly this one. | V: They don't have to.
# war_on
S: Viper One-One, rearmed and refuelled. How are you holding up? | V: Jet's good. I'm good. Next target.
S: That sector's ours, Viper. The next one's harder. | V: Copy. Send it.
S: They're pulling crews from the north to deal with you. | V: Good. That's crews the north doesn't have to fight.
S: Viper, you've been airborne longer than regulations allow. | V: So have you.
S: New sector, Viper. No friendly radar beyond this line. | V: Copy. You're my eyes.
S: Turnaround was nine minutes, Viper. Your crew hasn't slept either. | V: Tell them I noticed.
S: Resupply reached the forward posts an hour ago. That road was yours. | V: Good. What's next?
S: They've changed their radio codes since your last flight. | V: Then we worry them.
S: Hammer's people have moved up behind you, Viper. They want to know if the sky holds. | V: It holds.
S: Reconnaissance is back. One aircraft of two. | V: Then we use what they brought.
S: Viper, casualty report from the last sector. Lighter than we feared. | V: Not light enough. Continue.
V: Skywatch, Viper's back on station. | S: Copy. Same rules. Watch your fuel, watch your six.
# war_deep
S: Viper, nobody has flown this deep and come back. | V: Then keep talking to me.
S: Every battery they have left is looking for one aircraft. | V: Then they're not looking at Hammer.
S: They've put a price on your tail number. | V: Let them look. We keep moving.
S: I've been doing the arithmetic, Viper. I don't like the numbers. | V: Then don't tell me the numbers.
S: There used to be four of you on this frequency. | V: There still are. I carry the other three.
S: When this sector falls, their whole line has to pull back. | V: Then this is the one that matters.
S: Viper, are you all right to continue? | V: Ask me on the ground.
S: Flight surgeon wants you out of the cockpit. | V: Tell the surgeon tomorrow.
S: I can hear that you're tired, Viper. | V: So are they. Give me a heading.
S: They're talking about you on their net. They sound afraid. | V: Afraid men make mistakes. So do tired ones. Stay sharp.
S: If you go down out here, I can't reach you. | V: I know. Viper's pushing.
S: One more sector, Viper. Then I'm bringing you home. | V: Holding you to that.
# round
S: Same grid, Viper. They've reinforced since your last pass. | V: Copy. New look, same plan.
S: They know your approach now. Come in from another side. | V: Wilco. Changing it up.
V: Skywatch, Viper, rearmed and back on station. | S: Copy. Heavier resistance this time.
S: They've brought better crews forward. Expect them to shoot first. | V: Expecting it.
S: Second wave, Viper. More launchers, less warning. | V: Copy. Keep calling them.
S: They learned from the last one. | V: So did we.
# br_1
H: Any station, Hammer Two-Six, we're pinned at the bridge! Armor and a gun on the north side! | V: Hammer, Viper One-One. Mark your position. | H: Green smoke, south end! All friendlies south of the water! | V: Visual your smoke. Viper's in hot. | H: Cleared hot!
H: Viper, Hammer. I've got six ambulances behind me and nowhere to put them. | V: Copy. Keep them back, keep them low. | H: Everything north of the water is hostile. You're cleared hot!
S: Hammer's south of the bridge, Viper. Armor on the north bank, one anti-aircraft gun. | V: Tally the armor. | H: Friendlies are clear. Cleared hot!
# br_1c
H: North bank's clear! Hammer's crossing. Ambulances, on me! | V: Go. I have the road.
S: Good effect on target. The bridge is open. | V: Copy. Get them across.
# br_2
S: Viper, armored column on the main avenue, moving on the bridge. Radar and launcher in trail. | V: Copy. Radar first. | H: Avenue's all hostile, Viper. Cleared hot!
H: Engines on the avenue, a lot of them! They want the bridge back! | V: I see them, Hammer. Stay in cover. | H: Cleared hot!
# br_2c
S: Column destroyed. First ambulances are through to the hospital. | V: Copy. Keep them rolling.
H: Avenue's clear, Viper. We're moving. | V: Copy, Hammer. I'm right above you.
# br_3
S: Second column, south avenue, fighters overhead. They're trying to cut Hammer off. | V: Copy. Turning south.
H: Viper, contact behind us! South side, armor! | V: Hold there, Hammer. I'm coming to you. | H: Cleared hot, cleared hot!
# br_3c
S: South avenue's clear. Hammer has a road out. | V: Copy. All ambulances, go.
H: We're through, Viper. All vehicles. | V: Copy, Hammer. All vehicles.
# po_1
N: Viper One-One, Anchor, harbor post. Fuel trucks on the pier, armor covering them. They've seen us. | V: Anchor, stay below the wall. | N: We're down. You're cleared hot!
S: First depot, east quay. Anchor's one hundred meters from it. | V: Copy, danger close. Attacking away from Anchor. | N: Cleared hot, Viper!
# po_1c
S: First depot destroyed. | N: Anchor confirms. No casualties here. | V: Good. Stay down.
N: The whole quay's burning, Viper. | V: Keep upwind of it, Anchor. Moving on.
# po_2
S: Gunboats in the strait, running for the bridge. | V: Tally the wakes. Viper's in.
H: Boats on the water, firing on the bridge! | V: Copy, Hammer. Turning west. | H: Nothing friendly out there. Cleared hot!
# po_2c
S: Strait's clear. No survivors in the boats. | V: Copy.
H: Last boat's gone. Bridge is still standing. | V: Good. Back to the docks.
# po_3
S: Last depot, Viper. Two launchers and a radar covering it. Anchor's right across the water. | V: Radar first. | N: We're in the shelter. Cleared hot!
N: Viper, they've brought launchers onto the west quay. We can't stay here much longer. | V: You won't have to. In hot. | N: Cleared hot!
# po_3c
S: All depots destroyed. Their offensive has fuel for one more day. | V: Then it ends tomorrow.
N: Harbor's ours, Viper. Whatever's left of it. | V: You held it, Anchor.
# po_4
S: A fuel convoy got out of the docks before you arrived. South avenue, fighters in cover. | V: Copy. It doesn't reach the front.
S: Viper, break off the docks. Fuel trucks running south, two fighters above. | V: Wilco. Fighters first.
# po_4c
S: Convoy destroyed. | V: Copy. Returning to the docks.
S: Nothing left moving on the south avenue. | V: Copy. One depot remaining.
# pw_1
J: Viper, Sentry, inside the station. Radar and two launchers west of the fence, forty people in here with me. | V: Copy, Sentry. Everyone to the lower level. | J: Moving them now. Cleared hot!
S: You're inside their engagement zone. The radar guides all of it. | V: Copy. Magnum on the radar. | J: Sentry's under cover. Cleared hot!
# pw_1c
J: Launchers are down. We still have power. | V: Copy. Keep it running.
S: First battery's silent. Northgate's holding. | V: Copy. Where's the second?
# pw_2
S: Second battery just radiated, main avenue, close to Hammer. | V: Spiked. Turning in. | H: We're clear of it. Cleared hot!
H: Launchers setting up on our street, Viper! | V: Get your people off that street. | H: We're off! Cleared hot!
# pw_2c
S: No emitters left. You have the sky, Viper. | V: Copy. Climbing.
H: Second battery's burning. Street's ours. | V: Copy, Hammer.
# pw_3
J: They're coming for the station itself. Armor at the fence, gunships behind it. | V: Sentry, hold the building. I'm inbound. | J: We're not leaving. Cleared hot!
S: Main assault on Northgate, Viper. This is what they saved everything for. | V: Copy. All of it's hostile? | J: Everything outside the fence. Cleared hot!
# pw_3c
J: They're pulling back. Station's intact. Lights are on. | V: Copy, Sentry. Well held.
S: Northgate's secure. Three hospitals still have power. | V: That's the report I wanted.
# pw_4
S: Armor assembling at the stadium, fighters overhead. Northgate's their next stop. | V: Then we stop them at the stadium.
S: Viper, they're forming up by the Harbour Bowl. Hit them before they spread out. | V: Copy. Going now.
# pw_4c
S: That formation's broken. | V: Copy. How's Sentry? | S: Still on the air.
S: Stadium's clear. Northgate has a few minutes. | V: I'll use them.
# st_1
M: Viper, this is Mercy! Vehicles on the road, they're firing at the tents! | V: Mercy, get everyone on the ground. I have them. | M: There's nobody of ours on that road. Cleared hot!
S: Light vehicles, fast, four hundred meters from the hospital. | V: Tally. In hot. | M: Please hurry. Cleared hot!
# st_1c
M: It's stopped. We're going back to the patients. | V: Go. I'm staying overhead.
S: Road's clear. No hits on the tents. | V: Copy. Keep watching it.
# st_2
H: Viper, Hammer. Convoy's stopped on the south avenue. Armor ahead, and I have people bleeding in the back. | V: Copy. Stay behind your vehicles. | H: We're down. Cleared hot!
S: Roadblock on the south avenue. The wounded can't wait for another route. | V: Then we open this one. | H: Cleared hot, Viper!
# st_2c
H: Road's open, we're moving! | V: Go, Hammer. Don't stop.
S: Convoy's at the hospital. Mercy has them. | V: Copy.
# st_3
M: They're back, and there are tanks. We can't move these people, Viper. | V: You won't have to. Stay with them. | M: We're staying. Cleared hot!
S: Main assault on the hospital. Armor, one launcher. | V: Viper's in. They don't get past me. | M: Cleared hot!
# st_3c
S: Attack's broken. Mercy reports no losses in the tents. | V: Say again? | S: None, Viper. No losses.
M: It's quiet. We're still operating. | V: Copy, Mercy. Take care of them.
# st_4
S: Launcher on the avenue, covering the ambulance route. | V: Copy. Magnum.
S: They've put a launcher over the evacuation road. Nothing moves until it's gone. | V: Then it goes now.
# st_4c
S: Launcher destroyed. Ambulances are rolling. | V: Copy.
S: Evacuation route's open again. | V: Keep it moving, I'll stay high.
# ra_1
H: Viper, Hammer, outside the goods yard. Ammunition trucks, bumper to bumper. | V: How far back are you? | H: Six hundred meters, behind concrete. Cleared hot!
S: East side first. The ammunition will do most of the work. | V: Copy. Hammer, heads down. | H: Heads are down. Cleared hot!
# ra_1c
S: East side destroyed. Secondaries are still going off. | V: Hammer, status? | H: All here. We felt that.
V: East side's burning. | S: Copy. West side's waking up.
# ra_2
S: Radar and launcher active, west side of the yard. | V: Spiked. Going for the radar.
H: They're trying to drive the rest out through the west gate! | V: Copy. Closing the gate. | H: Cleared hot!
# ra_2c
S: The yard's finished. That was a month of artillery. | V: Good. Somebody gets a quiet month.
H: Nothing's moving in there, Viper. | V: Copy. Moving on.
# ra_3
S: Four trucks got out before the strike. They're on the avenue, next to our ambulances. | V: Copy, danger close. Short bursts. | H: We're clear on the left side. Cleared hot!
H: They're right on top of us, Viper! | V: I have you, Hammer. Stay where you are. | H: Cleared hot!
# ra_3c
S: All trucks accounted for. | V: Ambulances? | S: Not a scratch.
H: Last one's burning. We're all right, Viper. | V: Copy. Good work down there.
# ra_4
S: Armor leaving the south avenue to relieve the yard. | V: Copy. Intercepting.
S: Relief column, Viper. If they reach the yard, they'll save half of it. | V: They won't reach it.
# ra_4c
S: Relief column's destroyed. The yard's alone. | V: Copy. Going back for it.
S: Road's blocked with wrecks. Nobody else is coming. | V: Copy.
# ai_1
J: Viper, Sentry. Armor at the south fence, and families still walking to the aircraft. | V: Keep them walking. I have the armor. | J: Fence line's all hostile. Cleared hot!
S: Armor from the south. They'll have the ramp in range in one minute. | V: Copy. In hot. | J: Cleared hot, Viper!
# ai_1c
T: Atlas Nine. Another forty on board. | V: Copy, Atlas. Keep going.
J: South fence is holding. | V: Copy, Sentry. Watch the north.
# ai_2
S: Radar and launcher, north side. Atlas can't take off under that. | V: Copy. They go first. | J: Nothing friendly up there. Cleared hot!
J: North fence! They have missiles, and they're aiming down the runway! | V: Tally. Viper's in. | J: Cleared hot!
# ai_2c
S: North side's clear. Atlas, the sky's yours. | T: Atlas copies. Closing up.
J: Launcher's destroyed. | V: Copy. Atlas, how long? | T: Two minutes.
# ai_3
T: Viper, Atlas. Doors are closing. I need one more minute on the ground. | V: You'll get it. | J: They're coming from every side! Cleared hot!
S: Everything they have is moving on that aircraft. | V: Copy. Nothing touches the runway. | J: Cleared hot, Viper!
# plane_go
T: Atlas Nine's rolling. | V: Go. I have your wing.
T: Brakes released. Atlas is rolling. | V: Runway's clear. Go.
S: Atlas is moving. Keep them off the runway, Viper. | V: I'm on it.
# ai_3c
T: Atlas Nine, airborne. One hundred and twelve souls on board. | V: Copy, one hundred and twelve. Safe flight.
S: Atlas is climbing out. | J: Sentry has it in sight. That's all of them, Viper. | V: Copy. Now we get you out.
# ai_4
S: Column on the stadium road. The runway's in range in four minutes. | V: Copy. Stopping it on the road.
S: Viper, they've sent a second column. If it reaches the field, Atlas doesn't leave. | V: Understood. Turning.
# ai_4c
S: Column's destroyed. | T: Atlas copies. Last families are boarding.
S: Stadium road's clear. | V: Copy. Back to the field.
# win_bridge
S: Viper One-One, Skywatch. Convoy's delivered. All six ambulances. Come home. | V: Copy. Viper's RTB.
H: Viper, Hammer. We didn't lose anyone in those ambulances. | V: Copy, Hammer. Look after them.
S: The bridge is ours, Viper. | V: For how long? | S: Long enough for the wounded. Come home.
# win_port
S: All depots destroyed. Return to base, Viper. | V: Copy. RTB.
N: Anchor to Viper. Everybody at this post is alive. | V: Best news of the day, Anchor.
S: Their offensive's out of fuel. You just bought us weeks. | V: Let's use them. Coming home.
# win_power
J: Every light's on, Viper. | V: I can see them from here, Sentry.
S: Northgate's secure and the grid's stable. Come home. | V: Copy. RTB.
S: The hospital never lost power, Viper. Not for a second. | V: Copy. That was the mission.
# win_stadium
M: Viper, Mercy. Two hundred and six patients. All alive. | V: Copy, Mercy. All alive.
S: The hospital's secure. Relief's on the road. Come home, Viper. | V: I'll stay until I see them. | S: Copy. Take your time.
M: We never saw your face, Viper. We heard you the whole time. | V: That's enough for me. Take care of them.
# win_rail
S: Yard destroyed, and Wraith's off my scope. Return to base. | V: Copy. Viper's RTB.
V: Skywatch, Viper. Target destroyed. | S: Confirmed. Those shells would have reached our lines on Friday. Come home.
S: Hammer's clear of the yard with everyone. | V: Then we're done here. Coming home.
# win_airport
S: Atlas is over the sea with a fighter escort. Come home, Viper. | V: Copy. RTB.
T: Viper, Atlas Nine. I have a cabin full of people who want to thank you. | V: Get them somewhere safe. That's thanks enough.
S: One hundred and twelve people, Viper. | V: Copy. Bring Sentry out next. | S: Helicopters are on the way.
# win
S: Viper One-One, Skywatch. All tasking complete. Return to base. | V: Copy. Viper's RTB.
S: Mission complete. Good work, Viper. | V: Good control, Skywatch. Coming home.
S: Area secure. You're cleared home. | V: Copy. Safe on weapons.
# loss_bridge
S: We lost the ambulances. All of them. Come home, Viper. | V: Copy.
S: Hammer's not answering. The bridge is gone. RTB. | V: I was right there, Skywatch.
# loss_port
S: Anchor's off the air. The docks are lost. Break off. | V: I heard them. To the end.
S: Harbor's gone, Viper. RTB. | V: Copy. Did anyone get out? | S: I'm still calling.
# loss_power
S: Northgate's down. The whole city's dark. Break off. | V: Copy. I can see it.
S: We've lost the grid. RTB, Viper. | V: The hospitals? | S: On batteries. Come home.
# loss_stadium
S: The hospital's gone, Viper. | V: Say again. | S: It's gone. Come home.
S: Mercy's off the air. There's nothing left to cover. RTB. | V: Copy.
# loss_rail
S: Forward post's overrun. The strike's off. Return to base. | V: Copy. RTB.
S: That ammunition's rolling, Viper. We couldn't stop it. | V: Then we warn the line. Coming home.
# loss_airport
S: Atlas is burning on the runway. Break off, Viper. | V: There were families on it. | S: I know. Come home.
S: Atlas Nine's lost. RTB. | V: Copy.
# loss
S: Mission failed. Return to base.
S: Break off, Viper. That's an order. | V: Copy. Breaking off.
S: We've lost the objective. Come home. | V: Copy, Skywatch.
S: There's nothing more you can do here. RTB. | V: Viper copies.
# ace_in
S: Viper, that lone contact just turned hot. Straight at you, very fast. | W: Viper One-One. I've listened to you for weeks. | V: Then you know I don't talk much. Fight's on.
W: Viper One-One. This is Wraith. | S: Confirmed, it's Wraith. Eleven kills this month. | V: Copy. Engaging.
S: Bandit, single, nose on. Signature matches Wraith. | V: Tally one. | W: Good eyes. Let's see your hands.
W: You killed my wingman over Merrin. | V: I lost three of mine. | W: Then we understand each other. | S: Viper, Wraith's hot. Defend!
S: Wraith's back, Viper. | W: The sea didn't want me. | V: Copy. We finish it here.
# ace_phase2
W: First hit's yours. | S: Wraith's extending. Watch for the re-attack!
S: Good hits! Wraith's staying in the fight. | W: Until one of us falls.
W: Now I know how you fly. | V: Good. So do I.
# ace_phase3
W: One wing's on fire. It still flies. | S: Last push, Viper. Finish it.
S: Wraith's badly hit and turning back in! | V: Punch out, Wraith. It's over. | W: Not while I can turn.
V: You can still walk away from this. | W: To what? | S: Bandit's nose on, Viper!
# ace_fan
S: Three missiles in the air! Break!
S: Multiple launch, head-on! Defend, defend!
V: Three in the air. Defending!
W: Fox three. Fox three. Fox three.
S: Three inbound, Viper! One hard turn, now!
W: Three away. Survive that.
# ace_talk
W: You favor the left turn. It'll cost you.
W: I trained half the pilots you shot down.
W: You check your six too often. Someone was supposed to be there.
V: This one's good, Skywatch. | S: So are you. Stay with it.
W: You're tired. I can see it in the turn.
W: I was born the year this war started. You?
S: Don't follow Wraith low, Viper. That's the trap.
W: Nobody will remember who won today.
V: Lost contact in the sun. | S: Your right, two o'clock, high!
W: Closer. Good.
W: They told me you were a machine. You're not.
V: Speed's good. Bringing the nose around.
W: My country's down there too, Viper.
S: Wraith's bleeding energy. Press!
W: Where are your wingmen, Viper?
V: Come on. Show me the belly.
# ace_alone
W: No escorts now. Yours or mine.
S: His wingmen are down. It's one against one. | V: Copy. Staying in.
# ace_dead
S: Splash one! Wraith's going down! | V: Any chute? | S: One chute. | V: Mark it. Send a boat.
W: Well flown, Viper. | V: You too, Wraith. Get out of there.
W: That's all I had. | V: Eject. Eject!
S: Wraith's down. I repeat, Wraith's down. | V: Copy. That was the best I've seen.
# ace_out
S: Picture's clean. It's over, Viper. | V: Copy. Give me a minute.
V: Skywatch, Viper. Wraith's down. | S: Copy. Every station heard it. Nobody's cheering.
# hi_raid
S: Viper One-One, Skywatch. Target's an enemy base. Dagger flight's inbound, five helicopters, assault team on board. You go in first. | V: Copy. I'll open the door.
K: Viper, Dagger Lead. Five birds, thirty minutes of fuel, one way in. | V: Copy, Dagger. Stay behind me until I call it.
S: Viper, Skywatch. We have one satellite pass of this base, twelve hours old. Expect surprises. | V: Copy. I'll call what I see.
S: Viper One-One, Skywatch. Priority is the air defences. Dagger can't land under fire. | V: Understood. Guns first, then the base.
# hi_nightraid
S: Viper One-One, Skywatch. Night raid. Dagger flight's running dark behind you. | V: Copy. Lights out, sensors on.
K: Viper, Dagger Lead. Five birds, no lights, forty meters off the deck. | V: Copy, Dagger. I have you on infrared.
S: Viper, Skywatch. Searchlights on the towers. If one holds you, every gun will follow it. | V: Copy. Breaking out of any beam.
S: Viper One-One, Skywatch. They don't know we're coming. That lasts until your first shot. | V: Then I'll make it count.
# rd_escort
S: Two bandits, vectoring on Dagger. | V: Copy. Viper's engaging.
K: Dagger's spiked! Fighters on us! | V: Stay low, Dagger. I'm on them.
S: Bandits hot on the helicopters, Viper. | V: They go through me first.
# rd_through
K: Dagger Lead. Five of five, holding outside the wire. | V: Copy. Stand by for my call.
S: Escort's done. Dagger's holding. Go to work, Viper. | V: Copy. Pushing to the base.
# rd_1
H: Viper, Hammer Two-Six, at the main gate. Guns on both sides of it. | V: Visual the gate. | H: All friendlies are outside the fence. Cleared hot!
S: Viper, target area's twelve o'clock. Suppress the defences so Dagger can land. You're cleared hot.
K: Dagger's holding. We can't go in until those guns are down. | V: Copy. Going in now. | S: Viper, you're cleared hot.
# rd_dark
H: Viper, Hammer, at the gate. Searchlights up, guns under them. | V: I see the beams. | H: Take them out. Cleared hot!
S: Kill the lights and the guns, Viper. Dagger needs the dark. You're cleared hot.
# rd_1c
K: Dagger Lead, on final. | V: Copy, Dagger. Landing zone's cold. Go.
H: Gate's open. Hammer's moving up. | V: Copy. Covering you.
# rd_jets
S: Bandits airborne from the base. | V: Copy. Engaging.
S: They got fighters off the ground, Viper. | V: Tally. They won't get far.
# rd_column
H: Armor! Counterattack on the main road! | V: Hold there, Hammer. | H: We're off the road. Cleared hot!
S: Column leaving the base, tanks in front. Stop it before it reaches Hammer. You're cleared hot.
# rd_gunships
K: Enemy gunships over the landing zone! | V: Copy. Dagger, stay on the ground. | K: We're down. You're cleared hot!
S: Gunships over the base, Viper. Check your target, Dagger's in there too. You're cleared hot.
# rd_back
S: Counterattack's broken. Resume the attack on the base. | V: Copy. Turning back in.
H: They're falling back. Base is yours, Viper. | V: Copy, Hammer.
# rd_2
K: Command post's marked. Our team's clear. | V: Copy the mark. | K: Bring it down, Viper. Cleared hot!
S: The base is open. Command post first, then the remaining facilities. You're cleared hot.
# rd_2c
K: Assault team's out. All five birds, everyone on board. | V: Copy, everyone. Go home, Dagger.
S: Battle damage assessment. The base is out of the war. | V: Copy. Dagger, status? | K: Lifting now.
# rd_smoke
S: Smoke over the target. Your locks will take longer. | V: Copy. I'll be patient.
H: They're popping smoke! | V: Copy. Switching to infrared.
V: Smoke on the target. Holding my lock. | S: Copy. Don't rush it.
# rd_out
K: Dagger's outbound, and they're coming after us! | V: Keep going, Dagger. I have your six.
S: Fighters and gunships, pursuing Dagger. | V: Copy. Turning to cover.
# rd_outc
K: Dagger's clear. Five of five. | V: Copy, five of five.
S: Dagger's across the line, everyone on board. | V: Copy. That's what matters.
# rd_lit
S: Searchlight's on you! Break out of it!
V: I'm lit up. Breaking!
K: They have you in the light, Viper! Move!
S: You're illuminated, Viper! Turn, now!
# win_raid
S: Base destroyed. Dagger's home. RTB, Viper. | V: Copy. Coming home.
K: Dagger Lead to Viper. Thirty-one people on board, thirty-one coming home. | V: Copy, Dagger. Good flying.
S: That base won't launch another strike. Return home. | V: Copy. RTB.
# win_nightraid
K: Dagger's feet dry over friendly ground. We never saw you, Viper. | V: That was the idea.
S: Raid complete. No losses. Come home, Viper. | V: Say that again. | S: No losses.
S: They won't know what hit them until sunrise. RTB. | V: Copy. Lights stay off.
# hit_jam
S: Jammer's off the air. Your locks are clean.
V: Jammer's down. Sensors are back.
S: Jamming's stopped.
V: Good tone again. Jammer's gone.
# hit_light
K: One light out.
V: Searchlight's down.
S: That tower's dark. Good.
V: Light's out. Moving on.
# hit_hq
S: Command post destroyed. They've lost control of the base.
V: Good hit, command post.
H: Command post's gone!
S: Their command net just went silent.
# hit_hangar
V: Hangars hit. Secondaries.
S: Hangars destroyed.
S: Good effect on the hangars. Aircraft inside.
H: Hangars are burning!
# hit_farm
S: Fuel storage is burning.
V: Fuel farm's hit. Staying clear of the smoke.
H: Fuel tanks are going up!
S: Good effect on the fuel farm.
# hit_bunker
S: Bunker's breached. Expect secondaries.
V: Good penetration. Bunker's open.
H: Bunker's gone, Viper!
V: Bunker's down.
# hit_ctower
S: Control tower's down.
V: Tower's hit.
J: Tower's down. Nobody's directing them now.
S: They've lost their air traffic control.
# hit_power
S: Power station's destroyed. The base is dark.
V: Generators are down.
H: Power's out across the base!
S: Their radars are on batteries now.
# hit_radome
S: Radar domes destroyed. They're blind to the east.
V: Domes are down.
S: Early warning's gone. Good hit.
V: Good hit on the radar site.
# hit_comms
S: Antennas are down. They can't call for help.
V: Communications are out.
S: Their long-range net's silent.
V: Good hit, antennas.
# hit_refin
S: Refinery's burning.
V: Refinery's hit. Heavy smoke.
H: Refinery's on fire, end to end!
S: That refinery's out of the war.
# hit_silo
S: Missile silo destroyed. That one was aimed at the city.
V: Silo's down.
S: Silo's collapsed. No launch.
V: Good hit. Silo's finished.
# hit_works
S: Aircraft works destroyed.
V: Factory's hit.
S: That was their only assembly line on this front.
V: Production hall's down.
# hit_jets
S: Aircraft destroyed on the ground.
V: Flight line's burning.
H: Direct hit on the flight line!
S: That's a squadron that won't fly.
# hit_drones
S: Drones destroyed on the ground.
V: Drone park's hit.
S: Those drones were fueled and armed. Good hit.
V: Drones are finished.
# hit_depot
S: Supply depot's burning.
V: Good hit, warehouses.
H: Depot's gone!
S: Their supplies are on fire.
# hit_huts
S: Barracks hit.
V: Good hit, barracks.
S: Building's down.
# hit_mpark
S: Vehicle park destroyed.
V: Vehicle park's burning. Multiple secondaries.
H: Their whole motor pool's burning!
S: Good effect on the vehicle park.
# hi_cinder
S: Viper One-One, Skywatch. Work the avenue first. Be advised, five fighters left the north in formation and dropped off my radar. | V: Copy. Cinder Squadron? | S: I think so.
S: Viper, Skywatch. Cinder Squadron has moved to this front. Five aces, never beaten as a group. | V: Copy. Let me know when you see them.
S: Viper One-One, Skywatch. They've committed their best squadron. The target isn't the city. It's you. | V: Understood. Then the city's safe for a while.
# win_cinder
S: Cinder Squadron's gone. All five. Return to base, Viper. | V: Copy. Coming home.
S: The whole front heard it, Viper. They can fly again. | V: Copy. RTB.
# loss_cinder
S: Cinder holds the sky. Break off, Viper. Live. | V: Copy. Extending.
S: Disengage, Viper. That's an order. | V: Copy. They'll be back. So will I.
# boss_in_squad
S: Viper, five contacts, line abreast, nose on. It's Cinder Squadron. | R: Viper One-One, Regent. We've studied every flight you've made. | V: Then you've seen how they end.
R: Cinder flight, Regent. Single target. Lancet, Talon, press. | L: Lancet's in. | S: Five aces, Viper. Take them one at a time.
S: Cinder's here. All five. | V: Copy. Tally five. | R: No speeches, Viper. Cinder, engage.
# sq_go_regent
R: Regent's engaging. Hold the flanks.
S: Their leader's on you, Viper. Watch for the sudden stop!
R: This one's mine.
# sq_go_lancet
L: Lancet's in. Three away!
S: Lancet's turning in. Expect multiple launches!
L: I have tone. Firing!
# sq_go_talon
G: Talon's in. Guns only.
S: Talon's closing for guns! Keep moving!
G: Close enough to see you now.
# sq_go_hush
U: Hush, behind target.
S: I've lost one of them. It's Hush. Check your six!
U: No radar. No warning. Turn around.
# sq_go_mantle
E: Mantle's pressing. Countermeasures ready.
S: That's Mantle. Heavy on flares. Get close!
E: Your missiles won't reach me, Viper.
# sq_flip
S: Regent's reversed! Nose on, break!
V: Regent stopped in mid-air. Breaking!
R: You overshot.
S: Overshoot! Regent's behind you, defend!
# sq_wall
R: Cinder, form on me. Line abreast. | S: They're regrouping. Turn and face them, Viper!
S: They're extending together. This is a head-on pass! | R: Weapons free. All of you. | V: Copy. Taking it head-on.
# sq_talk
R: Keep the pressure on. He has to breathe some time.
L: Target's defending. I nearly had him.
G: He bleeds speed in the left turn.
U: He's looking at you, Lancet. I'm in position.
E: Mantle's drawing fire. Take the shot.
R: Discipline, Lancet. Wait for the angle.
S: Two engaged, three waiting. Pick one, Viper.
V: Five on the scope. Working the closest.
R: You fly alone, Viper. That's your weakness.
L: Regent, I have the angle. Request permission.
G: He doesn't panic. Watch yourselves.
S: Two more turning in from the west!
# sq_alone
S: Only Regent's left. | R: Four pilots. I trained every one of them. | V: Then stop this. | R: You know I can't.
R: Cinder is one aircraft now. | V: Same as Viper. | R: Then nobody else has to die for this. Come on.
# sq_last
S: One left, Viper. | V: Copy. Finishing it.
V: Four down. | S: Copy, four. One more.
# sq_dead_regent
R: Well flown. Look after your own, Viper. | V: What's left of them.
S: Splash Regent! Their leader's down! | V: Copy.
# sq_dead_lancet
L: I'm hit! Ejecting! | S: Good chute. Lancet's out.
S: Splash Lancet! | V: Copy. One less to watch.
# sq_dead_talon
G: Lost control. Talon's out. | V: Splash one.
S: Talon's going down! | V: Copy. Next.
# sq_dead_hush
U: How did you see me? | V: I learned to look.
S: Hush is down! My picture's clear. | V: Copy.
# sq_dead_mantle
E: Out of flares. Mantle's hit! | V: Splash one.
S: Mantle's going down! | V: Copy. Moving to the next.
# sq_out
S: Picture's clean. Cinder Squadron's gone. | V: Copy. How many chutes? | S: Three. | V: Send the boats.
S: Every station's listening, Viper. Five down. | V: Tell them to keep flying. It isn't over.
# hi_coldvault
S: Viper One-One, Skywatch. Target's a missile depot inside the Karsk Range. Three steel doors, one valley in. | V: Copy. In through the valley.
S: Viper, Skywatch. Every launcher on this front is loaded in that mountain. | V: Then we shut the mountain.
V: Skywatch, Viper One-One, entering the valley. Low cloud on the peaks. | S: Copy. Mind the terrain. They know you're coming.
S: Viper One-One, Skywatch. Hammer's on foot in the snow, fourteen below. They can't wait long. | V: Copy. Expediting.
# cv_1
H: Viper, Hammer, under the viaduct. Armor's covering the road, we can't move. | V: Copy. Stay under the arches. | H: We're set. Cleared hot!
S: Armor on the valley road, past the railway bridge. | V: Tally. Viper's in.
# cv_1c
S: Viaduct's clear. Hammer's moving up. | V: Copy. Next.
H: Road's open. Moving. | V: Copy, Hammer. Watch the ice.
# cv_2
S: Fighters over the sawmill, vehicles between the log piles. | V: Copy both. Fighters first.
V: Movement at the sawmill. | S: Confirmed hostile. You're cleared hot.
# cv_2c
S: Sawmill's clear, ground and air. | V: Copy.
V: Sawmill's quiet. | S: Copy. Radar station next.
# cv_3
J: Viper, Sentry. The station on the ridge sees this whole valley. | V: Copy. I'm spiked already. | J: We're below the shelf. Cleared hot!
S: That radar feeds every launcher in the range. | V: Copy. Magnum.
# cv_3c
J: Radar's down! | V: Copy, Sentry. Come off that ridge.
S: They've lost the picture. The depot's blind. | V: Copy. Going lower.
# cv_4
S: Column crossing the frozen lake, fighters in cover. | V: Copy. They have nowhere to hide.
V: Vehicles on the ice. | S: Hostile, Viper. Those are loaded launchers. Don't let them out.
# cv_4c
S: Lake's clear. | V: Copy. That leaves the depot.
V: Nothing left on the ice. | S: Copy.
# cv_5
H: Hammer's at the gate. The doors are opening! | V: Get clear of them. | H: We're clear! Cleared hot!
S: They're bringing everything out. This is the last of it. | V: Copy. Viper's in.
# cv_5c
H: The yard's destroyed. Those doors won't close again. | V: Copy. Get your people out of the cold.
S: The depot's finished. | V: Copy. Climbing.
# win_coldvault
S: The mountain's shut, Viper. Come home. | V: Copy. RTB.
H: Hammer's off the mountain. Two with frostbite, nobody lost. | V: Copy, nobody lost.
S: Every launcher on this front just ran out of reloads. | V: Good. Coming home.
# loss_coldvault
S: Hammer's pulling back. The depot's still active. RTB. | V: Copy. We know the way in now.
S: Break off, Viper. We can't hold the valley. | V: Copy. Cover Hammer's way out.
# hi_whiteroad
S: Viper One-One, Skywatch. Velm's been cut off for nine days. One road, and they hold both ends. | V: Copy. We take both ends.
M: Viper, this is Mercy, in Velm. We're out of morphine and nearly out of heat. | V: Copy, Mercy. The road opens today.
S: Viper, Skywatch. Forty ambulances are waiting at the viaduct. They can't roll until you clear the valley. | V: Copy. Keep their engines warm.
V: Skywatch, Viper One-One, over the valley. I see the church. | S: The wounded are inside it. Nothing gets near that church.
# wr_1
M: They're crossing the meadow, straight for the houses! | V: Everyone into the cellars. I have them. | M: We're down. Cleared hot!
S: Vehicles in open snow, west of Velm. | V: Tally. In hot.
# wr_1c
M: They've stopped. We're all still here. | V: Copy, Mercy. Stay inside.
S: Meadow's clear. | V: Copy. Moving to the road.
# wr_2
S: Trucks on the west road, fighters above. | V: Copy. Air first.
V: Traffic on the valley road. | S: All hostile. Clear it, Viper.
# wr_2c
S: West road's open. That's half the way out. | V: Copy.
V: Road's clear. | M: We can't hear guns any more. | V: Hold on a little longer, Mercy.
# wr_3
N: Viper, Anchor, at the airfield. We're outnumbered. | V: Heads down, Anchor. Attacking along the runway. | N: We're off to the north side. Cleared hot!
S: Their fuel comes in through the airfield. | V: Then that's where it ends.
# wr_3c
N: Fuel's burning. Anchor's intact. | V: Copy, Anchor.
S: Airfield's out of action. | V: Copy. Two to go.
# wr_4
S: Second column, on the ice, heading for Velm. | V: Copy. Intercepting.
M: Lights on the lake, Viper! | V: I see them. Keep yours off. | M: They're off. Cleared hot!
# wr_4c
S: Lake's clear. One roadblock left. | V: Copy.
M: The lights are gone. | V: They won't be back, Mercy.
# wr_5
H: Hammer's at the viaduct with forty ambulances. The road's blocked. | V: Hold there until I call it. | H: Holding. Cleared hot!
S: Last block on the Velm road. | V: Copy. Opening it.
# wr_5c
H: Road's clear! First vehicles are through! | V: Copy, Hammer. Don't stop.
S: The road to Velm's open, end to end. | V: Copy. Count them through.
# win_whiteroad
M: Everybody's on the road. Everybody, Viper. | V: Copy, Mercy. Drive safe.
S: Forty ambulances out, forty through. Come home. | V: Copy. RTB.
S: Velm's evacuated. Nine days, and it's over. | V: Copy. Get them warm.
# loss_whiteroad
S: We've lost Velm. Break off, Viper. | V: I was right above them.
S: Mercy's not answering. Come home. | V: Copy.
# hi_thinair
S: Viper One-One, Skywatch. Their radar station has tracked every flight we've made this month. | V: Copy. We put it out.
S: Viper, Skywatch. Radar on the ridge, airfield below it. They protect each other. | V: Then we take them in order.
V: Skywatch, Viper One-One. I'm spiked. | S: That's the ridge station. Use the terrain.
S: Viper One-One, Skywatch. Four crews were lost to that radar. | V: Copy. No more.
# ta_1
H: Viper, Hammer. Launchers between the log piles. | V: Tally. | H: We're well back. Cleared hot!
S: Launchers at the sawmill cover the way to the ridge. | V: Copy. Magnum.
# ta_1c
S: Launchers down. The east side's open. | V: Copy. Going up.
H: Sawmill's clear, Viper. | V: Copy, Hammer.
# ta_2
S: Bandits coming down the valley, guns on the road below. | V: Copy. Splitting them.
V: Contacts above the road. | S: Hostile, both groups. Engage.
# ta_2c
S: Valley's clear. | V: Copy. Pushing to the ridge.
V: Air and road are clear. | S: Copy. Station's next.
# ta_3
J: Viper, Sentry, on the shelf. Radar truck, twelve o'clock, and a cliff behind us. | V: Copy. Stay flat. | J: We're flat. Cleared hot!
S: That's the station. The radar truck's the priority. | V: Copy. In hot.
# ta_3c
S: Station's off the air. | V: Copy. They're blind.
J: The shelf's ours. No casualties. | V: Good work, Sentry.
# ta_4
S: Helicopters starting up at the airfield. | V: Copy. None of them leave.
N: Viper, Anchor. Rotors turning, all along the apron. | V: Copy. Get clear. | N: We're clear. Cleared hot!
# ta_4c
N: Nothing got off the ground. | V: Copy, Anchor.
S: Sky's clear over the field. | V: Copy. One more push.
# ta_5
N: We're on the runway and they're counterattacking! | V: Hold what you have, Anchor. | N: Holding. Cleared hot!
S: Last push for the airfield. | V: Copy. Covering Anchor.
# ta_5c
N: Runway's ours. | V: Copy. Dig in.
S: The airfield's secure. | V: Copy, Skywatch.
# win_thinair
S: Radar's down, the airfield's ours. Come home, Viper. | V: Copy. RTB.
J: Sentry has the ridge. We can see the whole front from here. | V: Keep it, Sentry.
S: Our crews can use this valley again. | V: Then it was worth the climb.
# loss_thinair
S: We lost the field, and they still see everything. RTB. | V: Copy. Coming home low.
S: Break off, Viper. That radar's still up. | V: Copy. I'll be back for it.
# hi_lowtide
S: Viper One-One, Skywatch. Target's their gunboat fleet at Port Selu. They sail in hours. | V: Copy. They don't sail.
S: Viper, Skywatch. Our transports pass these islands tomorrow. Three thousand people on board. | V: Understood. We clear the water.
V: Skywatch, Viper One-One, over the Maravei Islands. | S: Copy. Boats in the Narrows, your first target.
S: Viper One-One, Skywatch. One strait, one bridge, one harbor. In that order. | V: Copy all.
# lt_1
S: Gunboats in the Narrows, fighters above. | V: Copy. Engaging.
V: Two wakes, moving fast. | S: They're heading for our landing beach. Stop them.
# lt_1c
S: The Narrows are clear. | V: Copy. Bridge next.
V: Boats are down. | S: Copy. Beach is secure.
# lt_2
H: Viper, Hammer. They hold the river bridge, and it's the only one. | V: Copy. I'll keep it standing. | H: We're in the trees, east bank. Cleared hot!
S: Armor dug in on the west bank. We need that bridge intact. | V: Copy. Shooting past it.
# lt_2c
H: They're off the bridge. Hammer's crossing. | V: Copy. Covering.
S: The crossing's open. | V: Copy.
# lt_3
M: Viper, Mercy, in Ambara. Trucks coming over the meadow, and there are families here. | V: Get them onto the water side. | M: They're moving. Cleared hot!
S: Vehicles closing on Ambara. That's a village. | V: Copy. They don't reach it.
# lt_3c
M: They've stopped. Nobody's hurt. | V: Copy, Mercy. Keep them inside.
S: Ambara's safe. | V: Copy. Moving on.
# lt_4
S: Fuel point on Kiri, fighters overhead. | V: Copy both.
V: Fuel tanks in sight. | S: That's the fleet's supply. Burn it.
# lt_4c
S: Kiri's burning. | V: Copy. Harbor next.
V: East island's done. | S: Copy.
# lt_5
H: They're casting off! Every boat they have! | V: Copy. Coming in over the masts. | H: Harbor's all hostile. Cleared hot!
S: Last target. The harbor, and everything in it. | V: Copy. Closing it.
# lt_5c
S: Port Selu's closed. Nothing left afloat. | V: Copy.
H: The quay's ours, Viper. | V: Copy, Hammer. Hold it.
# win_lowtide
S: The strait's open. Our transports sail on time. | V: Copy. RTB.
H: Hammer has the harbor. All present. | V: Copy, all present.
S: Three thousand people pass through here tomorrow, Viper. They won't know. | V: That's fine. Coming home.
# loss_lowtide
S: They're at sea. Break off. | V: Copy. Turn those transports around.
S: The fleet's out, Viper. RTB. | V: Copy. We'll find them.
# hi_redearth
S: Viper One-One, Skywatch. They've cut an airstrip out of the jungle at Korua. From there they can reach every island. | V: Copy. We take it off the map.
S: Viper, Skywatch. Two of our transports were lost to aircraft from that strip. | V: Copy. No more.
V: Skywatch, Viper One-One, over the islands. | S: Copy. Start with Tuamo. Hammer's in trouble there.
S: Viper One-One, Skywatch. Clear the islands, then the strip. | V: Copy. Outer islands first.
# re_1
H: Viper, Hammer, in the plantation on Tuamo. We're in the open with armor closing. | V: Copy. Find what cover you can. | H: We're in the ditch. Cleared hot!
S: Armor on Tuamo, moving on Hammer. | V: Tally. In hot.
# re_1c
S: Tuamo's clear. | V: Copy. Going north.
H: Armor's destroyed. We're all right, Viper. | V: Copy, Hammer.
# re_2
S: Fighters over the river mouth, vehicles along the beach. | V: Copy. Air first.
V: Movement on the shore road. | S: Hostile. They're stopping our landing.
# re_2c
S: Landing beach is clear. Our boats are going in. | V: Copy.
V: Shore road's clear. | S: Copy. Inland next.
# re_3
M: Viper, Mercy. They've found the hospital boat! | V: Stay below deck. I'm close. | M: Everyone's below. Cleared hot!
S: Vehicles moving on Ambara. The hospital boat's there. | V: Copy. Stopping them.
# re_3c
M: They've turned back. The boat's not hit. | V: Copy, Mercy.
S: Ambara's safe. The runway's next. | V: Copy.
# re_4
S: Helicopters lifting from Korua, fighters covering. | V: Copy. Engaging.
V: Dust on the strip. They're launching. | S: Copy. Don't let them get clear.
# re_4c
S: Sky's clear over Korua. | V: Copy. Now the ground.
V: Helicopters are down. | S: Copy. The strip itself is next.
# re_5
N: Viper, Anchor, at the end of the runway. Everything they have is on it. | V: Copy. Stay in the trees. | N: We're in the trees. Cleared hot!
S: Final target. The strip and all that's on it. | V: Copy. In hot.
# re_5c
N: The strip's ours. We're cratering it now. | V: Copy, Anchor.
S: Korua's closed. | V: Copy. Good.
# win_redearth
S: The strip's gone. The islands can be resupplied again. | V: Copy. RTB.
N: Anchor's holding Korua. We found the names of the two transport crews. We'll bring them home. | V: Thank you, Anchor.
S: Mission complete. Come home, Viper. | V: Copy. Climbing.
# loss_redearth
S: Another transport's down. They're too strong. RTB. | V: Copy.
S: Break off, Viper. We've lost the landing. | V: Copy. Cover the boats out.
# hi_cloudline
S: Viper One-One, Skywatch. Ondar Station sees every ship within two hundred miles. The fleet can't move until it's blind. | V: Copy. We'll blind it.
S: Viper, Skywatch. Launchers all around the mountain. Take them out in layers. | V: Copy. Outside in.
V: Skywatch, Viper One-One. Mountain in sight, cloud halfway up. | S: The station's on the south shelf. Mind the peak behind it.
S: Viper One-One, Skywatch. The fleet's waiting forty miles south with its radios off. | V: Copy. I'll make it quick.
# cl_1
J: Viper, Sentry, in the reeds on Kiri. Launchers are active. | V: Copy, spiked. | J: We're clear of them. Cleared hot!
S: Launchers on Kiri cover the east face. | V: Copy. Magnum.
# cl_1c
S: East face is open. | V: Copy.
J: Launchers are destroyed. | V: Copy, Sentry. Move back.
# cl_2
S: Vehicles on the landing beach, fighters above. | V: Copy. Engaging.
V: Contacts over the Narrows. | S: Hostile, and trucks below them.
# cl_2c
S: Beach and sky are clear. Hammer's landing. | V: Copy.
V: Shore's quiet. | S: Copy. Bridge next.
# cl_3
H: Hammer's at the river bridge. Armor on the far bank. | V: Copy. Hold on your side. | H: Holding. Cleared hot!
S: They're blocking the mountain road at the Selu bridge. | V: Copy. Clearing it.
# cl_3c
H: Far bank's clear. We're on the mountain road. | V: Copy. I'm above you.
S: The road to the station's open. | V: Copy.
# cl_4
S: They're evacuating the station crew from Korua. With the codes. | V: Copy. Stopping them.
V: Movement on the jungle strip. | S: Don't let anything leave, Viper.
# cl_4c
S: Nothing got out. The codes are ours. | V: Copy.
V: Strip's quiet. | S: Copy. Only the station's left.
# cl_5
H: Hammer's on the shelf. They're firing from between the domes! | V: Heads down. Coming around the peak. | H: Cleared hot!
S: Ondar Station, Viper. This is the one. | V: Copy. In hot.
# cl_5c
S: Ondar's dark. The fleet's moving. | V: Copy.
H: The dish has stopped. Mountain's ours. | V: Copy, Hammer. Well climbed.
# win_cloudline
S: The fleet's through. Twenty-two ships. Come home, Viper. | V: Copy, twenty-two. RTB.
H: Hammer holds the station. | V: Copy. Get some rest up there.
S: They never saw the fleet pass. | V: Good. Coming home.
# loss_cloudline
S: The station's still up and the fleet's turning back. RTB. | V: Copy.
S: Break off. We've lost the cloud cover. | V: Copy. Next time.
# hi_furrow
S: Viper One-One, Skywatch. Two armies dug in on either side of Corrow Vale. Neither has moved in a week. | V: Copy. We break the line today.
S: Viper, Skywatch. Hammer holds the west slope. If they lose it, we lose the valley. | V: Copy. They won't lose it.
V: Skywatch, Viper One-One, over the vale. I see gun smoke on both sides. | S: West side's friendly. Confirm before you fire.
S: Viper One-One, Skywatch. There are still farmers living between those lines. | V: Copy. I'll keep it tight.
# lf_1
H: Viper, Hammer. Armor coming up the west slope, straight through the wheat. | V: Tally the dust. | H: Nobody's in front of us. Cleared hot!
S: Armor on the west slope. | V: Copy. Holding them there.
# lf_1c
H: Slope's holding. | V: Copy, Hammer. Stay dug in.
S: West slope's secure. | V: Copy. Next.
# lf_2
S: Their fuel's by the silos, west of the river. Leave the grain. | V: Copy. Fuel only.
V: Trucks at the silos, fighters overhead. | S: Hostile. Take both.
# lf_2c
S: Fuel's destroyed. Their armor's running dry. | V: Copy.
V: Silos are standing, trucks are gone. | S: Copy. Good shooting.
# lf_3
M: Viper, Mercy, on the Hesk road. Engines in the fields, and we have patients in the school. | V: Copy. Stay inside. | M: We're inside. Cleared hot!
S: They're moving on Hesk. Mercy's in the way. | V: Copy. So am I.
# lf_3c
M: Road's quiet. Thank you, Viper. | V: Copy, Mercy.
S: Hesk is safe. | V: Copy. Bridge next.
# lf_4
S: Armor at the mill bridge. | V: Copy. Nobody crosses.
H: We have four people at the mill bridge, Viper. Four. | V: Then you need me. In hot. | H: Cleared hot!
# lf_4c
S: No crossing. The bridge is standing. | V: Copy.
H: Bridge is ours. All four of us. | V: Copy, all four.
# lf_5
H: Hammer's ready. When their line breaks, we go. | V: Stand by. | H: Standing by. Cleared hot!
S: Their main line, east side of the vale. | V: Copy. Breaking it.
# lf_5c
H: They're pulling back! Hammer's advancing! | V: Go. I have your flank.
S: The line's broken. | V: Copy. Let them run.
# win_furrow
S: Corrow Vale's ours. First movement in a week. Come home. | V: Copy. RTB.
H: Hammer's across. The guns have stopped, Viper. | V: Copy. Listen to that.
S: The farmers are coming out to look at their fields. | V: Tell them we're sorry. Coming home.
# loss_furrow
S: Hammer's lost the slope. RTB. | V: Copy.
S: The line's gone. Break off, Viper. | V: Copy. Cover their retreat.
# hi_ninemile
S: Viper One-One, Skywatch. Two hundred vehicles on the motorway, heading for the battle. | V: Copy. They don't arrive.
S: Viper, Skywatch. If those reserves reach the front, our line breaks by evening. | V: Copy. Then the road closes here.
V: Skywatch, Viper One-One. I have the motorway in sight. It's full. | S: Copy. Stop the lead vehicles first.
S: Viper One-One, Skywatch. Anchor has four people at the overpass. That's all we have in front of them. | V: Copy. And me.
# nm_1
N: Viper, Anchor. Lead vehicles at the overpass. We can't stop them. | V: I can. | N: Motorway's all hostile. Cleared hot!
S: First column, on the motorway. Hit the front. | V: Copy. In hot.
# nm_1c
S: First column's stopped. More behind it. | V: Copy.
N: Both lanes are blocked. | V: Copy, Anchor. Good spotting.
# nm_2
S: They're bypassing through Ostley, fighters in cover. | V: Copy. Cutting them off.
V: Trucks in the farm lanes. | S: Hostile, and two bandits above.
# nm_2c
S: Ostley's clear. | V: Copy. Any civilians hurt? | S: None reported.
V: Lanes are clear, sky's clear. | S: Copy. River next.
# nm_3
J: Viper, Sentry. They've found the ford! | V: Copy. They'll be slow in the water. | J: We're back from the bank. Cleared hot!
S: They're trying the river. | V: Copy. Closing it.
# nm_3c
J: The ford's closed. We're pulling survivors out. | V: Good. Do that.
S: Nobody crossed. | V: Copy.
# nm_4
S: Armor coming off a train at Dornby. The village is occupied, watch your fire. | V: Copy. Train side only.
V: Movement at the tracks. | S: Hostile. Everything beside that train.
# nm_4c
S: The railway's closed. | V: Copy.
V: Dornby's clear. | S: Copy. Main column, back on the motorway.
# nm_5
N: Main column in sight. I can't see the end of it. | V: Copy. Get off the road, Anchor. | N: We're off. Cleared hot!
S: That's the last of their reserves. | V: Copy. In hot.
# nm_5c
S: The motorway's closed. All nine miles. | V: Copy.
N: It's over. There's no engine running down there. | V: Copy, Anchor.
# win_ninemile
S: The line held, Viper. No reserves reached it. Come home. | V: Copy. RTB.
N: Anchor's still here. All four. | V: Copy, all four. Well done.
S: They fought without support today, because of you. | V: Copy. How are ours? | S: Standing.
# loss_ninemile
S: The column's through. Break off. | V: Copy. Warn the line.
S: They've reached the front, Viper. RTB. | V: Copy.
# hi_groundmist
S: Viper One-One, Skywatch. Launchers hidden in the mist, waiting for our morning flight. | V: Copy. Then we clear them before sunrise.
S: Viper, Skywatch. Twelve bombers take off at first light. Every launcher you miss will find them. | V: Copy. I won't miss any.
V: Skywatch, Viper One-One. Ground fog, no visual. | S: Copy. Work with your sensors.
S: Viper One-One, Skywatch. Sentry's been lying in a ditch out there since midnight, calling positions. | V: Copy. Let's bring them in.
# gm_1
J: Viper, Sentry, outside Dornby. Three launchers across the field. | V: Copy, Sentry. Keep your voice down. | J: We're clear of them. Cleared hot!
S: Launchers at Dornby, by the railway. | V: Copy. Going in.
# gm_1c
S: Dornby's silent. | V: Copy.
J: All three destroyed. | V: Copy, Sentry. Get out of that field.
# gm_2
S: Engines at the ford. No lights. | V: Copy. I have them on infrared.
V: Vehicles crossing the river. | S: Hostile, with fighters above.
# gm_2c
S: River's quiet. | V: Copy. Good ears, Skywatch.
V: Ford's closed. | S: Copy. Mercy needs you at Ostley.
# gm_3
M: Viper, Mercy. We've gone dark, but they're still coming. | V: Stay dark. I know where you are. | M: Please hurry. Cleared hot!
S: They're walking in on the aid station through the mist. | V: Copy. In hot.
# gm_3c
M: They're gone. We're all right. | V: Copy, Mercy.
S: Mercy's safe. | V: Copy. What's next?
# gm_4
S: One radar pulse, from the silos. | V: Copy. That's enough.
V: Launcher between the silos, bandits in the dark. | S: Copy. Engage.
# gm_4c
S: No more pulses. | V: Copy. One group left.
V: Silos are clear. | S: Copy. Sunrise in twenty minutes.
# gm_5
H: Viper, Hammer. They're on the slope below us. We can hear them talking. | V: Copy. Stay flat. | H: We're flat. Cleared hot!
S: Last group, west slope. | V: Copy. Finishing it.
# gm_5c
S: The plain's clear. | V: Copy. Send the bombers.
H: Slope's quiet. We're all here. | V: Copy, Hammer.
# win_groundmist
S: Twelve bombers airborne. No launches. Come home, Viper. | V: Copy, no launches. RTB.
J: Sentry's out of the ditch. | V: Copy. You saved twelve crews, Sentry.
S: First light, Viper. You made it. | V: We made it. Coming home.
# loss_groundmist
S: The sun's up and the launchers are still there. The strike's cancelled. RTB. | V: Copy.
S: We're out of darkness, Viper. Break off. | V: Copy.
# hi_refinery
S: Viper One-One, Skywatch. Hadar refinery's still ours. Armor on three sides of it. | V: Copy. We hold it.
S: Viper, Skywatch. Half the front runs on that refinery. One bad shot and we lose it ourselves. | V: Copy. Precision only.
V: Skywatch, Viper One-One, over the basin. I have the flame in sight. | S: That's Hadar. Keep it the only fire down there.
S: Viper One-One, Skywatch. The night crew's still at the pumps. They refused to leave. | V: Copy. Then we don't either.
# hr_1
H: Viper, Hammer. Tanks at the main gate, and all we have is a fence. | V: Copy. Get behind the walls. | H: We're back. Cleared hot!
S: Armor at the gate, control house right behind it. | V: Copy. Attacking along the fence.
# hr_1c
H: Gate's clear. | V: Copy, Hammer.
S: First ring's broken. No damage to the refinery. | V: Copy.
# hr_2
S: Bandits over the highway, trucks below. | V: Copy. Air first.
H: More vehicles coming down the highway! | V: I see them, Hammer. | H: Cleared hot!
# hr_2c
S: Highway's clear. | V: Copy. Next.
H: Nothing left on the road. | V: Copy.
# hr_3
J: Viper, Sentry. They've put launchers between the storage tanks. | V: Copy. How full are the tanks? | J: Full. You're cleared hot. Please be careful.
S: Radar and two launchers in the tank farm. | V: Copy. Radar first, no misses.
# hr_3c
J: Launchers are gone. Tanks are intact. | V: Copy, Sentry. Breathe.
S: Tank farm's clear. | V: Copy. Climbing.
# hr_4
S: Three fighters and a gunship at the pump field. | V: Copy. High ones first.
V: Contacts over the pumps. | S: Hostile. Without the pumps, the refinery's dead.
# hr_4c
S: Pump field's secure. | V: Copy.
V: Clear above the pumps. | S: Copy. They're massing on Hadar itself.
# hr_5
J: They're inside the outer road. We're in the control house. | V: Copy. Lock the doors, stay low. | J: Doors are locked. Cleared hot!
S: This is their last push. All of it, at the control house. | V: Copy. In hot.
# hr_5c
J: They're falling back. Control house is ours. | V: Copy, Sentry.
S: Hadar stands. | V: Copy. Any losses? | S: None in the refinery.
# win_refinery
S: The refinery's running. Come home, Viper. | V: Copy. RTB.
J: The night crew's still at work. They asked me to thank you. | V: Thank them, Sentry.
S: Three attacks, and not one tank lost. | V: Copy. Coming home.
# loss_refinery
S: Hadar's burning. Break off. | V: Copy. I can see it.
S: We've lost the refinery. RTB, Viper. | V: The crew? | S: Some of them got out.
# hi_highway
S: Viper One-One, Skywatch. Their supply column reaches Sabil in twenty minutes. Mercy's in Sabil. | V: Copy. It stops short.
S: Viper, Skywatch. One road across the basin, and everything they need is on it. | V: Copy. Cutting it.
V: Skywatch, Viper One-One, following the highway. | S: Copy. Column's ahead of you. No friendlies on the asphalt.
S: Viper One-One, Skywatch. Four hundred families in Sabil, and nowhere for them to run. | V: Copy. Then we don't let it come to that.
# hw_1
S: Head of the column, twelve o'clock. Guns at both ends. | V: Copy. Front first.
H: Viper, Hammer, beside the road. They keep coming. | V: Stay off the asphalt. | H: We're off. Cleared hot!
# hw_1c
S: Lead vehicles destroyed. The road's blocked. | V: Copy.
H: They're leaving the road, Viper. Some are heading for Sabil. | V: Copy. Turning.
# hw_2
M: Viper, Mercy, in Sabil. They're at the edge of town. | V: Stay down, Mercy. I'm here. | M: Everyone's inside. Cleared hot!
S: Vehicles closing on Sabil. The aid station's marked with a cross. | V: Visual the cross. In hot.
# hw_2c
M: It's quiet. We're all right. | V: Copy, Mercy.
S: Sabil's safe. | V: Copy. Launcher next.
# hw_3
S: Launcher at the west pumps, three fighters above. | V: Copy. Staying fast.
V: Spiked, from the west. | S: That's the radar at the pumps. Kill it.
# hw_3c
S: West sky's open. | V: Copy.
V: Launcher and fighters down. | S: Copy all. One column left.
# hw_4
S: Relief column from the east, tanks in front. | V: Copy. Last one.
H: More of them, out of the dust! | V: I see the dust. | H: All hostile. Cleared hot!
# hw_4c
S: Relief column's destroyed. | V: Copy.
H: That's the last of them. | S: Not quite. New contacts, Viper, fighters. | V: Copy. Climbing.
# win_highway
S: Nothing crossed the basin. Come home, Viper. | V: Copy. RTB.
M: Sabil's still here, Viper. All of it. | V: Copy, Mercy.
S: Column, relief and escort destroyed. | V: Copy. Coming home.
# loss_highway
S: The column's through. Break off. | V: Copy. Tell Mercy to get out. | S: I'm trying.
S: RTB, Viper. We couldn't hold the road. | V: Copy.
# hi_airstrip
S: Viper One-One, Skywatch. Target's Karan Airstrip. Everything they eat and shoot lands there. | V: Copy. We close it.
S: Viper, Skywatch. Karan's changed hands sixty-one times. People have died for it every time. | V: Copy. Let's make this the last.
V: Skywatch, Viper One-One, inbound to Karan. | S: Stay low until the launchers are down. There's no cover out there.
S: Viper One-One, Skywatch. A transport's due at Karan within the hour. Eight hundred fresh troops. | V: Copy. It won't have a runway.
# as_1
J: Viper, Sentry. Two launchers in the pump field. There may be more. | V: Copy. I'll find out. | J: We're clear. Cleared hot!
S: Launchers at the pumps cover the approach. | V: Copy. Magnum.
# as_1c
S: The approach is open. | V: Copy. Straight in.
J: Launchers are destroyed. | V: Copy, Sentry.
# as_2
N: Viper, Anchor, at the end of the runway. Fuel stacked on both sides. | V: Copy. How far back are you? | N: Far enough. Cleared hot!
S: Fuel and ammunition beside the runway. | V: Copy. In hot.
# as_2c
S: Their fuel's gone. | V: Copy.
N: It's all burning, Viper. | V: Copy. Stay back from it.
# as_3
S: Three fighters and two gunships got off the strip. | V: Copy. Engaging.
V: Contacts, climbing out of the smoke. | S: They have nowhere to land. They'll fight to the end.
# as_3c
S: Sky's clear. | V: Copy.
V: Splash, last one. | S: Confirmed. Nothing flies from Karan.
# as_4
M: Viper, Mercy. They've left the strip, they're coming to Sabil! | V: Copy. I'm behind them. | M: We're in the cellar. Cleared hot!
S: They're running for Sabil. | V: Copy. Getting in front of them.
# as_4c
M: They've turned away. | V: Copy, Mercy. Stay where you are.
S: Sabil's safe. Back to the strip. | V: Copy.
# as_5
N: Anchor's on the runway. They're dug in at the far end. | V: Copy. Stay left of the center line. | N: We're left. Cleared hot!
S: Last of them. The transport's close. | V: Copy. Closing the strip.
# as_5c
N: Karan's ours. | V: Copy, Anchor. Sixty-two.
S: The transport's turned around. | V: Copy. Eight hundred people who don't have to fight today.
# win_airstrip
S: Karan's closed. Come home, Viper. | V: Copy. RTB.
N: Anchor has the tower. We found the names scratched on the wall, theirs and ours. | V: Leave them there.
S: Their front's cut off. | V: Copy. Coming home.
# loss_airstrip
S: The transport's landing. We're too late. RTB. | V: Copy.
S: Anchor's pulling out of Karan. | V: Copy. I'll cover them.
# hi_floodgate
S: Viper One-One, Skywatch. They hold Caldrin Dam, and they're threatening to open every gate. Eleven towns downriver. | V: Copy. We take it back.
S: Viper, Skywatch. Hammer goes along the rim, you go through the canyon. | V: Copy. Meet them at the dam.
V: Skywatch, Viper One-One. Dam in sight. | S: Copy. Your weapons can't breach it. Aim at everything else.
S: This is where the war began, Viper. Over that water. | V: Copy. Nobody drowns for it today.
# fg_1
H: Viper, Hammer, on the rim highway. Armor across both lanes. | V: Copy. Get behind your vehicles. | H: We're behind them. Cleared hot!
S: Tanks on the rim highway. | V: Copy. Clearing the lane.
# fg_1c
S: Highway's open. | V: Copy.
H: Road's clear. Rolling east. | V: Copy, Hammer.
# fg_2
M: Viper, Mercy, in Merrow. They're in the main street! | V: Get everyone to the water. | M: We're at the piers. Cleared hot!
S: Vehicles in Merrow. People still live there. | V: Copy. Short bursts, down the road.
# fg_2c
M: They've stopped. We're all right. | V: Copy, Mercy.
S: Merrow's safe. Canyon next. | V: Copy. Going low.
# fg_3
S: Column on the river road, fighters over the rim. | V: Copy. Going in low.
V: Dust at the river bend. | S: Hostile. That's their supply for the dam.
# fg_3c
S: River road's clear. | V: Copy.
V: Column's destroyed. | S: Copy. Two more bends to the dam.
# fg_4
H: Hammer's on the canyon floor. Gunships, right at us! | V: Get against the wall. | H: We're on the wall. Cleared hot!
S: Gunships in the canyon, fighters above them. | V: Copy. Engaging.
# fg_4c
S: The canyon's clear to the power house. | V: Copy.
H: Gunships are down. Moving on the dam. | V: Copy, Hammer.
# fg_5
H: We're at the foot of the dam. They're dug in all along the wall. | V: Copy. Last push. | H: Cleared hot!
S: If they reach the gate controls, the valley floods. | V: Copy. They won't.
# fg_5c
H: We have the control room. All gates are closed. | V: Copy, Hammer. All gates.
S: Caldrin Dam's ours. | V: Copy.
# win_floodgate
S: Eleven towns are safe. Come home, Viper. | V: Copy. RTB.
H: Hammer's on the dam. It's quiet up here. | V: Stay a while.
S: Thirty-one years ago somebody fired the first shot right there. | V: I'd like to see the last one. Coming home.
# loss_floodgate
S: They've got the gates. We're evacuating the towns. Break off. | V: Copy. Get them out, Skywatch.
S: Hammer's falling back. RTB, Viper. | V: Copy.
# hi_copperking
S: Viper One-One, Skywatch. The Caldrin mine feeds half their factories. | V: Copy. We shut it down.
S: Viper, Skywatch. Copper goes out by air, by road and through the canyon. Close all three. | V: Copy all three.
V: Skywatch, Viper One-One, over the plateau. I see the pit. | S: Copy. Start with the airstrip at Redshelf.
S: Viper One-One, Skywatch. Without that copper they can't build another guided missile this year. | V: Copy. Worth the trip.
# ck_1
S: Helicopters lifting from Redshelf, fighters in cover. | V: Copy. Engaging.
V: Movement on the mesa strip. | S: Hostile. They're flying the copper out.
# ck_1c
S: Sky's clear over Redshelf. | V: Copy. Ground next.
V: Air's clear. | S: Copy. Anchor's moving in.
# ck_2
N: Viper, Anchor, at the end of the runway. Fuel and ammunition, stacked high. | V: Copy. Stay low. | N: We're low. Cleared hot!
S: Fuel and ammunition on the strip. | V: Copy. In hot.
# ck_2c
S: Strip's destroyed. | V: Copy.
N: It's all burning. Anchor's clear. | V: Copy.
# ck_3
H: Viper, Hammer, at the river bend. Tanks ahead, water behind us. | V: Copy. Coming over the rim. | H: Hurry. Cleared hot!
S: Armor on the canyon floor. Hammer has no way out. | V: Copy. Making one.
# ck_3c
H: Tanks are burning. We held the bend. | V: Copy, Hammer.
S: The bend's ours. | V: Copy. Road next.
# ck_4
S: Convoy on the rim highway, heavily loaded, fighters above. | V: Copy.
V: Trucks running east. | S: That's the copper. Stop it.
# ck_4c
S: Convoy's destroyed. | V: Copy. The mine.
V: Road's clear. | S: Copy. One target left.
# ck_5
H: Hammer's at the mine gate. Guns on every level. | V: Copy. Top down. | H: We're back from the edge. Cleared hot!
S: Last target. They're dug in at the mine. | V: Copy. In hot.
# ck_5c
H: The mine's ours. | V: Copy, Hammer.
S: Production's stopped. | V: Copy.
# win_copperking
S: The mine's closed. Come home, Viper. | V: Copy. RTB.
H: The miners were locked in a shed. Sixty of them. They're out now. | V: Copy. Give them water and a road home.
S: No copper, no missiles. You'll feel that before they do. | V: I'll take it. Coming home.
# loss_copperking
S: The trucks are moving again. Break off. | V: Copy.
S: Hammer's pulling out of the mine. RTB. | V: Copy. Bring them back.
# hi_redwall
S: Viper One-One, Skywatch. Launchers all along the rim. Between the walls they can't see you. | V: Copy. Staying in the canyon.
S: Viper, Skywatch. Eleven pilots went over that rim. Four came back. | V: Copy. I'll go under it.
V: Skywatch, Viper One-One, descending into the canyon. | S: I'm losing you behind the rock. That means it's working.
S: Viper One-One, Skywatch. One radar on Signal Mesa runs every launcher here. | V: Copy. We work our way up to it.
# rw_1
J: Viper, Sentry. Two launchers by the river, turning toward you. | V: Copy, spiked. | J: We're behind the rocks. Cleared hot!
S: Launchers on the canyon floor. | V: Copy. Magnum.
# rw_1c
S: Canyon floor's clear. | V: Copy. Moving up.
J: Both launchers destroyed. | V: Copy, Sentry.
# rw_2
S: Bandits over the south rim, guns on the highway. | V: Copy. Coming up.
H: Hammer's on the highway. Guns ahead, fighters above. | V: Copy. I'll take both. | H: Cleared hot!
# rw_2c
S: South rim's clear. | V: Copy. Going back down.
H: The rim's quiet. | V: Copy, Hammer. Keep moving.
# rw_3
H: Launchers in the mine, Viper. One behind the crusher. | V: Copy. Get into cover. | H: We're covered. Cleared hot!
S: Launchers at the copper mine. | V: Copy. In hot.
# rw_3c
S: The south side's blind. | V: Copy.
H: Launchers are gone. | V: Copy.
# rw_4
S: A radar crew's leaving Redshelf by helicopter. | V: Copy. Stopping them.
V: Rotors on the north rim. | S: That's their replacement crew. Don't let them set up.
# rw_4c
S: Nothing got away. One radar left. | V: Copy.
V: Strip's clear. | S: Copy. Signal Mesa.
# rw_5
H: Hammer's on the mesa. No cover up here. | V: Copy. Keep left. | H: We're left. Cleared hot!
S: Signal Mesa. It can see you now. Be quick. | V: Copy. In hot.
# rw_5c
S: The radar's down. The whole rim's dark. | V: Copy.
H: The mesa's ours. | V: Copy, Hammer.
# win_redwall
S: The canyon's open. Climb as high as you like, Viper. | V: Copy. Climbing. RTB.
J: Sentry found two of the missing pilots. Alive. | V: Say again? | J: Two of them, alive. We're bringing them down.
S: Every launcher on that rim's destroyed. | V: Copy. Coming home.
# loss_redwall
S: Too many launchers. Get into the canyon and get out. | V: Copy. Going low.
S: Hammer's off the mesa. Come home. | V: Copy.
`;
