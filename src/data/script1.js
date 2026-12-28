// The start, the turns and the end of every sortie. One version per line; | is the next speaker. ?word: only while that is true (mission.js true_)
export default `
# hi_bridge
?f16 S: Viper One-One, Skywatch. Radar contact. You are cleared into the box. | V: Skywatch, Viper One-One. One F-16, on station. | S: Hammer Two-Six is stuck at the Strait Bridge with wounded behind them. Go and open that road.
?f18 S: Viper One-One, Skywatch. Radar contact. You are cleared into the box. | V: Skywatch, Viper One-One. One Super Hornet, on station. | S: Hammer Two-Six is stuck at the Strait Bridge with wounded behind them. Go and open that road.
?f35 S: Viper One-One, Skywatch. Radar contact. You are cleared into the box. | V: Skywatch, Viper One-One. One F-35, on station. | S: Hammer Two-Six is stuck at the Strait Bridge with wounded behind them. Go and open that road.
V: Skywatch, Viper One-One, checking in as fragged. | S: Viper, Skywatch. Read you five by five. A convoy of ambulances is waiting at the bridge, and it cannot move. | V: Copy. Let us get them moving.
S: Viper One-One, Skywatch. You are the only fast mover we have tonight. The bridge is yours. | V: Then I had better make it count.
# hi_port
S: Viper One-One, Skywatch. Tonight is about fuel. Every tank in this city drinks from the docks. | V: So we close the bar. | S: That is the idea. Turn east.
S: Viper, Skywatch. Two ships unloaded at the docks before dawn. Fuel and shells, parked close together. | V: Parked close together. I like it already.
V: Skywatch, Viper One-One, inbound to the harbor. | S: Viper, the harbor post is still ours. Call sign Anchor. Do not let them be overrun.
# hi_power
S: Viper One-One, Skywatch. Launchers have moved in around Northgate Power Station. The sky over there is closed. | V: Then I will open it. | S: Find the radar first. Without it, they are blind.
V: Skywatch, Viper One-One. My warning receiver is already talking to me. | S: That is the battery at Northgate. If the station goes, the whole city goes dark. Hospitals too.
S: Viper, Skywatch. We lost two drones over Northgate this morning. Come in fast and do not fly straight. | V: Fast and crooked. Copy.
# hi_stadium
S: Viper One-One, Skywatch. There is a field hospital next to the Harbour Bowl. Two hundred wounded, and the enemy knows it is there. | V: Not while I am up here.
V: Skywatch, Viper One-One, on station. Who am I working with? | S: Call sign Mercy. Doctors, drivers, and a handful of rifles. You are the rest of their army.
S: Viper, Skywatch. Mercy has been asking for you by name. | V: Tell them I am two minutes out. | S: They said you would say that.
# hi_rail
S: Viper One-One, Skywatch. The goods yard is full of ammunition trucks. Somebody parked them nose to tail. | V: Somebody is going to regret that.
V: Skywatch, Viper One-One, checking in. | S: Viper, your target is the Central Goods Yard. One good hit and the whole yard should do the work for you.
S: Viper, Skywatch. Be careful tonight. We have one unknown fighter on the edge of the picture. Only one, and very patient. | V: I will keep an eye out. Yard first.
# hi_airport
S: Viper One-One, Skywatch. One transport is still on the ground at Meridian Airport. Ninety people on board, more on the ramp. | V: And everybody wants to stop it. | S: Everybody but you.
V: Skywatch, Viper One-One, turning for the airport. | S: The airfield is cut off on both sides. Sentry is holding the fence with one tank. | V: One tank and one Viper. Fine.
T: Any aircraft, this is Atlas Nine on the ground at Meridian. We are loading as fast as we can. | V: Atlas, Viper One-One. Take your time. Not too much of it.
# war_new
S: Viper One-One, this one will not end today. You fly until they stop you, or until you stop them. | V: Then let us get started.
S: All stations, Viper One-One is starting a long day. Give this pilot everything you have. | V: Copy that, Skywatch. Keep the coffee warm.
S: Viper, every hour you stay up, they send something worse. | V: Let them.
# war_on
S: Rearmed, refuelled, and straight back out. How are you holding up, Viper? | V: Jet is good. I am good. Next.
S: They are pulling crews from the north to stop you, Viper. | V: That is a compliment.
S: The ground crew says bring it back in one piece this time. | V: No promises.
S: New sector, same pilot. They are getting nervous over there, Viper. | V: They should be.
S: Turnaround was nine minutes. Somebody down there likes you. | V: I will buy the round.
# war_deep
S: Viper, nobody has stayed up this long. Nobody. | V: Then we are writing it down today.
S: They have a price on your tail number now. | V: I hope it is a good one.
S: Every gun they have left is looking for one jet, Viper. | V: Makes it easy. I know where they are looking.
S: I stopped counting your missions, One-One. | V: So did I. Point me at the next one.
# round
S: Intelligence says they brought in better crews. Expect a harder fight, Viper.
S: They have learned from last time, Viper. More guns, and quicker hands. | V: So have I.
V: Skywatch, Viper is rearmed and back for another one. | S: Glad to have you. They have been busy while you were gone.
S: Viper, same city, bad mood. They know your call sign now. | V: Good. Saves time.
# br_1
H: Any station, this is Hammer Two-Six. We are pinned at the bridge! | S: Hammer, Skywatch. Viper One-One is overhead. | H: Viper, armor and a gun on the north side. We are south, green smoke. | V: Visual your smoke. Viper is in hot. | H: Cleared hot! Heads down!
H: Skywatch, Hammer Two-Six! They have the bridge covered and I have ambulances sitting behind me! | V: Hammer, Viper. I see them. Keep those ambulances back. | H: Anything north of the water is hostile. You are cleared hot!
H: Viper, this is Hammer. We are stuck on the south end. Tanks on the far side, and a gun that never shuts up. | V: Say your mark. | H: Green smoke. We are all south of it. | V: Copy. Viper is in.
# br_1c
H: That is the last of them! Hammer is moving. Ambulances, stay on my bumper! | V: Go. I will watch the road.
S: Good effect, Viper. The bridge is quiet. | V: Tell the drivers they are clear to cross.
H: The bridge is open! Viper, my guys are waving at you. | V: Waving back.
# br_2
S: Viper, a column is moving on the main avenue, north of the bridge. They have a launcher with them, and a radar. | H: We hear engines. A lot of engines. | V: Rolling in. Radar first.
H: Viper, Hammer. They want their road back. Armor, straight up the avenue. | S: Confirmed. Launcher and radar with them. | V: Tally the column. Viper is in hot.
S: Second column, Viper, on the avenue. This one brought its own air defence. | V: Copy. I will take that away from them first.
# br_2c
H: The avenue is clear. First ambulance is through! | S: Viper, that is the road open. Well done.
S: Column destroyed. The convoy is through to the hospital. | V: That is the call I wanted to hear.
V: Nothing left moving on the avenue. | H: Except us. Hammer is rolling.
# po_1
N: Viper One-One, this is Anchor, harbor post. Fuel trucks on the pier, and they have seen us! | V: Anchor, Viper. Stay low. I am going to light a fire.
S: Viper, tankers and shells at the docks, right in front of Anchor. | N: If those go up, please make sure we are not standing next to them. | V: No promises about the noise.
N: Anchor to Viper. They are lining up trucks on the quay. One gun, some armor. | V: Tally the trucks. In hot.
# po_1c
N: The quay is on fire from end to end. Beautiful work, Viper. | S: Skywatch sees the smoke from here.
S: First depot is gone. | N: Anchor confirms. We are all still here. Coughing, but here.
V: That depot is finished. | N: My ears are still ringing. Thank you, Viper.
# po_2
S: Viper, gunboats in the strait, running for the bridge. | H: We can see them from the road. They can see us too! | V: Turning west. I have not hunted boats in a while.
H: Boats! Boats on the water, shooting at the bridge! | S: Viper, that is your next target. | V: Tally the wakes. Viper is in.
S: Fast movers on the water, Viper. Three gunboats and probably more behind them. | V: They are fast. I am faster.
# po_2c
H: Last boat is going under. Nice shooting. | V: They picked the wrong river.
S: Strait is clear, Viper. | V: Copy. Tell the harbor they can come out.
V: No more wakes in the strait. | S: Skywatch agrees. The water is ours.
# po_3
S: Back to the docks, Viper. They have set up launchers to cover the last depot. | N: We have two of them right across from us. Please hurry. | V: On my way, Anchor.
N: Viper, Anchor. They brought missiles this time, and everything they have left. | V: Good. Then it all goes at once.
S: This is the last of it, Viper. Two launchers, one radar, and the ammunition they saved for the final push. | V: Copy. Closing the docks for good.
# po_3c
N: It is over. The docks are ours. I do not believe it, but it is over. | V: Believe it, Anchor.
S: All depots destroyed. Their tanks will be dry by morning. | V: Let them push.
# pw_1
J: Viper, this is Sentry, inside the station. Radar and two launchers on the west side. | V: Sentry, Viper. Give me the radar. | J: It is the truck with the big spinning face. | V: Not for long.
S: You are inside their ring, Viper. The radar sees for all of them. | J: Sentry has eyes on it. West of the fence, still turning. | V: In hot on the radar.
J: Sentry to Viper. We cannot leave the control room. If we do, the lights go out. | V: Then stay put. I will deal with the launchers.
# pw_1c
J: All launchers down. The control room still has power. | V: Keep it humming, Sentry.
S: The ring is open. You can fly straight again, Viper. | V: I will think about it.
J: Sky is yours again, Viper. And the coffee machine still works. | V: Then it was worth it.
# pw_2
S: Viper, there is a second battery. They hid it on the avenue, near Hammer. | H: That explains the noise next door. | V: Heading there now.
S: New radar, main avenue. They want to close the sky over the bridge as well. | V: They can want all they like. Turning in.
H: Viper, Hammer. Missile trucks just set up on our street. | V: Bad street to park on.
# pw_2c
H: Second battery is burning. Street is ours. | S: That was their last radar on this side.
S: No more emitters on the avenue. Good work. | V: My receiver has gone quiet. I almost miss it.
# pw_3
J: Sentry here. They have given up on the sky. They are coming for the station itself! | S: Viper, tanks and gunships, straight at Northgate. | V: Sentry, hold the door. I am coming back.
S: Everything they have left is going to the power station. | J: We have one tank and a lot of stairs. | V: And one Viper. Hold on.
J: They are at the fence! All of them! | V: I see them. Heads down, Sentry.
# pw_3c
J: They are running. The station is safe. Look down, Viper, the lights are still on. | V: Best view in the city.
S: Northgate is secure. The city has power, and it has you to thank. | V: Thank the people on the stairs.
# st_1
M: Viper, this is Mercy. Gun trucks on the road, coming straight for the tents! | V: Mercy, Viper. Get everyone down. I am between you and them.
S: Viper, light vehicles, moving fast on the field hospital. | M: We cannot move the wounded in time. | V: You will not have to.
M: Mercy to any aircraft. They do not care about the crosses on our roofs. | V: I do. Viper is in hot.
# st_1c
M: They stopped. They actually stopped. Thank you, Viper. | V: Go back to work, Mercy. I will stay close.
S: The hospital is clear. | M: Surgery never even paused. You should know that. | V: Neither will I.
# st_2
H: Viper, Hammer. I have ambulances on the south avenue and a roadblock in front of me. | V: How many? | H: Too many for me. Just right for you.
S: The convoy is stopped on the south avenue. Armor ahead, gunships on the way. | V: Viper is moving south.
H: We are half a mile from the hospital and we cannot get through. | V: Give me one minute and look again.
# st_2c
H: Roadblock is gone. Wheels are turning! | S: Mercy has beds ready for them.
V: Your road is clear, Hammer. Do not stop for souvenirs. | H: Copy. No souvenirs.
# st_3
M: Viper, they are back, and there are tanks this time. We have nowhere to go. | V: Then nobody goes anywhere. I am on them. | S: Viper, they have a launcher as well. Do not hang around up high.
S: Final push on the hospital, Viper. Everything they have in the west. | M: We are staying with our patients. | V: I know you are. So am I.
# st_3c
M: It is quiet. I had forgotten what quiet sounds like. | V: Get used to it.
S: Attack broken. Mercy reports no losses in the tents. None. | V: Say that again, Skywatch. I like it.
# ra_1
H: Viper, Hammer. We are at the edge of the goods yard. Trucks full of shells, packed like sardines. | V: Get behind something solid. | H: Already there.
S: Goods yard is ahead, Viper. Start with the ammunition trucks and let physics do the rest. | V: Physics is cleared hot.
H: They have not moved a single truck. Nose to tail, like a parade. | V: Then let us give them fireworks.
# ra_1c
H: Holy smoke. I can feel that from here. | S: Half the yard is burning, Viper. Other half next.
V: East side is gone. | H: So are my eyebrows.
# ra_2
S: West side of the yard, Viper. They woke up. Launcher and radar are active. | V: Copy. Late for the party.
H: They are trying to drive the rest of it out of the west gate! | V: Not through me, they are not.
# ra_2c
S: The yard is finished. That was a month of shells. | V: Then the front gets a quiet month.
H: Nothing left but scrap. Viper, you are an expensive guest. | V: Send them the bill.
# ra_3
S: Some of those trucks slipped out before you arrived, Viper. They are on the avenue, close to the ambulances. | H: We see them. They see us too. | V: Then I had better be quick.
H: Viper, Hammer. The ones that ran are running right at us! | V: Hold on. I am coming over the roofs.
# ra_3c
H: That was the last truck. Our ambulances did not even get scratched. | V: Tell them to keep it that way.
S: That is every truck on the list, Viper. | V: Cross them off.
# ai_1
J: Viper, Sentry. Armor at the south fence, moving on the terminal. People are still walking to the plane. | V: They keep walking. I will take the armor.
S: South side of the airfield, Viper. Tanks and a gun. | J: They will be in range of the ramp in a minute. | V: They do not have a minute.
# ai_1c
J: South fence is holding! | T: Atlas Nine. Forty more on board. Keep it up, Viper.
S: South side is quiet for now. | V: Use it well, Atlas.
# ai_2
J: Other side! North fence, and they have a launcher with them! | T: That thing can reach us on take off. | V: Not if it is scrap. Turning north.
S: Viper, north side now. Radar and launcher. If those stay up, Atlas is not going anywhere. | V: Understood. They go first.
# ai_2c
J: North fence is clear. I do not think they expected you twice. | V: Nobody ever does.
S: Launcher is down. Sky is safe for Atlas. | T: Atlas copies. Last bus is loading.
# ai_3
T: Viper, Atlas Nine. Doors are closing. I need one more minute on the ground. | J: They see it too. They are coming from everywhere! | V: You will get your minute.
S: This is it, Viper. Everything they have is going for that plane. | V: Then everything they have goes through me. | T: Atlas is starting engines.
# plane_go
T: Atlas Nine is rolling! | V: Go, go, go! I have your wing.
T: Brakes off. Atlas is rolling. Do not let them near my runway! | V: The runway is yours.
# ai_3c
T: Atlas Nine is airborne. A hundred and twelve on board. They are cheering back there. | V: Safe flight, Atlas.
S: Atlas is away and climbing. You did it, Viper. | J: Best thing I ever saw. Now, can somebody come and get us? | V: Working on it, Sentry.
# win_bridge
S: Viper One-One, Skywatch. Convoy delivered, road open, sky empty. Come home. | V: On my way. Keep the lights on.
H: Viper, Hammer. Every ambulance made it. Drinks are on me until I am very old. | V: I will hold you to that.
# win_port
N: Anchor to Viper. The harbor belongs to us. If you ever need a fishing boat, just ask. | V: I might take you up on that.
S: That was their whole supply, Viper. Return to base, and enjoy the smoke on the way. | V: Viper, heading home.
# win_power
J: Lights on in every window, Viper. Come and look some time. | V: I am looking right now.
S: No radar, no launchers, full power. A perfect night. Come home, Viper.
# win_stadium
M: Viper, from everyone in the tents. We do not even know your name. | V: You know my call sign. That will do.
S: Mercy is safe, Viper. Bring that jet home before something falls off it. | V: Something already did.
# win_rail
S: The yard is gone, and so is their ace. That is a good night by any measure. Come home. | V: Viper is on the way.
V: Skywatch, Viper. Yard destroyed, sky clear. | S: They will be sweeping that up until spring. Well done.
# win_airport
S: Viper One-One, a transport full of people is over the sea because of you. Return to base. | V: Best cargo there is.
T: Viper, Atlas Nine. The kids want to know what kind of plane that was. | V: Tell them it was a loud one.
# win
S: Viper One-One, Skywatch. All tasking complete. Return to base. | V: Copy. Coming home.
# loss_bridge
S: We lost the ambulances, Viper. All of them. Come home. | V: Copy. I should have been faster.
# loss_port
S: Anchor has gone off the air. The docks are lost. Break off, Viper. | V: I heard them. I heard them to the end.
# loss_power
S: Northgate is down. The whole city just went dark. Break off, Viper. | V: Copy. I can see it.
# loss_stadium
S: The hospital is gone, Viper. There is nothing left to protect here. Come home. | V: Say again? No. Do not say it again.
# loss_rail
S: They overran the forward post. The attack is off, Viper. Return to base. | V: Understood. Next time.
# loss_airport
S: Atlas is burning on the runway. Break off, Viper. There is nothing more you can do. | V: They were so close.
# loss
S: Mission failed, Viper. Return to base.
# ace_in
S: Viper, that lone contact is moving. Fast. Straight at you. | W: So you are the one who burns my friends. I am Wraith. Look at me. | V: I see you, Wraith.
W: Viper One-One. I have waited all night for you to be alone. | S: That is Wraith. Eleven kills this month. | V: Then it ends at eleven.
W: You fly well against trucks. Trucks do not turn. | V: Come a little closer and say that. | S: Viper, be careful. Nobody has beaten Wraith yet.
# ace_phase2
W: You touched me. Good. Now I stop playing. | S: Wraith is breaking off. Watch for the turn!
W: First blood is yours. Keep it. You will not get the second. | V: Coming back for more?
S: Hit! Wraith is running. | V: No. Making room. | W: Clever pilot.
# ace_phase3
W: My wing is burning. It has burned before. Again! | V: Stay down, Wraith! | W: Never.
W: Enough! This time only one of us flies home. | S: Last round, Viper. Finish it.
S: Wraith is hurt badly. One more like that! | W: I hear you, Skywatch. Listen closely.
# ace_fan
S: Three missiles, three! Break hard!
W: Three gifts. Catch.
S: It is a fan, Viper! One hard turn beats all of them!
W: Straight at you, Viper. Do not blink.
V: Three smoke trails. Turning hard!
S: Head-on, multiple launch! Break, break!
# ace_talk
W: You are heavy on the left turn. I noticed.
W: I taught half of the pilots you shot down tonight.
W: This is my city from up here. You are only visiting.
W: Is your hand shaking? Mine is not.
W: You look behind you too often. Good. You should.
W: Eleven of you had better jets. They are all in the sea.
V: Come on, Wraith. Show me something new.
W: Closer. Closer. There you are.
S: Do not follow Wraith low, Viper. That is where they all died.
W: I can hear you breathing on the radio.
W: Turn harder. I am right here.
V: For a ghost, you leave a lot of smoke.
# ace_alone
W: Alone at last. No friends, no excuses. | V: Fine by me.
S: Wingmen are down. It is just you and Wraith. | V: That is what we both wanted.
# ace_dead
W: So this is how it feels. Fly well, Viper. | V: You too, Wraith. You too.
S: Wraith is going down! Wraith is going down! | V: That was the best pilot I ever fought.
W: Tell them. Tell them it took you a whole night. | V: I will tell them.
# ace_out
S: Sky is empty, Viper. Truly empty. | V: Then I am coming down off the ceiling.
V: Skywatch, Viper. Wraith is finished. | S: I have been listening. We all have.
# br_3
S: Viper, a second column is coming up the south avenue, with fighters above it. They want that bridge back. | V: They had their turn.
H: Viper, Hammer. Engines behind us, a lot of them! They came around the south side! | V: Copy, Hammer. Viper is turning south. | H: Cleared hot, cleared hot!
# br_3c
H: South side is quiet. The ambulances are rolling. | S: Good work, Viper. That road stays open.
# po_4
S: Viper, some of that fuel got out of the docks. South avenue, moving fast, with fighters on top of it. | V: Viper is turning. It will not get far.
# po_4c
S: Convoy destroyed. Nothing leaves the docks today. | V: Then let us finish the job.
# pw_4
S: Viper, armor is gathering by the stadium, with fighters overhead. The power station is next on their list. | V: Then they never leave the stadium.
# pw_4c
S: That column is broken. Northgate has a few quiet minutes. | V: Quiet is good.
# st_4
S: Viper, a launcher just went up on the avenue. The ambulances cannot move under that. | V: Magnum. Going in.
# st_4c
S: Launcher is down. The ambulances are moving again. | V: Tell them the sky is mine.
# ra_4
S: Viper, they are pulling armor off the south avenue to save the yard. Cut them off. | V: Copy. Viper is in hot.
# ra_4c
S: Nobody is coming to save that yard now. | V: Good. Where is the rest of it?
# ai_4
S: Viper, a column just left the stadium. It reaches the runway in minutes. Stop it on the road. | V: Copy. It stops there.
# ai_4c
S: Column is gone. Atlas Nine is closing the doors. | T: Atlas copies. Please keep that sky clear, Viper.
# rd_out
K: Viper, Dagger is outbound, and they are chasing us! Fighters and gunships! | V: Keep flying, Dagger. I have your back.
S: Viper, everything they have left is going after Dagger. Cover the way out. | V: Nobody touches those helicopters.
# rd_outc
K: Dagger is clear! All five, and everybody on board. | S: Skywatch copies. Beautifully done, Viper.
# both
?tank S: Fighters above and armor below, Viper. Both are yours. | V: I will take them together.
S: Viper, they are coming at you from the air and from the road. | V: Good. Saves me the trip.
S: Bandits high, vehicles low. Weapons free on everything. | V: Copy. Everything.
# bandits
S: Viper, bandits inbound, high and fast. Weapons free. | V: Copy. Turning into them.
S: New contacts, Viper. Fighters, coming for you this time. | V: About time somebody noticed me.
S: Heads up. Fighters climbing out of the north. | V: Tally. Viper is engaged.
S: Bandits, bandits. They are between you and the next target. | V: Not for long.
S: Fighters on the scope, closing at speed. You are cleared to engage. | V: Cleared hot. Fight's on.
# air_clear
S: Picture clear. No hostile aircraft. | V: Good. Back to the ground work.
S: That was the last one. Sky is yours. | V: Copy, clear skies.
V: Splash, last one. | S: Skywatch confirms. Clean scope.
V: No more takers up here. | S: Scope is clean. Nicely flown.
# ground_in
S: Hostile ground forces ahead, Viper. You are cleared hot.
# ground_clear
S: Area is clear. Good work, Viper. | V: Copy. What is next?
V: No more targets here. | S: Agreed. Stand by for the next one.
# hi_raid
S: Viper One-One, Skywatch. We found one of their bases, and today it goes away. Dagger flight is inbound with an assault team. | V: Viper copies. I will keep the sky clean for them.
K: Viper, this is Dagger Lead. Five helicopters, one enemy base, and you. | V: Dagger, Viper One-One. I like those odds.
S: Viper, Skywatch. New target. We have never seen this base before, so keep your eyes open. | V: Then we both get to be surprised.
# hi_nightraid
S: Viper One-One, Skywatch. Night raid. Dagger flight goes in low and dark, and you go first. | V: Viper copies. Lights out.
K: Viper, Dagger Lead. Five helicopters with the lights off. Try not to land on us. | V: I have you, Dagger. Stay low.
S: Viper, Skywatch. They have searchlights on the towers. If one finds you, turn hard and leave the beam. | V: Understood. Nobody look at the light.
# rd_escort
S: Bandits, bandits. Two fighters, heading for Dagger flight. | V: Not today. Viper is engaged.
K: Viper, Dagger. We have fighters coming at us! | V: I see them, Dagger. Keep flying.
# rd_through
K: Dagger here. All five still flying. We hold outside until you open the gate. | V: Copy, Dagger. Give me a minute.
S: Sky is clear. Dagger holds outside the base. Go and knock, Viper. | V: Knocking.
# rd_1
H: Viper, Hammer Two-Six. We are at the front gate and they know it. Take out those guns! | V: Visual the gate. Viper is in hot. | H: Cleared hot!
S: Viper, that is the base. Break the defences first, then Dagger can land. You are cleared hot. | V: Copy. Guns first.
# rd_dark
H: Viper, Hammer Two-Six at the gate. Searchlights on the towers, guns below them! | V: I see the beams. Putting them out. | H: Cleared hot!
S: Viper, take out the guns and the searchlights. Dagger needs the dark. You are cleared hot. | V: Copy. Turning off the lights.
# rd_1c
H: The gate is open! Hammer is moving up! | K: Dagger is going in. Thank you, Viper.
K: Dagger Lead, on final to the gate. | V: Go, Dagger. I am right above you.
# rd_jets
S: Bandits! They scrambled fighters to save the base. | V: Too late for that.
S: Viper, fighters inbound. They want their base back. | V: They can ask me about it.
# rd_column
H: Armor! They are counterattacking right down the main road! | V: Hold there, Hammer. Viper is in. | H: Cleared hot!
S: Viper, a column is coming out of the base, with tanks in front. Stop it at the road. You are cleared hot.
# rd_gunships
S: Gunships over the base, Viper. Get them away from our people. You are cleared hot. | V: On them.
K: Viper, enemy gunships! They are after my helicopters! | V: Not while I am here, Dagger.
# rd_back
H: They are falling back! Good shooting, Viper. | V: Then let us finish this.
S: Counterattack broken. Now for the base itself. | V: Copy. Saved my best for last.
# rd_2
K: Viper, Dagger. The team has marked the command post. Bring it down, and everything around it. | V: Copy. Keep your heads low. | K: Cleared hot!
S: Viper, the base is open. Command post first, then the rest of your marks. You are cleared hot. | V: With pleasure.
# rd_2c
S: Skywatch confirms. There is nothing left down there to call a base. | V: Copy. Dagger, how is your team?
K: All five Daggers up, all aboard. Viper, that was a sight. | V: I had the better seat.
# rd_smoke
H: They are popping smoke! I cannot see a thing up there! | V: I can wait. Locks will take longer.
S: Smoke over the base, Viper. Your seeker will need more time.
# hit_jam
S: Jammer is off the air. Your locks are quick again.
V: Jammer is down. That is much better.
# hit_light
K: One light out. Keep them coming, Viper.
V: Lights out down there.
# hit_hq
H: The command post is gone! I felt that in my boots!
S: Command post destroyed. Nobody left to give orders.
# hit_hangar
V: Hangar is down, and whatever was in it.
S: Good hit on the hangar.
# hit_farm
H: Look at that burn!
S: Fuel tanks are burning. They can see that from the city.
# hit_bunker
S: Bunker is open, Viper. Stay clear of what comes out.
V: That bunker was not empty.
# rd_lit
S: Viper, a searchlight has you! Turn out of it!
V: I am in the light! Breaking off!
K: Viper, they have you lit up! Move!
# win_raid
K: Dagger is on the way home, everybody on board. First round is ours, Viper. | V: I will be there.
S: Viper One-One, Skywatch. One base less. Return home, Viper, and well flown.
# win_nightraid
K: Dagger is home bound, lights still off. You make a very loud escort, Viper. | V: Nobody told me it was a secret.
S: Viper One-One, Skywatch. They will not turn those lights on again. Return home. | V: Viper, heading home.
# boss_in_bomber
S: Viper, radar shows something huge above the city. Six engines. Codename Colossus. | V: That is not a bomber. That is a building with wings.
S: All stations, Colossus is overhead! Viper, take it apart before it empties its bay. | V: One piece at a time.
S: Viper, heavy bomber on your scope, bigger than anything we have on file. Watch the turrets. | V: I see it. Hard not to.
# boss_in_ship
S: Viper, a battleship has entered the bay. Codename Leviathan. Those guns can reach every street we have. | V: Then I will start with the guns.
S: Big ship in the bay, Viper! Launchers, flak, three main turrets. Do not fly straight at it. | V: I was not planning to knock.
S: Leviathan is here. If it stays, the harbor is gone. Viper, sink it. | V: Rolling in.
# boss_half_bomber
S: It is losing height, Viper! Keep cutting! | V: Half of it is already on the ground.
V: Pieces coming off! It is still flying. How is it still flying? | S: Not for long. Stay on it.
# boss_half_ship
S: Leviathan is burning! Half its deck is out of the fight. | V: The other half is still shooting at me.
V: Fires all over the deck. | S: It is starting to lean, Viper. Again!
# boss_core_bomber
S: The bomb bay is open, Viper! Everything it carries is in there! | V: Then that is where I aim.
V: Its belly is glowing. | S: That is the bomb bay. Hit it and get clear!
# boss_core_ship
S: Its armor is open around the funnel. The engine room is right below. Finish it! | V: Last pass.
V: I can see straight into its engine room. | S: Then send something down there, Viper!
# boss_down_bomber
S: Colossus is breaking up! Viper, get out from under it! | V: Clear. Look at that thing fall.
V: It snapped in half! | S: The whole city saw that, Viper. The sky is ours again.
S: Colossus is down. I repeat, Colossus is down! | V: Somebody is going to need a very big broom.
# boss_down_ship
S: Its back is broken! Leviathan is going down! | V: Watching it go. The bay can have it.
V: Two halves, both sinking. | S: Good kill, Viper. The biggest one this war has seen.
S: Leviathan is under the waves. The harbor is cheering, Viper. | V: Tell them to keep their boats out of there for a while.
# boss_in_carrier
S: Viper, that is not a cloud bank. It is one aircraft. Codename Broodwing, and it is full of drones. | V: Then I had better start with the nest.
S: Contact over the city, wider than two bombers! It is letting something go. Drones, Viper, many drones! | V: I see them. Little ones first, then their mother.
S: Broodwing is overhead. Break the launch cells on its back, or the swarm never ends. | V: Going in from above.
# boss_half_carrier
S: Half of its engines are cold, Viper. It is sinking toward the roofs! | V: It still has drones to spare. So do I. Missiles, I mean.
V: Big pieces coming off the wing! | S: We see it from down here. Do not let up!
# boss_core_carrier
S: The hall in its belly is open! It shuts again when the drones are out, so be quick! | V: In when they come out. Got it.
V: There are doors under it, and they are moving. | S: That is the launch hall. Hit it while it is open, Viper!
# boss_down_carrier
S: Broodwing is breaking up, and the drones are falling with it! Get clear, Viper! | V: Clear. It is raining airplanes.
V: No more eggs from that one. | S: The whole sky just went quiet. Fine work, Viper.
# boss_in_crawler
S: Viper, the goods yard is shaking. That is no train. Codename Goliath, a battleship on tracks! | V: Somebody forgot the sea.
S: Its big gun needs time to charge. When the barrel glows, turn away, and watch the shell come! | V: Glow means go. Understood.
S: Goliath is rolling toward the station. Break its tracks and it stays where it is! | V: Then I start at its feet.
# boss_half_crawler
S: It is dragging one side, Viper. Half of its guns are quiet! | V: And the other half are cross with me.
V: Armour plates all over the yard. | S: We can hear them land from here. Keep hitting it!
# boss_core_crawler
S: The lids on its back are open. That is the reactor, Viper, straight down! | V: Lining up from above.
V: Something is glowing behind the tower. | S: That is its heart. Put everything you have in there!
# boss_down_crawler
S: The reactor is running away! Climb, Viper, climb! | V: Climbing! Do not wait for me!
V: Goliath has stopped. For good, I think. | S: The yard will need a very big tow truck. Well done, Viper.
# boss_in_cannon
S: Viper, there is a fort in the bay, and it is pointing at you. Codename Skybreaker! | V: That is not a lighthouse, then.
S: The dome stops everything we have. Three generators feed it. Take them out first! | V: Generators first. Then we talk to the gun.
S: See the red line? That is where Skybreaker aims. When it stops moving, be somewhere else! | V: I like being somewhere else.
# boss_half_cannon
S: Half the fort is burning. Watch the vents, they open after every shot! | V: So I let it shoot at me. Great plan.
V: It fires, it opens up, I go in. | S: That is the rhythm, Viper. Keep to it!
# boss_core_cannon
S: It cannot cool down any more. The breech is open, right behind the barrel! | V: Coming in from the back.
V: The whole tower is glowing. | S: Then it is nearly over. Hit the breech!
# boss_down_cannon
S: The charge has nowhere to go! Get away from that tower! | V: Already leaving!
V: Skybreaker is down. The bay is quiet. | S: Quiet looks good on it. Nice work, Viper.
# hi_coldvault
S: Viper One-One, Skywatch. Welcome to the Karsk Range. There is a depot cut into the mountain up here, and it is wide awake. | V: Then I will put it back to bed. | S: Mind the peaks on the way in.
S: Viper, Skywatch. Every launcher on this front is loaded behind three steel doors in the east of the valley. | V: Doors can stay shut. | S: That is the plan.
V: Skywatch, Viper One-One, entering the valley. Snow on both sides. | S: Copy, Viper. The depot is at the far end. They know you are coming.
# cv_1
H: Viper, Hammer. We are under the viaduct and they have the road covered! | V: Hammer, I see the arches. Stay under them. | H: Not planning to move!
S: Viper, armor on the valley road, just past the railway bridge. | H: They are between us and the depot. | V: Not for long.
# cv_1c
H: Road is open past the bridge! Hammer is rolling. | V: Slowly. That is ice down there.
S: Nothing moving at the viaduct. Good work, Viper.
# cv_2
S: Fighters over the sawmill, Viper, and vehicles between the log piles. | V: Two for one. Going in.
V: I have movement at the sawmill. | S: Confirmed hostile. They have fighters on top of them.
# cv_2c
S: The sawmill is quiet, and so is the sky. | V: Lumber is safe. Next.
V: Sawmill is clear. | S: Copy. Hammer can use that road now.
# cv_3
J: Viper, Sentry. The radar on the shelf sees everything in this valley. | V: Then it is about to see me up close. | J: Mind the cliff behind it!
S: That station on the ridge feeds every launcher here, Viper. | V: Blind it first. Copy.
# cv_3c
J: The radar has stopped turning! | V: Good. I like my valleys private.
S: Their picture is gone, Viper. The depot is on its own.
# cv_4
S: They are pulling out over the frozen lake, with fighters above. | V: Heavy trucks on thin ice. Brave.
V: Skywatch, I have vehicles on the lake. | S: They are trying to run, Viper. Do not let them.
# cv_4c
S: Nothing left on the ice. | V: The fish can have the rest.
V: Lake is clear. | S: Good. Only the depot is left.
# cv_5
H: Hammer is at the gate! Those doors are opening, Viper! | V: Then hit whatever comes out of them. I am right above you.
S: This is the last of it, Viper. Everything they had in the mountain is coming out. | V: Saves me the trouble of going in.
# cv_5c
H: The yard is burning from end to end. Nobody is opening those doors again! | V: Leave a note for the next tenant.
S: The depot is finished, Viper. The whole front will feel that.
# win_coldvault
S: Three doors, one very quiet mountain. Come home, Viper. | V: Climbing out. It is pretty up here, you know.
H: Hammer is making coffee on something that is still burning. Thank you, Viper! | V: Save me a cup.
# loss_coldvault
S: Hammer has pulled back. The depot is still open. Break off, Viper. | V: Copy. I know the way now.
# hi_whiteroad
S: Viper One-One, Skywatch. The village of Velm is cut off. One road in, one road out, and they hold both ends. | V: Then I will start with one of them.
M: Viper, this is Mercy, in Velm. We have the wounded in the church, and the snow is not letting anyone leave. | V: Mercy, Viper. Stay warm. I am on my way.
V: Skywatch, Viper One-One. I can see a church tower. | S: That is Velm. Mercy is in there, with everybody who could not walk.
# wr_1
M: Viper, they are coming across the meadow, straight at the houses! | V: Mercy, get away from the windows. I have them.
S: Vehicles west of Velm, Viper, in the open snow. | M: There are people in every one of these cellars. | V: Nobody reaches the first house.
# wr_1c
M: They have stopped! The children are asking who you are. | V: Tell them I was in the neighborhood.
S: The meadow is clear. Velm is still standing.
# wr_2
S: Fighters over the valley road, Viper, and trucks below them. | V: Busy little road. In hot.
V: Traffic on the valley road, and none of it is ours. | S: Clear all of it, Viper.
# wr_2c
S: West road is open. | V: One end down.
V: Road is clear. | M: We can hear it from here. I mean, we can hear nothing. It is wonderful!
# wr_3
N: Viper, Anchor. We are at the airfield and we are not alone! | V: Anchor, heads down. I am coming along the runway.
S: They are flying supplies into the airfield, Viper. Burn the fuel and the road runs dry. | V: Fuel first. Copy.
# wr_3c
N: The fuel is gone, and so are my eyebrows. | V: They grow back.
S: Nothing lands there tonight. Good work, Viper.
# wr_4
S: Second column, on the ice, heading for Velm the short way. | V: Then I will meet them halfway.
M: Viper, there are lights on the lake! | V: I see them, Mercy. Keep yours off.
# wr_4c
M: The lights are gone. | V: They will not be back.
S: Lake is clear, Viper. One end of that road still belongs to them.
# wr_5
H: Hammer is at the viaduct with the ambulances. We need that road, Viper! | V: Hammer, wait for my call.
S: This is the last block on the road to Velm. They are throwing everything into it. | V: Good. Then there is nothing behind it.
# wr_5c
H: Go, go, go! Ambulances are through! | V: Drive carefully, Hammer.
S: The road to Velm is open from end to end.
# win_whiteroad
M: Everybody is on the road, Viper. Everybody. | V: That is the best thing I have heard all day.
S: The bell in Velm is ringing. Come home, Viper. | V: I hear it. Heading back.
# loss_whiteroad
S: We have lost the people in Velm. Break off, Viper. | V: I was right there. I was right above them.
# hi_thinair
S: Viper One-One, Skywatch. Their eyes in these mountains are on a shelf above the valley. We want them closed. | V: Viper copies. How high? | S: High enough to see you now.
S: Viper, a radar station, an airfield, and not much air. Take them in that order. | V: Keep it simple. I like it.
V: Skywatch, Viper One-One. My warning receiver just lit up. | S: That is the station on the ridge. It has been waiting for you.
# ta_1
S: Launchers at the sawmill, Viper. They cover the way up to the ridge. | H: Hammer can see the smoke trails from here! | V: I will start there.
H: Viper, Hammer. Launchers between the log piles! | V: Tally. Rolling in.
# ta_1c
H: Launchers are down. The sky over the mill is yours. | V: Thank you, Hammer. Going up.
S: That opens the east side, Viper. Next step is higher.
# ta_2
S: Fighters coming down the valley, and guns below on the road. | V: From both sides. They are learning.
V: Bandits over the road. | S: And friends of theirs under it, Viper. Clear both.
# ta_2c
S: Valley is quiet. | V: Then it is time for the ridge.
V: That is all of them. | S: Copy. The station has nobody left to call.
# ta_3
J: Sentry is on the shelf! Domes in front of us, and a very long way down behind us! | V: Do not step back, Sentry.
S: This is the station, Viper. Take the radar truck first. | J: And please aim away from the edge! | V: I always do.
# ta_3c
J: The shelf is ours. What a view! | V: Send me a postcard.
S: Their radar is off the air, Viper. They are flying blind now.
# ta_4
S: They are trying to get helicopters off the airfield. | V: Trying is the right word.
N: Viper, Anchor. Rotors turning at the airfield! | V: I hear you. Not one gets out.
# ta_4c
N: Nothing got away. | V: Nothing was going to.
S: Sky is clear over the field, Viper.
# ta_5
N: Anchor is on the runway! They want it back, Viper! | V: They had their turn.
S: Last push for the airfield, Viper. Hold it, and the mountains are ours. | V: Holding.
# ta_5c
N: The runway is ours! Somebody find me a shovel. | V: Clear me a parking spot.
S: That was the last of them. The field is ours.
# win_thinair
S: No radar, no runway, no more surprises from the mountains. Come home, Viper. | V: Coming down for some thicker air.
J: Sentry to Viper. You can see your trail from up here. All the way home. | V: Then wave.
# loss_thinair
S: The field is lost and they still see everything. Break off, Viper. | V: Copy. I will be back for that ridge.
`;
