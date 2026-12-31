// The serious radio (modern style), third part: what is said in answer to the fight, the quiet talk, and "tale", the long story. Same form and same rules as script10.js.
// Many of the short calls are said in a jet and in a helicopter alike: words that only fit a jet (radio.js, ok) are left out where it costs nothing.
export default `
# checkin
S: Viper One-One, Skywatch. Radar contact. Stand by for tasking. | V: Skywatch, Viper One-One. Standing by.
V: Skywatch, Viper One-One, on station, ready to work. | S: Copy, Viper. Good to hear you.
S: Viper One-One, Skywatch. Loud and clear. How me? | V: Loud and clear.
S: Viper, you're on my scope. Weapons are your discretion. | V: Copy. Viper's green.
# both
?tank S: Bandits above, armor below. Both are hostile. | V: Copy both.
S: Threats in the air and on the ground, Viper. Weapons free. | V: Copy. Weapons free.
S: Mixed group ahead. Watch high and low. | V: Copy. Working it.
S: They're coordinating. Air cover over ground forces. | V: Copy. I'll split them.
S: Multiple contacts, air and ground. Engage at your discretion. | V: Copy. Engaging.
S: Two threats, one of you. Pick your fight, Viper. | V: Copy. Closest first.
# bandits
S: Bandits inbound, high and fast. Weapons free. | V: Copy. Committing.
S: New picture. Hostile group, nose on. | V: Tally. Engaging.
S: Viper, bandits, twelve o'clock, closing. | V: Copy. Master arm's on.
S: Fighters climbing out to meet you. | V: Copy. Radar contact.
S: Hostile fighters between you and the target. | V: Copy. Clearing a path.
S: Bandits, bandits. Cleared to engage. | V: Copy. Viper's hot.
S: Contacts declared hostile. | V: Copy, hostile. Committing.
S: They've scrambled on you, Viper. | V: Copy. Turning in.
S: Fast movers, inbound, no response on guard. | V: Then they're hostile. Engaging.
V: Skywatch, contacts on my nose. Declare. | S: Hostile, hostile. Weapons free.
S: Threat group, thirty miles and closing. | V: Copy. Setting up.
S: They're splitting into pairs, Viper. | V: Copy. Taking the near pair.
# air_clear
S: Picture clean. No hostile aircraft. | V: Copy, clean.
S: That was the last one. Sky's clear. | V: Copy. Viper's safe.
V: Splash, last one. | S: Confirmed. Scope's clean.
S: All bandits down. | V: Copy. Resetting.
V: No more contacts. | S: I agree. You're clear.
S: Airspace is ours. | V: Copy. Status on the ground?
S: Clean picture, Viper. Check your fuel. | V: Copy. Fuel's good.
S: No threats airborne. | V: Copy. Ready for the next.
S: Skywatch shows no hostiles. | V: Copy. Breathing again.
S: They're down or running. Sky's yours. | V: Copy. Let them run.
# ground_in
S: Hostile ground forces ahead. You're cleared hot.
S: Ground targets, twelve o'clock. No friendlies in the area. You're cleared hot.
S: Enemy vehicles ahead, Viper. Engage at will. | V: Copy. In hot.
S: Target area's in front of you. All hostile. | V: Copy. Rolling in.
S: Confirmed hostile, ground group. You're cleared hot.
V: Eyes on ground targets. | S: Hostile. Viper, you're cleared hot.
S: Ground force on the move. Stop it there. | V: Copy. Attacking.
# ground_clear
S: Area's clear. Good work, Viper. | V: Copy. What's next?
V: No more targets. | S: Copy. Stand by for tasking.
S: Good effect. Nothing moving down there. | V: Copy.
S: Target area's cold. | V: Copy, cold. Moving on.
S: All vehicles destroyed. | V: Copy. Any friendlies hurt? | S: None reported.
V: Area looks clear. | S: Confirmed. Next target's coming up.
S: That's all of them. | V: Copy. Ready.
S: Ground force neutralized. | V: Copy. Resetting.
S: Clear, Viper. Take a breath. | V: Copy. Taking one.
S: Good shooting. Area's secure. | V: Copy. Send the next one.
# good_hit
H: Good hit!
H: Direct hit! Keep it coming!
H: That's a kill, Viper!
H: Good effect on target!
S: Good effect on target.
S: Hit confirmed.
S: Target destroyed.
S: Good kill, Viper.
N: Direct hit, confirmed!
N: Good hit. Shift to the next.
M: That one's stopped!
M: You hit it! They're slowing down!
J: Good impact.
J: Target's down. Continue.
V: Good hit.
V: Target destroyed.
V: One down.
V: Hit. Moving to the next.
V: Good effect. Continuing.
S: That's a hit. Next target.
H: On target! On target!
# hit_tank
S: Tank destroyed.
S: Armor kill confirmed.
H: Tank's burning!
H: Scratch one tank!
H: That was the lead tank! Good hit!
J: Tank kill confirmed.
J: Armor's down. Next.
N: One tank destroyed!
M: The tank's stopped!
V: Tank's down.
V: Good hit, armor.
V: Splash one tank.
V: Armor kill. Continuing.
S: One tank less. Keep going.
S: Good hit. Crew's bailing out.
# hit_apc
S: Troop carrier destroyed.
H: Carrier's burning!
J: Carrier's down.
V: Carrier's out.
V: Good hit, troop carrier.
S: Carrier's stopped. Good hit.
N: Their transport's hit!
H: That carrier's done!
V: One carrier. Continuing.
S: Good kill, carrier.
# hit_aa
S: Gun's down.
S: Anti-aircraft gun destroyed.
V: Gun's silent.
V: Good hit, triple-A.
J: Gun's destroyed. Air's safer now.
H: You got the gun!
N: That gun's finished!
S: One gun less. Good hit.
V: Gun's out. Moving on.
S: Good hit. Watch for others.
# hit_tech
S: Light vehicle destroyed.
H: Gun truck's gone!
J: Vehicle destroyed.
V: One vehicle down.
V: Truck's stopped.
M: The truck's stopped!
N: Got that one!
S: Good hit, gun truck.
V: Good hit. Next vehicle.
S: Vehicle's burning.
# hit_fuel
S: Fuel truck destroyed. Large fire.
H: Fuel truck's gone!
J: That was fuel. Stay clear of it.
N: The fuel's burning!
V: Good hit, fuel.
V: Fuel's burning. Avoiding the smoke.
S: Heavy smoke. That was their fuel.
S: Good hit. They won't get far without that.
M: There's fire everywhere over there!
V: Fuel truck's down.
# hit_ammo
S: Secondary explosions. That was ammunition.
H: Secondaries! Get down!
J: Secondaries, stay in cover!
V: Good secondaries.
V: Ammunition truck. Staying clear.
N: It's still going off!
S: Multiple secondaries, Viper. Keep your distance.
S: Good hit. That was meant for our lines.
H: Whole load's going up!
V: Ammo's burning. Continuing.
# hit_heli
S: Gunship's down.
V: Splash one gunship.
H: Helicopter's down!
J: Gunship destroyed.
M: It's falling! It's down!
S: Splash one, rotary.
V: Good hit, gunship.
N: The gunship's in the water!
S: Good kill. Low sky's clearer.
V: Gunship's down. Next.
# hit_boat
S: Gunboat destroyed.
V: Boat's sinking.
H: That boat's done!
N: Boat's going under!
V: Good hit, gunboat.
S: Good hit. It's dead in the water.
V: One boat down.
S: Boat's burning. Shift to the next.
# hit_inf
S: Good effect on infantry.
H: They're breaking!
J: Squad's down.
V: Troops scattered.
M: They're running!
S: They're pulling back into cover.
V: Good effect. They're moving off.
N: They're falling back!
H: That stopped them!
# near_miss
S: No effect. Adjust.
S: Short. Go again.
S: Long. Correct and re-attack.
V: Miss. Re-attacking.
V: Off target. Coming around.
V: No hit. Going again.
J: Wide. Correct and repeat.
H: Close, Viper. Go again!
N: Missed. They're still moving!
S: Miss. You have time, Viper.
V: Rushed it. Setting up again.
S: No joy on that one. Reset.
# danger
H: That's too close, Viper! Check your fire!
J: Danger close! Friendlies right here!
M: That hit near us! Please, further out!
N: Check fire! That's our position!
S: Viper, check your target. Friendlies danger close.
S: Watch your fire, Viper. Those are ours.
S: Too close to our people. Shift away.
# splash
S: Splash one!
S: Good kill, good kill.
S: Splash confirmed.
S: Bandit's down.
S: One less on the scope.
S: Kill confirmed, Viper.
S: That's a kill. Reset and continue.
S: Good kill. One chute.
V: Splash one.
V: Splash. Next target.
V: Good hit. Bandit's going down.
V: Splash one. Good chute.
V: He's out. Moving on.
V: Target's down. Checking six.
V: That's a kill.
V: Splash. Watching for his wingman.
A: I'm hit! I'm hit!
B: Fire in the cockpit!
C: Ejecting!
A: Lost control! Lost control!
B: Tell my family... I'm going down!
C: Left engine's gone! I can't hold it!
A: They got Two! Two is down!
# last_one
S: One left, Viper.
S: Single bandit remaining.
V: One more. Searching.
V: Last one. Engaging.
C: I'm the last one. I'm alone up here.
A: Command, my flight's gone. Request instructions.
S: Last contact. Finish it.
B: Everyone's down. It's only me.
S: One hostile remaining. He's not running.
# missile
S: Missile in the air! Break!
S: Launch! Defend, defend!
S: Viper, missile inbound!
S: Break! Break now!
S: Smoke in the air! Turn into it!
S: Inbound! Full bank, pull!
S: They fired! Defend!
S: Another launch! Keep turning!
V: Missile warning. Defending!
V: Viper's defending!
V: Tally the missile. Breaking!
A: Fox two!
B: Missile away!
C: Fox three! He's in range!
S: Launch detected! Move!
S: Missile, closing fast! Break!
# missile_ground
S: Ground launch! Break!
S: Shoulder missile! Defend!
S: Launch from the ground! Turn!
S: Infantry missile! Break, break!
H: Missile team! They're firing at you!
J: Smoke trail, from the ground! Move!
N: They just launched at you!
M: They're firing something at you!
V: Launch from below. Defending!
V: Missile off the ground. Breaking!
S: Missile, low! Flares!
# samup
S: Launcher's raising its tubes!
S: You're being tracked. Launch is imminent.
S: Radar lock from the ground. Kill it or turn.
S: Mud spike, Viper. Get ready to defend.
J: That launcher's turning toward you!
H: Launcher's up! It's pointing at you!
V: Spiked. I see the launcher.
V: Launcher's active. Preparing to break.
S: Battery's going hot!
# samlaunch
S: SAM launch! Break!
S: SAM in the air! Defend!
S: Big missile, climbing! Turn, turn!
S: Launcher's fired! Break now!
S: SAM! Full bank!
J: Launch! That's a launch! Move!
H: Missile's off the rail! Break, Viper!
V: SAM in the air. Defending!
V: Tally the SAM. Breaking!
S: Second SAM! Keep turning!
S: White smoke, climbing! Defend!
# samdown
S: Launcher destroyed.
S: SAM site's down.
V: Launcher's down.
V: Good hit. Launcher's dead.
J: Launcher's destroyed!
H: The missile truck's burning!
N: Launcher's gone!
M: That launcher's stopped!
S: One launcher less. Good kill.
# radardown
S: Radar's off the air. The launchers are blind.
S: Radar kill. They've lost guidance.
V: Radar's down. Launchers are next.
J: Radar's destroyed! They can't see you!
S: Good kill on the radar. You have time now.
V: Magnum hit. Radar's off.
# radardown0
S: Radar destroyed.
V: Radar's down.
J: Radar's stopped.
S: Emitter's off the air.
# sam_new
S: New launcher setting up. Hit it before it's ready.
S: Another battery, just arrived.
S: New emitter on the scope, Viper.
S: They've brought up another launcher.
# flared
S: Missile's gone for the flares. You're clear.
S: Decoyed. Good defense.
V: Flares worked. Resetting.
V: Missile's decoyed.
S: It took the flares. Keep moving.
V: Trashed it. Back in.
S: Threat's defeated.
A: He decoyed it!
# evaded
S: Missile defeated.
S: It overshot. You're clear.
S: Good break, Viper.
S: It lost you. Get your speed back.
S: Missile's gone past. Good turn.
V: Missile's defeated.
V: It's past me. Resetting.
V: Clear. That was close.
V: Defended. Back in the fight.
V: Still here, Skywatch. | S: Copy. I'm watching.
A: It missed! He out-turned it!
B: No hit. Fire again!
C: How did he get out of that?
S: You're clean, Viper. Breathe.
# hurt
S: You're taking hits. Move!
S: Get out of their fire, Viper!
S: You're hit. Get some distance.
S: Viper, status? | V: Hit, but still flying.
V: I'm hit. Systems are holding.
V: Taking fire. Moving.
V: Took one. Controls respond.
V: Caution lights. Still in the fight.
V: That hit something. Checking.
B: Good hits! Stay on him!
C: He's hit! Press the attack!
A: I see smoke! He's hit!
# critical
S: You're badly hit. Break off and recover!
S: Viper, extend! Get clear!
S: One more hit and we lose you. Get out of there!
V: Heavy damage. Extending.
V: Multiple failures. I need a minute.
V: She's hurt. Backing off.
S: You're trailing smoke, Viper. Disengage!
S: I don't want to write your name down. Extend!
# down
S: Viper One-One's down! I say again, Viper's down!
S: Viper, eject! Eject!
V: Mayday, mayday. Viper One-One's going down.
V: I've lost it. Ejecting!
S: All stations, we've lost Viper. Start the search.
S: Viper, answer me. Viper One-One, answer.
# back
S: You're leaving the area. Turn back.
S: Viper, the fight's behind you.
S: Viper, check your heading. You're going the wrong way.
S: Outside the area, Viper. Come about.
S: I'm losing you at this range. Turn around.
# low
S: You're very low, Viper.
S: Check your altitude.
S: Terrain, Viper. Watch it.
V: Staying low. Under their radar.
V: On the deck.
V: Low level. I have the ground.
S: I lose you when you're that low. | V: Then so do they.
S: Low, Viper. Eyes outside.
# lowpass
H: That was right over us! They're pinned!
H: Go again! They're running from the noise!
H: We see you, Viper! We see you!
H: Good to have you that close.
J: Low pass, right overhead.
J: They're taking cover. Do it again.
N: That shook every window here. Good.
N: They dropped their weapons and ran!
M: The patients heard you. It helps.
M: We heard you. Please stay close.
V: Show of force. Keeping their heads down.
V: Passing overhead, Hammer.
V: Right above you.
# streak
S: That's a run, Viper. Keep it going.
S: They're losing faster than they can replace.
S: Every shot's counting. Don't slow down.
S: Command's watching this. So am I.
H: They can't stop you! Keep going!
A: Who's flying that aircraft?
B: One aircraft! It's one aircraft!
C: All units, he's hitting everything!
D: Command, we're losing the whole company!
J: That's the best shooting I've seen.
N: They're scattering, Viper!
M: It's working! They're stopping!
V: Continuing the attack.
V: Staying on them.
# chain
S: Chain reaction. The whole line's going up.
S: Multiple targets destroyed.
H: It's spreading! Get down!
J: Multiple secondaries!
N: They were parked too close. It's all burning!
V: Multiple hits.
V: Good secondaries, several targets.
S: One shot, several kills. Good work.
# gunrun
V: Guns, guns, guns.
V: In with guns.
V: Gun run.
V: Guns hot.
H: He's on guns! Heads down!
J: Gun run. Stay in cover.
V: Switching to guns.
V: Short burst.
# shot_agm
V: Rifle.
V: Rifle, rifle.
V: Missile away.
V: Rifle. Time to target, short.
V: Rifle. Good lock.
# shot_bomb
V: Bombs away.
V: Pickle.
V: Weapons released.
V: Bombs off. Turning out.
V: Release. Heads down.
# shot_cbu
V: Cluster away.
V: Canister's off.
V: Cluster released. Wide pattern.
V: Weapon's off. Area target.
# shot_gpb
V: Penetrator away.
V: Guided bomb's off. Good lock.
V: Weapon's guiding.
V: Penetrator released. Deep target.
# shot_rkt
V: Rockets.
V: Rockets away.
V: Rippling rockets.
V: Rockets, rockets.
# shot_far
V: Fox three.
V: Fox three, multiple targets.
V: Fox three, ripple.
V: Missiles away. Multiple tracks.
# shot_hnt
V: Fox two.
V: Fox two. Good tone.
V: Tone. Fox two.
V: Fox two, close in.
# shot_lng
V: Fox three, long range.
V: Long shot away.
V: Fox three. Supporting the missile.
V: Fox three at distance.
# shot_crz
V: Bruiser.
V: Cruise missile away.
V: Bruiser. Heavy weapon inbound.
V: Heavy missile's off.
# strike
K: Viper, Dagger. We're in position, attacking now.
K: Dagger's in hot. Two targets.
K: Dagger's with you, Viper. Weapons away.
S: Friendly strike inbound. Stay clear of it.
S: Dagger's joining your attack, Viper.
# spared
S: Your signal dropped! Viper, answer! | V: Still here.
V: Direct hit. I'm still flying.
V: I should be dead. Continuing.
S: I thought I'd lost you. | V: Not yet.
V: Systems went dark. They're back. Still flying.
S: Viper, that hit went straight through! | V: I know. I'm all right.
# area
S: That area's clear. Move to the next.
S: One area less. Next is on your display.
V: Clear here. Moving on.
V: Area's cold. Next.
H: We're clear here! Help the others!
N: This side's quiet. Go on!
S: Good. The rest are further on.
S: Sector's clear. Continue, Viper.
# lost_men
H: Man down! Man down!
H: We've lost people here!
H: I need a medic! Viper, keep them off us!
J: I've lost a squad. We need help now!
M: Our guards are down!
N: We're taking casualties!
H: Man down! | V: I'm with you, Hammer. Holding them off.
J: We've lost people, Viper. | V: Copy. I'm right here.
M: They've hit one of our medics. | V: Copy, Mercy. I'll stop them.
# saved_medic
S: All ambulances accounted for.
H: The drivers are all right. All of them.
S: Every ambulance is through. | V: Copy. Every one.
M: The wounded are safe. Thank you.
V: Ambulances are clear. | S: Confirmed.
# saved_camp
S: The camp's safe.
M: Everyone here's all right.
N: The post's still ours.
J: The people here are safe.
M: No losses here, Viper. | V: Copy. No losses.
S: The perimeter held. | V: Copy. Good people down there.
# saved_post
J: Control room's intact.
S: The post's still operating.
J: Everyone's accounted for. | V: Copy, everyone.
J: We held, Viper. | V: You did.
# saved_cargo
T: Atlas is up. Thank you, Viper.
S: Transport's away, no damage.
T: Everyone's on board, everyone's safe. | V: Copy, Atlas.
V: Transport's clear. | S: Confirmed. On its way home.
# more_ground
S: More vehicles joining the fight.
S: Reinforcements on the road.
S: New group, same direction.
S: Second wave coming in.
H: More of them, behind the first!
J: Fresh vehicles, coming in!
N: More of them!
M: There are more coming!
V: More targets. Engaging.
V: Second group in sight.
V: Copy, more vehicles. Continuing.
S: They're feeding more into it. Keep hitting.
# mixed
S: Bandit joining the fight. Check your six!
S: Fighter overhead, Viper!
S: Air threat, high! Look up!
S: Hostile aircraft, coming down on you!
S: You have company. Single bandit.
S: New air contact, hostile! Watch your back!
V: Contact, high. Splitting my attention.
# gunship
S: Enemy gunship, low, inbound.
S: Attack helicopter on the scope. Hostile.
H: Enemy helicopter!
J: Gunship inbound! We can't stop that!
M: There's a helicopter coming at us!
N: Gunship, coming in low!
V: Tally the gunship.
S: Rotary contact, hostile. Priority target.
# enemy_talk
?air A: He's behind me! Get him off me!
?air B: Stay with me. We attack together.
?air C: I had him. He's gone. Where is he?
?air A: Don't follow him down!
?air B: They sent one aircraft against us?
?air C: Command, this isn't what we were briefed!
?air A: Cover my turn!
?air B: Press the attack. Don't let him breathe.
?air C: Low fuel. I'm staying.
?air A: Bring him to me.
?air B: Patience. Wait for the turn.
?air C: He's done this before.
?air A: Three, where are you? Three, answer!
?air B: Stay in formation. Fear's what kills you.
?air C: I have a daughter. I have to land today.
?air A: Two's hit! Two, get out!
?air B: He's one man. Remember that.
?air C: Command says no retreat. Turning back in.
?air A: Weapons free. End this.
?air B: Extend, extend! He's inside your turn!
# foe_ground
?ground D: Move that gun! He's coming back!
?ground D: Spread out! Don't bunch up!
?ground D: Push forward! He can't be everywhere!
?ground D: Where's our air cover?
?ground D: Off the road! Get off the road!
?sam D: Launcher crew, fire! Why aren't you firing?
?blind D: Radar's gone! We're firing blind!
?ammo D: Get those shells away from here!
?fuel D: Move the fuel trucks! Now!
?ground D: Ignore the aircraft! Keep firing at their line!
?ground D: I can hear it. Where is it?
?ground D: Hold your ground!
?ground D: Get the wounded behind the wall!
?aa D: Gun crew, track left! Left!
?tank D: Driver, reverse! Reverse!
?ground D: Command, we need support! Command, answer!
?ground D: Third platoon isn't answering!
?ground D: We can't stay here!
?ground D: Orders are to advance. We advance!
?tank D: Smoke! Put down smoke!
?ground D: Medic! Over here!
?aa D: Barrel's overheating! Keep firing!
# idle
S: Good work, Viper. Catch your breath. | V: Copy. Catching it.
S: Fuel and weapons look good from here. | V: Confirmed. All green.
V: Gauges are green. Ready when you are. | S: Copy. Stand by.
S: Stand by, Viper. Building the next picture. | V: Standing by.
S: How are you holding up? | V: Good. Neck's stiff. Ask me in an hour.
V: Skywatch, how long have you been on shift? | S: Nineteen hours. | V: Get some coffee.
S: Thirty-one years today, Viper. | V: I was two when it started. | S: I wasn't born.
S: The last ceasefire lasted eleven minutes. | V: I remember how quiet it was.
V: Skywatch, who started this war? | S: It depends who you ask. | V: I'm asking you. | S: Nobody who's still fighting it.
S: What will you do when it's over? | V: Sleep. Then I don't know. You? | S: Walk somewhere without a radio.
V: How many names today? | S: None so far. | V: Let's keep it that way.
S: I write down everyone who stops answering, Viper. | V: I know. | S: Don't make me write yours.
S: There used to be four Vipers on this frequency. | V: I still leave them room in the formation.
V: Do you ever land, Skywatch? | S: When there's somebody to take over. | V: So, no.
S: Hammer lost four people last week. They haven't asked for relief. | V: They won't. Send it anyway.
S: You always leave last, Viper. | V: Somebody has to see everyone out.
S: Do you get used to it? | V: No. I'd stop flying if I did.
V: That boy who lost his brother. Is he eating? | S: He is now. Someone sat with him. | V: Good.
S: Medical wants to see you after this one. | V: I'll go. | S: You said that last time. | V: I'll go, Skywatch.
S: The civilians listen to this channel at night. | V: Why? | S: They say it helps to know somebody's up there.
V: Anything on the wounded from this morning? | S: Two critical, both stable. | V: Copy. Thank you.
S: Command's asking for a report. | V: Tell them we're still here.
S: Your ground crew worked through the night. | V: I know. They signed the inside of the panel.
V: It's quiet. | S: It won't last. Stay ready. | V: Always.
S: Weather's holding. Visibility's good. | V: Copy.
V: Checking systems. Radar good, warning receiver good. | S: Copy. Datalink's good.
S: Intelligence says they're running short of crews. | V: So are we.
S: They're sending eighteen-year-olds now, Viper. | V: I know. I hear them on the radio.
V: Do you think about them? The other side? | S: I hear them too. | V: Yes.
S: You could have taken the training post. | V: I've trained enough people I had to bury.
S: Hammer says the ground feels different when you're up here. | V: Tell Hammer it works both ways.
S: Sentry hasn't slept since Tuesday. | V: Tell Sentry I have the watch.
V: Any mail? | S: One letter. No return address. | V: Keep it for me.
S: They named the new field hospital after One-Three. | V: She'd have hated that. | S: I know. They did it anyway.
S: That was good shooting back there. | V: It was good calling.
V: What do you see from up there, Skywatch? | S: Lights, mostly. More than last year. | V: That's something.
S: Your heart rate's down. Good. | V: You can see that? | S: I can hear it in your breathing.
S: We have a relief crew training. Six weeks. | V: Give them eight.
V: If I don't come back from one of these, don't send Hammer after me. | S: I wouldn't be able to stop them.
S: Somebody painted four snakes on the hangar door. | V: I saw. | S: They got the names right.
S: A school opened yesterday. Two streets behind the old front. | V: Then the front did its job.
V: Skywatch, talk to me. Anything. | S: It's raining at home. The windows are open. I can smell it from here, if I try. | V: Thank you.
S: Viper, your family's record still says no next of kin. | V: That's right. | S: I put my name down. | V: ... Copy.
?!base S: The people down there have lived with this sky for thirty-one years. | V: Then let's give them a quiet one.
?!base V: There are lights on down there. | S: They stopped using blackout curtains when you took over the sector.
?night V: Clear night. No moon. | S: Good for us. Good for them, too.
?night S: You're hard to see out there, Viper. | V: That's the idea.
?!night V: Good visibility. I can see all the way to the front. | S: What does it look like? | V: Smoke.
S: Refuelling is standing by if you need it. | V: Copy. Not yet.
V: Weapons check. Safe for now. | S: Copy, safe.
S: I'm showing nothing for the next minute. | V: Copy. Stretching my hands.
S: Anchor sent a list of ships that got through this month. All of them. | V: Read it to me later. Slowly.
V: Thank you for staying on, Skywatch. | S: Where else would I be?
# idle_fight
?foes S: Targets remain, Viper. Press the attack.
?foes V: Setting up the next pass.
?foes S: Still hostile down there. Continue.
?many S: Several targets left. Take them in order.
?one S: One target remaining.
?one V: One left. Lining it up.
?last S: This is the last group. Finish it here.
?hammer H: Still taking fire here!
?hammer H: They're digging in, Viper. We need them out of there.
?hammer H: We can hold, but not forever.
?anchor N: Still under fire here, Viper!
?anchor N: They haven't given up. Neither have we.
?mercy M: They're still shooting at us!
?mercy M: We need a few more minutes, Viper. Please.
?sentry J: Targets still up. We're holding.
?sentry J: Ammunition's low here, Viper.
?sam S: That launcher's still active.
?radar S: Take the radar and the launchers go blind.
?aa S: Watch the gun on your run in.
?fuel S: There's a fuel truck in that group. Hit it, and the rest will burn.
?ammo S: Ammunition truck in the open. That's your best target.
?heli S: Gunship's still flying.
?boat S: Boats are still moving.
?tank S: Armor's still advancing.
?tank V: Tracking the armor.
?inf J: Watch the infantry. They carry missiles.
?inf S: Infantry down there with shoulder missiles. Stay fast.
?hurt S: You're damaged. A few seconds clear of fire and the systems recover.
?hurt V: Nursing it. Still in the fight.
# at_spire
S: Meridian Spire, off your nose. Mind it.
V: Passing the Spire.
# at_needle
S: Signal Tower ahead. This frequency runs through it.
V: Signal Tower, close aboard.
# at_stadium
S: Harbour Bowl below you.
V: Over the Harbour Bowl. It's been a hospital longer than a stadium.
# at_cathedral
S: Saint Orin below. Four hundred years old. Careful.
V: Cathedral's still standing.
# at_old
S: Old Quarter below. Those houses are occupied.
V: Over the Old Quarter. Watching my fire.
# at_power
S: Northgate below. Stay clear of the stacks.
V: Power station in sight. Lights are on.
# at_airport
S: You're over Meridian Airport.
V: Airport below. Runway's intact.
# at_rail
S: Central Station below.
V: Over the station. Platforms are empty.
# at_yard
S: Goods yard below you.
V: Crossing the goods yard.
# at_hotel
S: Twin Sails below. It's full of refugees.
V: Passing the hotel. People at the windows.
# at_arch
S: Arch Bridge ahead. Watch your clearance.
V: Arch Bridge in sight.
# at_bridge
S: Strait Bridge below.
V: Over the Strait Bridge. Still standing.
# at_port
S: Docks below. Watch the cranes.
V: Over the docks.
# at_marina
S: Marina below. Civilian boats only.
V: Marina's below me. No military traffic.
# at_park
S: Grand Park below. There are people sheltering in it.
V: Over the park. Tents, a lot of them.
# wx_rain
S: Rain over the whole area, low ceiling. | V: Copy. Working off the sensors.
S: Heavy rain, Viper. Their gunners can't see far. | V: Copy. Neither can I.
V: Skywatch, rain on the canopy, visibility's down. | S: Copy. Trust your instruments.
S: Weather's closing in. | V: Copy. Continuing.
# wx_storm
S: Thunderstorm over the target. | V: Copy. Going in under it.
S: Lightning in the area. Expect interference. | V: Copy.
V: Heavy turbulence. | S: Copy. Hold your line.
S: Storm cells across the area. It'll spoil their aim. | V: Copy. I'll use it.
# wx_sand
S: Sandstorm down low. Clear above five hundred meters. | V: Copy. Attacking from above.
V: No visual on the ground. | S: Copy. Follow your display.
S: Dust's moving through. Watch your intakes. | V: Copy.
# wx_snow
S: Snow over the valley. The peaks are hard to see. | V: Copy. Keeping my distance.
V: White on white out here. | S: Copy. Fly your instruments.
S: Heavy snowfall. The crews on the ground are freezing. | V: Copy. Ours too.
# wx_fog
S: Ground fog. Your radar sees through it. | V: Copy.
V: Fog on the deck. No visual. | S: Copy. Use your sensors.
S: They're hiding in that fog. | V: Copy. Looking.
# wx_bolt
V: Lightning, close.
S: That was thunder, not a launch.
V: Lightning strike nearby. Systems are fine.
S: Just the weather. You're clean.
# coda
S: Viper, you're cleared home. | V: Copy. Coming home.
V: Skywatch, Viper's safe, heading home. | S: Copy. I have you all the way in.
S: That's everyone accounted for. | V: Copy. Then I can land.
H: Viper, Hammer. We're all here. | V: Copy, Hammer. All here.
S: Take a minute, Viper. Look at it. | V: It's almost peaceful from here.
S: They'll remember this one. | V: I hope they won't have to.
V: What's the count? | S: No names today. | V: Good. Close the book.
S: Good work today. | V: You too. Go and get some sleep.
N: Anchor to Viper. The harbor's lights are on for you. | V: I see them. Thank you.
J: Sentry has the watch, Viper. Go home. | V: Copy, Sentry. You have the watch.
S: Another day, Viper. | V: Another day. They have one more down there, too.
S: Runway's clear. The ground crew's waiting. | V: Copy. On final.
V: One-One's off station. | S: Copy, One-One. Come home.
# coda_kind
S: They're all home, Viper. | V: Copy. All home.
M: They're asleep, Viper. All of them. | V: Then I'll keep it quiet.
S: You did a good thing today. | V: We did.
M: Somebody asked me what you look like. I said I don't know. | V: Tell them I was glad to be there.
S: Every name on my list answered. | V: Read them to me on the way home.
# tape
V: Cockpit audio's on.
V: Music on. Low.
S: You're on an open channel, Viper. | V: Copy. Turning it down.
S: Is that music? | V: It keeps me awake. | S: Leave it on.
V: One-Two used to play this one.
# tale
S: Viper, off the record. The listening post at Caldrin picked up a beacon last night. Forty seconds, then nothing. | V: Whose? | S: An old code. I'm checking it.
S: That beacon was on the air again. Same time, same forty seconds. | V: Whose code is it, Skywatch? | S: One of ours. I want to be sure before I say more.
S: I'm sure now. It's a survival radio. Issued to Viper One-Two. | V: ... Say again. | S: Tomas, Viper. It's Tomas's radio.
V: I saw him go down. Three years ago. There was no chute. | S: I know. I wrote his name down myself. | V: So somebody found the radio. | S: Maybe.
S: The beacon isn't just on and off. There's a pattern. Four short, one long. | V: Four short, one long. | S: Does that mean something? | V: It's how we called each other in. All four of us.
V: Who else knows about this? | S: You, me, and one signals sergeant who hasn't seen anything. | V: Keep it that way.
S: I have a rough position. North of the river. There's a prison camp there. | V: How rough? | S: Two kilometers. I need more transmissions.
S: He's sending every night now. Always forty seconds. | V: He's counting. It takes them a minute to get a fix. | S: Then he's careful. | V: He always was.
V: I should've gone back that day. | S: You had no fuel and two missiles behind you. I was on the radio, Viper. I told you to go home. | V: I know. I listened.
S: Nothing last night. | V: Battery? | S: Or a search. We wait.
S: Second night, nothing. | V: He'll send. | S: Viper. | V: He'll send, Skywatch.
S: He's back. Four short, one long, and then a number. Thirty-one. | V: The year? | S: Or thirty-one people in that camp. | V: He'd count the people.
V: We could take Dagger in there. Low, at night. | S: Command says no. They'd shoot the prisoners before we landed. | V: Command knows? | S: I had to tell them. I'm sorry.
S: There's a colonel on the other side who answers letters. | V: You've been writing to them? | S: To one person. About prisoners. For a year now.
S: They've confirmed the camp. Thirty-one prisoners. They won't give us names. | V: What do they want? | S: Thirty-one of theirs. | V: Then give them thirty-one.
V: What does the colonel sound like? | S: Tired. There's a son somewhere on our side, in a camp. | V: Then the colonel's listening for a beacon, too.
S: The lists are being checked. It could take weeks. | V: Is he still sending? | S: Every night. | V: Can we answer him? | S: Not without giving him away.
V: I flew along the river last night. High. Navigation lights on. Four short, one long. | S: I saw it on my scope. I didn't log it. | V: Did he see it? | S: He sent for forty-one seconds. He's never late.
S: They've agreed on a place, Viper. The dam at Caldrin. | V: Where it started. | S: Where it started. They want a ceasefire of eleven minutes.
V: Eleven minutes, for sixty-two people to cross a bridge. | S: It's four hundred meters. Some of them can't walk. | V: Then somebody carries them.
S: They're asking for a guarantee from the air. One aircraft from each side, weapons safe. | V: Who's flying theirs? | S: They wouldn't say. | V: I'll fly ours.
S: It's tomorrow. | V: What if it goes wrong? | S: Then you're the only one up there. | V: And if it doesn't? | S: Then so is he.
S: Before you ask, I don't know what he looks like now. Three years is a long time. | V: He'll be thinner. He'll be standing at the back, letting the others go first.
S: You held that circle for eleven minutes and never touched the switch. | V: Neither did the other one. | S: Sixty-two people, Viper. All of them made it across.
V: He was the last one on the bridge. He looked up. | S: Did he see you? | V: He held up four fingers. | S: And you? | V: I rocked the wings. It's all I could do.
S: He's in the hospital. Forty-eight kilos and he's giving orders. | V: Has he asked for anything? | S: He asked who's been flying on your left. | V: What did you tell him? | S: Nobody. You kept it open.
V: I sat with him today. He can't close his right hand. He won't fly again. | S: How is he? | V: He asked about the others. One-Three and One-Four. I had to tell him. | S: I'm sorry, Viper.
S: I crossed out a name today. In three years I've never done that. | V: How did it feel? | S: I did it twice, to be sure.
S: The colonel's son went home on that bridge. I had one line from the other side. Thank you. | V: Did you answer? | S: I said the same.
S: There's a new voice training on the radio next to me. He can hold a headset with his left hand. | V: Is he any good? | S: He says you turn too wide. | V: Tell One-Two I heard that.
S: They're asking for another eleven minutes, Viper. Another camp, forty names. | V: Same place? | S: Same place. | V: Then put me down for it. Every time.
`;
