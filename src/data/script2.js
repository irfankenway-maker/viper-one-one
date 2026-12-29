// Everything that is said in answer to what happens. Same format as script1.js. Keep these short: they compete with the fight.
export default `
# checkin
S: Viper One-One, Skywatch. Radar contact. Stand by for tasking. | V: Standing by. Looking good, too, if anyone is asking.
S: Good to see you on the scope, Viper. Kettle is on. | V: Then let us be quick. I hate cold tea.
# good_hit
H: Good hit! Good hit!
H: Direct hit! That one is burning!
H: That is a kill! Do it again! I will add a drink!
S: Good effect on target. Very good effect. There is no target.
S: Hit. Gerald nearly fell off the console.
N: Hit! I saw it from the window!
N: Bullseye, Viper! The boat offer still stands!
M: You got one! They are backing up!
J: Good impact. I would clap, but I am holding a rifle.
J: That is a hit. Shift to the next one.
V: That is one less.
V: Return to sender.
V: And that is why you do not park there.
V: I would say sorry, but I aimed.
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
V: One tank, medium rare.
V: Forty tons of confidence. Gone.
V: That warranty just expired.
S: Tank destroyed. I will update the drawing.
J: Tank kill confirmed. It was blocking my view.
# hit_apc
H: Carrier is burning!
S: Good kill. Troop carrier.
J: Carrier destroyed. Nobody got out in time to matter.
V: Carrier is out of the fight.
N: Their taxi just blew up!
H: That was their ride home.
V: Service on that line has been cancelled.
S: Carrier is out. Everybody walks.
# hit_aa
S: Gun is down. Less lead in the air for you.
V: That gun is finished.
J: Anti-air gun destroyed. Breathe easy.
H: You got the gun! We can lift our heads!
S: One gun silent.
V: He started it.
V: That gun had a lot to say. Past tense.
S: Gun is down. Rude to the end.
# hit_tech
H: Gun truck is gone!
V: One truck, off the road.
M: The truck stopped! It stopped!
J: Technical destroyed.
N: That truck will not be back.
S: Light vehicle destroyed.
V: A truck with a gun on it. Now it is neither.
V: That was somebody's farm truck once. Sorry, farm.
S: Truck destroyed. No spare tire for that.
# hit_fuel
S: That was fuel. I can see it on satellite.
H: Whoa! Fuel truck, gone!
N: The fuel is burning! Look at that!
V: That one was full.
J: Fuel truck. My eyes. Warn me next time.
V: Somebody check the price of petrol now.
S: That was fuel, Viper. I could read a book by it.
V: Toasty.
# hit_ammo
S: Secondary explosions! That was ammunition.
H: It is still going off! Keep your heads down!
V: Ammunition truck. Lots of it.
J: Secondaries, secondaries! Everybody down!
N: That is their whole supper, up in smoke.
V: Fireworks. And it is not even my birthday.
S: That was ammunition. Four hundred windows just filed a complaint.
H: Whoa! Do the other one! Is there another one?
# hit_heli
S: Gunship is going down.
V: Splash one gunship.
H: That helicopter is done! Thank you!
M: The helicopter is falling! It is over!
J: Gunship destroyed. Good shot.
V: Too many moving parts. I fixed that.
S: Gunship is going down. Mind your heads, everyone.
# hit_boat
V: Boat is sinking.
S: Gunboat destroyed.
H: One more for the fish!
N: That one is going to the bottom.
V: It is a submarine now.
V: New reef. The fish say thank you.
S: Gunboat destroyed. Anchor, that one you can keep.
# hit_inf
H: Infantry is down. They are breaking!
J: Squad neutralized.
V: Troops are scattered.
S: Good effect on infantry.
M: They are running!
# near_miss
V: Miss. That was a warning. Obviously.
V: I meant to do that. Coming around again.
V: The ground had it coming. Again.
V: Long. Nobody saw that. | S: Everybody saw that.
H: Close, but no. Again, Viper!
S: No effect. The pavement will remember you, though.
S: You missed, Viper. | V: I was being polite.
J: Wide. Correct and go again.
N: You scared them, at least.
V: Somebody moved the planet.
# danger
H: That was close to us, Viper! Way too close!
J: Check your target! Friendlies nearby!
M: That shook the tents! Please, further out!
N: Hey! We are over here! Do not do that again!
S: Viper, watch your drops. Friendlies danger close.
# splash
V: Splash one!
V: Splash one. He should have called in sick.
V: Good chute. He can walk home and think about it.
V: Fox two. Splash! Next customer.
V: Splash bandit. Who is next? Form a line, please.
V: Got him. That one will be in the memoir.
V: He zigged. I had zag covered.
V: And stay down.
S: Good kill, good kill.
S: That is one fighter off the board.
S: Skywatch confirms. I am running out of little stickers.
S: Scope shows one less. Keep going.
S: Nice shot, Viper. I will allow one smug remark. | V: Only one?
S: Kill confirmed. His parachute looks nice. | V: He can keep it.
A: I am hit! I am hit!
B: Fire! Fire in the cockpit!
C: Ejecting! Ejecting!
# last_one
S: One left, Viper.
S: Single bandit remaining. Finish it, and I will put the kettle on.
V: One more. Where are you hiding?
V: Last one. Nobody told him the party is over.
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
V: Flares worked. It went for the shiny thing. I respect that.
S: It took the flares! You are clear.
V: It liked the flares better than me. No taste.
S: Decoyed! Nicely done.
V: Happy new year.
V: Chase that. Good boy.
S: Missile is chasing your flares. You are clean.
# evaded
S: Missile defeated.
V: It could not make the turn. Few can.
V: Went right past me. Did not even say hello.
V: Too slow to turn. Bye.
V: Missed me. Common problem.
V: Did you see that? Please tell me somebody saw that. | S: I saw it. I spilled my tea.
S: Missile overshot! Beautiful turn.
S: It lost you! Keep that energy.
S: You out-turned it, Viper. Physics would like a word.
A: Nobody can turn like that!
S: Overshoot, overshoot! You are clear.
# hurt
V: I am hit, but still flying. Still pretty.
V: Took one. Everything still works. Mostly.
V: Hey! I just had that washed!
V: That is coming out of somebody's deposit.
V: Lights on the panel. Very festive.
V: Ow. That was for the jet. The jet says ow.
S: You are taking hits, Viper. Move!
S: That hit you, Viper. Give yourself some room.
S: Get out of their fire, Viper!
B: That was a hit! Did you see that?
S: Is that smoke yours? | V: I prefer to think of it as ours.
# critical
S: Viper, you are smoking badly. Get clear and let it breathe!
V: She is hurt. I need a few seconds.
S: One more hit and you are done. Break away!
V: Every light I own is on. Backing off.
S: Viper, extend! Let the systems recover!
V: Good news, I found the ejection handle. Bad news, I am looking at it.
# down
S: Viper One-One is down! I repeat, Viper is down!
V: I have lost it! Going down! Somebody save the glasses!
S: Viper, eject! Eject!
S: We lost Viper. All stations, find me that pilot.
V: Not again! Ejecting! Do not start the war without me!
# back
S: You are leaving the area, Viper. Turn back.
S: Viper, the fight is behind you. Come about.
S: Wrong way, Viper. Peace is not that way either. I checked.
S: Viper, where are you going? | V: Scenic route. | S: Turn around, please.
# low
S: Viper, I lost you for a second. How low are you? | V: I can smell somebody's dinner.
S: That is very low, Viper.
V: Down in the weeds. Hello, weeds.
S: Altitude, Viper. You are below the rooftops.
V: Reading street signs from up here. This is a one-way street.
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
V: Was that somebody's laundry?
H: You took my hat, Viper! That was a good hat!
# streak
S: Viper is on a tear!
S: Slow down, Viper. I only have two hands and one pencil.
S: Command wants to know if you are all right. | V: Never better. Why? | S: They are looking at the numbers.
H: Leave some for us, Viper!
A: Who is that pilot?
B: It is only one plane! One!
J: Remind me never to park near you.
V: I am just getting warm.
V: I would like to thank my mechanic, my mother, and gravity.
V: Somebody stop me. No, really, they are trying.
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
V: Dominoes. I love dominoes.
V: Two for one. Three for one. I lost count.
V: I only touched the first one. The rest was teamwork.
# gunrun
V: Guns, guns, guns.
V: In with the cannon. Knock, knock.
V: Special delivery.
V: Rolling in with guns. Excuse me. Pardon me.
V: Nice and low. Guns.
V: This is the loud part.
H: Here comes the gun! Heads down!
J: Cannon run. Keep it steady.
# shot_agm
V: Rifle.
V: Rifle! Knock, knock.
V: Missile away. It cost more than my house.
V: Rifle. Go on, make me proud.
# shot_bomb
V: Bombs away.
V: Pickle, pickle, pickle.
V: Mind your heads.
V: Heavy ones on the way. Sign here, please.
# shot_cbu
V: Cluster away.
V: Canister is off. Party size.
V: A little something for everyone.
V: Cluster released. Get inside, everybody.
# shot_rkt
V: Rockets, rockets!
V: Rippling rockets.
V: Rockets away. All of them. I got excited.
V: Have some rockets. I have plenty.
# shot_far
V: Fox three.
V: Fox three, multiple. One each. Do not fight over them.
V: Fox three. From me, with love.
# shot_hnt
V: Fox two! Turn all you want.
V: Off the rail. It does not let go. Like my landlord.
# shot_lng
V: Fox three! Long shot.
V: Long-range missile away. He has time to write a letter.
# shot_crz
V: Bruiser! It knows the way.
V: Big bird released. Clear the block.
V: That one has its own postcode.
# strike
K: Viper, Dagger. We have two of them from up here. Bombs away.
K: Save some for us, One-One. Dagger is in hot.
K: Dagger on station. Two marks, two bombs.
S: Friendly strike inbound, Viper. They heard you needed a hand.
# spared
V: That one went right through! Still flying. Somehow.
S: Viper, your signal dropped! | V: Not today, Skywatch. I have plans.
V: Lights are out, wings are on. I will take it.
V: I saw my whole life. It needs better food.
V: Still here. Good. I promised somebody I would be.
# area
S: That street is clear, Viper. The rest are further down.
S: Good, that corner is quiet. Next one is on your radar.
V: Nothing left here. Moving on.
V: Five stars for this neighborhood. Quiet. No tanks.
S: One less street to worry about. Keep moving, One-One.
H: Our street is clear! Go help the others!
# lost_men
H: Man down! We have people down here!
J: I lost a squad. Viper, we need help!
M: Our guards are down! There is nobody at the gate!
H: Man down! | V: I see you, Hammer. Nobody touches you while I am up here.
J: We lost people, Viper. | V: I know. I am staying right here with you.
M: We lost a guard. | V: Give me the name later, Mercy. I want to remember it.
# saved_medic
S: All ambulances accounted for.
H: Drivers are fine. Shaken, but fine.
V: Drive safe, all of you. I mean it.
S: Every ambulance is through. | V: Then today was a good day.
# saved_camp
S: The camp is safe.
M: Everyone in the tents is all right.
N: Post is standing. So are we.
J: The people at the ramp are safe.
M: They are all right, Viper. Every one of them. | V: Thank you. I needed to hear that.
V: Is everybody all right down there? Count them twice for me.
# saved_post
J: Control room is untouched. Nearly.
S: The station is still on the grid.
J: All of my people are standing. | V: That is the only score I keep.
# saved_cargo
T: Wheels up! Thank you, Viper!
T: We are up! The kids are waving at you! | V: I see them. I am waving back.
# more_ground
S: More vehicles joining the fight.
S: New group, Viper. Same road.
H: More of them, coming up behind!
J: Fresh ones, rolling in!
N: There is more! There is always more!
M: More trucks! They keep coming!
S: Reinforcements on the road. Keep hitting.
V: More targets. Good.
V: More targets. Good. I was getting lonely.
V: They brought friends. How sweet.
# mixed
S: Fighter overhead! Watch your back!
S: Bandit joining the ground fight, Viper!
S: You have company. One fighter, coming down on you.
S: Air threat, Viper! Look up!
S: Fighter overhead! Somebody up there misses you.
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
?air A: Is that pilot laughing? Why is that pilot laughing?
?air B: They say it wears sunglasses. At night.
?air C: Do not answer on the radio. It only encourages him.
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
?ground D: It is the one with the jokes. Everybody down!
?ground D: Command, he is insulting our parking again!
?ground D: Do not laugh! Who laughed?
# idle
S: Good flying, Viper. Catch your breath. | V: I had some left over.
S: Viper, are you wearing sunglasses at night again? | V: The future is bright, Skywatch. The present is on fire.
S: Seriously, Viper. The glasses. | V: They hide the fear. | S: Do they work? | V: You tell me. You never noticed.
S: One more time. Why the glasses? | V: They came with the jet. The jet came with a warning label. I lost one of them.
S: Somebody painted your call sign on a wall. Spelled it wrong, too. | V: Viber One-One. He sounds relaxing.
S: Gerald says hello, Viper. | V: How is he? | S: He is a plant, Viper. He is thriving.
V: Skywatch, how is Gerald? | S: New leaf this morning. That makes him the only one of us who is growing.
S: What is your real name, Viper? It is not in the file. | V: That is easy. It is... hold on, I have a warning light.
S: So, that name of yours. | V: Right. My mother called me... sorry, you are breaking up. | S: I am really not.
S: Viper, the last ceasefire was eleven minutes long. | V: I know. I slept through it. Best peace of my life.
V: Skywatch, who started this war? | S: They did. | V: What do they say? | S: That we did. | V: Glad that is settled.
S: Thirty-one years of war today, Viper. | V: Did anybody bring a cake? | S: The cake was rationed in year four.
V: What will you do when it is over, Skywatch? | S: Turn the radio off and sit in the quiet. You? | V: Return some sunglasses.
S: The mess hall has meat again, Viper. | V: What kind? | S: They were very careful not to say.
V: Skywatch, put some music on. | S: You are in a combat zone. | V: That is a request, not an excuse.
S: This is Skywatch, still the only station on the air. | V: And still number one.
S: Fuel and weapons look good from here. | V: You can just say I look good from here.
V: Checking gauges. All green. One is off, and I have decided to trust it.
S: Accounting wants to talk to you about the last three jets. | V: Tell them I was shot down. | S: That is what they want to talk about.
S: You have a parking fine, Viper. | V: From the airfield? | S: From the bridge.
V: When this is over, I am sleeping for a week. | S: When this is over, I will hold your calls.
S: Weather holds for another hour. Use it. | V: I will work on my tan.
S: Old Margaret lost another engine cover. | V: Is that bad? | S: She has flown forty-one years on spite. She will manage.
V: Skywatch, do you ever land? | S: Once. I did not care for it.
S: Hammer asked me to add your drinks up. I ran out of page. | V: Put it on the next page. I am thirsty.
?!base S: The whole city is listening to this channel, you know. | V: Hello, city. Tip your radio operator.
?!base V: I can see people on the rooftops down there. | S: Wave, then. | V: I am going five hundred knots. That was the wave.
?!night V: That sun is right in my eyes. | S: You are wearing sunglasses. | V: And imagine how brave I would be without them.
?night V: Lovely night. Bit of a fire hazard.
S: Somebody has to say it. You are good at this. | V: Say it again. Slower. | S: No.
V: Nice view up here. Shame about everything in it.
S: Stand by, Viper. Working on the next one. | V: No rush. They are only shooting at me.
S: You gave your leave days to the ground crew again. | V: They have kids. I have a jet.
S: The mess says you never finish your dinner. | V: There is a dog behind the hangar. He has a big appetite.
S: Somebody left boots outside the medics' tent, Viper. New ones. | V: Strange. It must be the boot fairy. | S: In your handwriting. | V: He has terrible handwriting.
S: Why do you always leave last, Viper? | V: Somebody has to turn the lights off. | S: That is not why. | V: No. It is not.
V: Skywatch, did you sleep? | S: I am fine, Viper. | V: That is not what I asked. I will be quiet for ten minutes. Close your eyes.
V: Skywatch, put me down for the early shift. The new kid needs a morning off. | S: You flew all night. | V: So I am already awake.
S: A little girl sent you a drawing. You have three wings. | V: Then I need another wing. That one goes in the cockpit.
S: Do you ever get used to it, Viper? | V: No. The day I do, take my keys away.
V: Skywatch, that boy who lost his brother last week. Is he eating? | S: He is now. Somebody sat with him all evening. | V: Good. Do not say who.
S: You are nicer than you let on, Viper. | V: Keep that off the open channel.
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
V: Lightning. Nature missed too.
S: Just the weather, Viper. It is not personal.
S: That was thunder, not a gun.
`;
