// Everything that is said in answer to what happens. Same format as script1.js. Keep these short: they compete with the fight.
export default `
# checkin
S: Viper One-One, Skywatch. Radar contact. Stand by for tasking. | V: Viper, standing by.
# good_hit
H: Good hit! Good hit!
H: Direct hit! That one is burning.
H: That is a kill! Do it again!
S: Good effect on target.
N: Hit! I saw it from the window!
N: Bullseye, Viper!
M: You got one! They are backing up!
J: Good impact. Target destroyed.
J: That is a hit. Shift to the next one.
V: That is one less.
# hit_tank
H: Scratch one tank!
H: The turret just left the building!
S: Tank destroyed.
J: Tank kill confirmed. Next.
N: One tank gone. I could kiss that jet.
M: That was a tank! Was that a tank?
V: Heavy armor down.
V: Splash one tank.
H: Tank is cooking off! Stay clear of it!
# hit_apc
H: Carrier is burning!
S: Good kill. Troop carrier.
J: Carrier destroyed. Nobody got out in time to matter.
V: Carrier is out of the fight.
N: Their taxi just blew up!
H: That was their ride home.
# hit_aa
S: Gun is down. Less lead in the air for you.
V: That gun is finished.
J: Anti-air gun destroyed. Breathe easy.
H: You got the gun! We can lift our heads!
S: One gun silent.
# hit_tech
H: Gun truck is gone!
V: One truck, off the road.
M: The truck stopped! It stopped!
J: Technical destroyed.
N: That truck will not be back.
S: Light vehicle destroyed.
# hit_fuel
S: That was fuel. I can see it on satellite.
H: Whoa! Fuel truck, gone!
N: The fuel is burning! Look at that!
V: That one was full.
J: Fuel truck. My eyes. Warn me next time.
# hit_ammo
S: Secondary explosions! That was ammunition.
H: It is still going off! Keep your heads down!
V: Ammunition truck. Lots of it.
J: Secondaries, secondaries! Everybody down!
N: That is their whole supper, up in smoke.
# hit_heli
S: Gunship is going down.
V: Splash one gunship.
H: That helicopter is done! Thank you!
M: The helicopter is falling! It is over!
J: Gunship destroyed. Good shot.
# hit_boat
V: Boat is sinking.
S: Gunboat destroyed.
H: One more for the fish!
N: That one is going to the bottom.
# hit_inf
H: Infantry is down. They are breaking!
J: Squad neutralized.
V: Troops are scattered.
S: Good effect on infantry.
M: They are running!
# near_miss
V: Miss. Coming around again.
H: Close, but no. Again, Viper!
S: No effect. Reattack when able.
J: Wide. Correct and go again.
N: You scared them, at least.
V: Long. I will fix that.
# danger
H: That was close to us, Viper! Way too close!
J: Check your target! Friendlies nearby!
M: That shook the tents! Please, further out!
N: Hey! We are over here! Do not do that again!
S: Viper, watch your drops. Friendlies danger close.
# splash
V: Splash one!
S: Good kill, good kill.
V: Fox two. Splash!
S: That is one fighter off the board.
V: He is burning. No chute.
S: Skywatch confirms, one bandit down.
V: Got him.
S: Scope shows one less. Keep going.
V: Splash bandit. Who is next?
S: Nice shot, Viper.
A: I am hit! I am hit!
B: Fire! Fire in the cockpit!
C: Ejecting! Ejecting!
# last_one
S: One left, Viper.
S: Single bandit remaining. Finish it.
V: One more. Where are you hiding?
C: I am the last one? Where is everybody?
A: Command, I am alone up here!
# missile
S: Missile in the air! Break!
S: Launch, launch! Turn hard!
S: Viper, you have one coming at you!
S: Smoke in the air! Defend!
S: They fired! Get that nose around!
S: Missile! Turn into it, now!
S: Another one, Viper! Move!
S: Inbound! Full bank, pull!
S: Break left or right, just break!
V: Missile warning. Turning hard!
V: I see the smoke. Breaking!
A: Fox two! Fox two!
B: Missile away. Goodbye, Viper.
C: Fire! This one is mine!
S: Launch detected! Do not fly straight!
S: They fired again! Defend, defend!
# missile_ground
S: Shoulder missile, from the ground! Break!
S: Launch from the street! Turn!
S: Ground launch! Hard turn, Viper!
H: Missile! They have a missile team!
J: Smoke trail from the infantry! Get out of there!
N: Someone just fired at you from the pier side!
M: They are shooting a rocket at you!
V: Missile from below. Breaking!
S: Another launch from the ground! Pull!
S: Infantry with missiles, Viper. Turn, turn!
# samup
S: Launcher is waking up. It is turning toward you.
S: Viper, a launcher is raising its tubes!
S: They are tracking you. Launch is coming.
J: The launcher is moving! It is looking at you!
H: Viper, that missile truck is pointing right at you!
V: Launcher is up. I see it.
S: Radar lock from the ground. Kill it or turn.
S: Tubes up, tubes up! Get ready to break!
V: He is raising the box. Let us see who is faster.
# samlaunch
S: Big missile, in the air! Break now!
S: SAM launch! Turn, Viper, turn!
S: Launcher has fired! Bank hard!
S: SAM! SAM! Pull!
S: Another SAM, coming up fast! Break!
J: That is a launch! Big one! Move!
H: Holy, look at that thing go! Viper, break!
V: SAM in the air. Going hard.
S: White smoke, climbing! Do not fly straight!
S: It launched! Full bank, now!
# samdown
S: Launcher destroyed.
V: That launcher is scrap.
J: Launcher is down! Good kill!
S: One launcher off the board.
H: The missile truck is burning!
N: Launcher is gone! Do the rest!
V: No more missiles from that one.
# radardown
S: Radar is off the air! Their launchers are blind!
J: Radar destroyed! They cannot see you any more!
V: Radar is down. Now they are just trucks.
S: Good kill on the radar. The launchers are blind, Viper. Take your time.
# radardown0
S: Radar destroyed. Nobody left for it to talk to.
V: That radar has stopped turning.
J: Radar is down.
# sam_new
S: New launcher just rolled in, Viper.
S: Another missile battery, setting up now. Hit it before it is ready.
# flared
V: Flares worked. It went for the heat.
S: It took the flares! You are clear.
V: Good flares. That was close.
S: Decoyed! Nicely done.
V: It liked the flares better than me.
S: Missile is chasing your flares. You are clean.
# evaded
S: Missile defeated.
V: It could not make the turn.
S: Missile overshot! Beautiful turn.
V: Went right past me.
S: It lost you! Keep that energy.
V: Too slow to turn. Bye.
S: You out-turned it, Viper.
A: Nobody can turn like that!
V: That one is going to the sea.
S: Overshoot, overshoot! You are clear.
# hurt
V: I am hit, but still flying.
S: You are taking hits, Viper. Move!
V: Took one. Everything still works. Mostly.
S: That hit you, Viper. Give yourself some room.
V: Lights on the panel. I have had worse.
B: That was a hit! Did you see that?
S: Get out of their fire, Viper!
# critical
S: Viper, you are smoking badly. Get clear and let it breathe!
V: She is hurt. I need a few seconds.
S: One more hit and you are done. Break away!
V: Warning lights everywhere. Backing off.
S: Viper, extend! Let the systems recover!
# down
S: Viper One-One is down! I repeat, Viper is down!
V: I have lost it! Going down!
S: Viper, eject! Eject!
S: We lost Viper. All stations, we lost Viper.
# back
S: You are leaving the area, Viper. Turn back to the city.
S: Viper, the fight is behind you. Come about.
S: Wrong way, Viper. We need you over the city.
# low
S: Viper, I lost you for a second. How low are you?
S: That is very low, Viper.
V: Down in the weeds.
S: Altitude, Viper. You are below the rooftops.
V: Reading street signs from up here.
S: Somebody will complain about their windows.
# lowpass
H: Woo! You nearly took my helmet off!
H: Look at that! Right over our heads!
H: Do that again! They are running from the noise alone!
J: Low pass, right over us. Show off.
N: You just blew all my papers into the harbor!
M: The wounded are cheering, Viper. Do that again.
H: I could count the rivets!
N: That is the best sound in the world!
J: Everyone here just stood a little taller.
M: That was you? The whole tent jumped!
V: Just saying hello.
# streak
S: Viper is on a tear!
S: They cannot stop you, Viper. Keep going!
H: Leave some for us, Viper!
A: Who is that pilot?
B: It is only one plane! One!
S: I am running out of space to write these down.
J: Remind me never to park near you.
V: I am just getting warm.
N: Are you paid by the piece, Viper?
M: Whoever you are, do not stop!
C: Where did that come from?
# chain
S: Chain reaction! The whole line is going up!
V: One spark. That is all it took.
H: It is spreading! Get down, get down!
J: Multiple secondaries. That was not one bomb.
N: They parked too close. Lovely.
S: Three for the price of one, Viper.
# gunrun
V: Guns, guns, guns.
V: In with the cannon.
V: Strafing.
H: Here comes the gun! Heads down!
V: Rolling in with guns.
J: Cannon run. Keep it steady.
V: Nice and low. Guns.
# shot_agm
V: Rifle.
V: Missile away, going for the armor.
V: Rifle! Over the roofs it goes.
# shot_bomb
V: Bombs away.
V: Three away.
V: Pickle, pickle, pickle.
V: Heavy ones on the way.
# shot_cbu
V: Cluster away.
V: Canister is off. Opening.
V: Cover the street.
V: Cluster released. Get inside, everybody.
# shot_rkt
V: Rockets, rockets!
V: Rippling rockets.
V: Eight in the air.
V: Rockets away.
# shot_far
V: Fox three.
V: Fox three, multiple.
# shot_hnt
V: Fox two! Turn all you want.
V: Off the rail. It does not let go.
# shot_lng
V: Fox three! Long shot.
V: Long-range missile away.
# shot_crz
V: Bruiser! It knows the way.
V: Big bird released. Clear the block.
V: One away, and it brings the whole street down.
# strike
K: Viper, Dagger. We have two of them from up here. Bombs away.
K: Save some for us, One-One. Dagger is in hot.
K: Dagger on station. Two marks, two bombs.
S: Friendly strike inbound, Viper. They heard you needed a hand.
# spared
V: That one went right through! Still flying. Somehow.
S: Viper, your signal dropped! | V: Not today, Skywatch. Not today.
V: Lights are out, wings are on. I will take it.
# area
S: That street is clear, Viper. The rest are further down.
S: Good, that corner is quiet. Next one is on your radar.
V: Nothing left here. Moving on.
S: One less street to worry about. Keep moving, One-One.
H: Our street is clear! Go help the others!
# lost_men
H: Man down! We have people down here!
J: I lost a squad. Viper, we need help!
M: Our guards are down! There is nobody at the gate!
# saved_medic
S: All ambulances accounted for.
H: Drivers are fine. Shaken, but fine.
# saved_camp
S: The camp is safe.
M: Everyone in the tents is all right.
N: Post is standing. So are we.
J: The people at the ramp are safe.
# saved_post
J: Control room is untouched. Nearly.
S: The station is still on the grid.
# saved_cargo
T: Wheels up! Thank you, Viper!
# more_ground
S: More vehicles joining the fight.
S: New group, Viper. Same road.
H: More of them, coming up behind!
J: Fresh ones, rolling in!
N: There is more! There is always more!
M: More trucks! They keep coming!
S: Reinforcements on the road. Keep hitting.
V: More targets. Good.
# mixed
S: Fighter overhead! Watch your back!
S: Bandit joining the ground fight, Viper!
S: You have company. One fighter, coming down on you.
S: Air threat, Viper! Look up!
# gunship
S: Gunship, low, coming in over the roofs.
H: Helicopter! Enemy helicopter!
J: Gunship inbound! We cannot stop that!
M: There is a helicopter, and it is not ours!
N: Attack helicopter, over the water!
S: Enemy gunship on the scope. Take it down.
# enemy_talk
?air A: Behind me! Get that jet off me!
?air B: Stay with me. We attack together.
?air C: In my sights. No, wait. Gone. Where?
?air A: Do not follow that jet down. Do not follow it down!
?air B: One plane. They sent one plane against us?
?air C: Command, this is not what you told us!
?air A: Cover my turn!
?air B: That jet burns like any other. Press!
?air C: Nothing that old should be this fast.
?air A: Drag the Viper to me. I will finish it.
?air B: Patience. Wait for the turn.
?air C: Low fuel. I am staying anyway.
# foe_ground
?ground D: Move that gun! The jet is coming back!
?ground D: Do not bunch up! One bomb will take us all!
?ground D: Push forward! The jet cannot be everywhere!
?ground D: Where is our air cover?
?ground D: Off the road! Off the road!
?sam D: Launcher crew, why are you not firing?
?blind D: Radar is gone! We are shooting at the sky!
?ammo D: Get those shells away from here!
?fuel D: Move the fuel! Move the fuel!
?ground D: Keep shooting at their line! Ignore the jet!
?ground D: I can hear the jet. Where is it?
?ground D: Hold your ground! Hold!
# idle
S: Good flying, Viper. Catch your breath.
V: Nice evening for it.
S: Fuel and weapons look good from here.
V: Checking gauges. All green.
?!base S: The whole city is listening to this channel, you know.
?!base V: I can see people on the rooftops down there.
S: Stand by, Viper. Working on the next one.
V: Still here, Skywatch.
S: Somebody painted your call sign on a wall. Spelled it wrong, too.
V: When this is over, I am sleeping for a week.
S: Weather holds for another hour. Use it.
?!night V: That sun is right in my eyes.
# idle_fight
?foes S: Targets remain, Viper. Do not let them settle.
?hammer H: Still taking fire here, Viper!
?hammer H: They are digging in. Make them regret it.
?anchor N: We are still here, Viper. So are they.
?mercy M: Please, they are still shooting at us!
?sentry J: Targets still up. Whenever you are ready.
?sam S: That launcher is still alive, Viper.
?radar S: Kill the radar and the launchers go blind.
?aa S: Mind the gun on your way in.
?fuel S: See the fuel truck? Everything next to it will go too.
?ammo S: Ammunition truck in the open, Viper. That is your best target.
?heli S: That gunship is still flying. Your missiles can reach it.
?boat S: Boats are still in the strait.
?foes V: Lining up the next pass.
?last S: This is the last of them, Viper. Finish it here.
?inf J: Watch the infantry. They carry missiles.
?hurt S: You look rough, Viper. Seven quiet seconds and the systems recover.
# at_spire
S: That is Meridian Spire off your nose. Go around it, please.
V: Passing the Spire. Somebody left the lights on.
# at_needle
V: Signal Tower, close aboard.
S: Mind the Signal Tower, Viper. This radio runs through it.
# at_stadium
V: Over the Harbour Bowl. I saw a final there once.
S: That is the Harbour Bowl below you. Different kind of match tonight.
# at_cathedral
S: Careful around Saint Orin. It has stood for four hundred years.
V: Cathedral on my wing. Still standing.
# at_old
V: Over the Old Quarter. Narrow streets down there.
S: Old Quarter below you. People are still in those houses, Viper.
# at_power
V: Northgate Power Station below. Stacks are tall.
S: That is Northgate. Do not hit the chimneys.
# at_airport
V: Meridian Airport in sight. Long runway. Tempting.
S: You are over the airport, Viper. No landing yet.
# at_rail
V: Central Station below. No trains tonight.
S: Central Station. Last train left two days ago.
# at_yard
V: Crossing the goods yard.
S: Goods yard below you, Viper.
# at_hotel
V: Twin Sails on the right. Nice pool.
S: That is the Twin Sails Hotel. The top floor has the best view of you.
# at_arch
V: Coming up on the Arch Bridge. Do I dare?
S: Arch Bridge ahead. Over it, Viper. Over it.
# at_bridge
V: Strait Bridge below me.
S: You are over the Strait Bridge.
# at_port
V: Cranes ahead. I am over the docks.
S: Docks below you. Watch the cranes.
# at_marina
V: Somebody has a very nice boat down there.
S: That is the marina, Viper. Civilian boats only.
# at_park
V: Grand Park. Greenest thing I have seen all day.
S: Grand Park below. The ducks are neutral.
# wx_rain
S: Viper, Skywatch. Rain over the whole box, and a low grey ceiling. | V: Copy. I needed to wash the jet anyway.
S: Wet weather down there, Viper. Their gunners are squinting into it. | V: Good. Let them squint.
V: Skywatch, rain on the canopy. I can still see the ground. | S: Then so can they, only worse. Use it.
S: Viper, it is pouring on the target. Trust the boxes on your display before your eyes. | V: Boxes first, eyes second. Got it.
# wx_storm
S: Viper, there is a thunderstorm sitting right on top of the target. | V: Of course there is. Going in under it.
S: Lightning in the area, Viper. It is loud, but it is not aiming at you. | V: That makes one of them.
V: Skywatch, I have lightning on both sides. | S: Our jets are built for it. Fly your line and let it rumble.
S: Storm cells all over the box. Whoever is shooting at you will have a hard time aiming. | V: I will take every bit of help the sky wants to give.
# wx_sand
S: Viper, a wall of dust is moving through. It is thick down low and clear above five hundred meters. | V: Then I look from above and strike from above.
S: Sandstorm on the deck. Climb if you lose the picture. | V: Climbing is what I do best.
V: Skywatch, everything below me is orange. | S: That is the desert coming up to meet you. Stay on the boxes.
# wx_snow
S: Snow is falling across the valley, Viper. Mind the peaks, they are the same color as the sky. | V: White on white. I will keep my distance.
S: Heavy snowfall, Viper. The crews on the ground are cold and slow today. | V: Then let us not keep them waiting.
V: Skywatch, flakes are coming at me like stars. | S: Pretty, I am sure. Watch the ridge line.
# wx_fog
S: Morning fog on the ground, Viper. The high spots are sticking out of it like islands. | V: I see it. Quiet down there. Not for long.
S: Fog is hiding the low ground. Your radar does not care, and neither should you. | V: Copy, Skywatch. Following the boxes.
V: Skywatch, it looks like I am flying over milk. | S: There are guns under that milk, Viper. Look twice.
# wx_bolt
V: That one was close.
V: Lightning. For a second I could see everything.
S: Just the weather, Viper. Keep going.
S: That was thunder, not a gun.
`;
