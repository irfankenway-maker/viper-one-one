// More ways to open, turn and close every mission (0.34.0). Same events as script1.js and the helicopter scripts.
export default `
# hi_bridge
S: Viper One-One, Skywatch. The bridge is still standing. Hammer is standing on it. | V: Is that wise? | S: Nobody has ever called Hammer wise. Go and help.
S: Viper, Skywatch. Six ambulances, one bridge, and a lot of people who want to stop them. | V: Then I want to stop those people.
# hi_port
S: Viper, Skywatch. The docks are full again. Fuel, shells, boots. | V: What size? | S: Focus on the fuel, Viper.
V: Skywatch, Viper One-One. I can smell the harbor from here. | S: That is diesel, Viper. Soon it will be smoke.
# hi_power
S: Viper One-One, Skywatch. If Northgate goes dark, three hospitals go dark with it. | V: Then we keep it boring in there. | S: Radar first, please.
V: Skywatch, Viper One-One. How many launchers this time? | S: Do you want the number? | V: No. Surprise me.
# hi_stadium
S: Viper One-One, Skywatch. Mercy has moved the operating table under the stands. | V: Does it help? | S: It helps when you are there.
V: Skywatch, Viper One-One. How is Mercy? | S: On hour thirty. Still polite. | V: Then nobody disturbs them today.
# hi_rail
S: Viper, Skywatch. Another train came in last night. Shells, wagon after wagon. | V: Does it have a dining car? | S: Not any more, I expect.
V: Skywatch, Viper One-One, on the way to the yard. | S: They posted extra guards. | V: Good. More people to look surprised.
# hi_airport
S: Viper One-One, Skywatch. Atlas Nine is loading again. School bus out front, whole class. | V: Then nothing lands on that runway but me. | S: Copy that, One-One.
V: Skywatch, Viper One-One. Is Atlas on time? | S: Atlas has never been on time. | V: Then we will get them some.
# br_1
H: Viper, is that you? Tell me it is you! We are on the south side, and they are on every other side! | V: It is me. Keep the smoke going. | H: Cleared hot, Viper! Very hot!
S: Hammer is down to half a crate, Viper. The north side of the bridge is all hostile. | V: Then they get the other half from me.
# br_1c
S: North side is quiet. Hammer is crossing. | H: Slowly! There is a hole in the road! | V: That one was there already.
V: Bridge is clear. | H: I can see that! I can see everything! Moving!
# br_2
H: Something is rattling the windows, Viper. It is coming down the avenue! | S: Armor, and a launcher behind it. | V: I will rattle back.
S: They are sending the next lot down the avenue, Viper. Radar and launcher at the back. | V: Hiding behind the tanks. Clever. Not enough.
# br_2c
H: That is the avenue! I can see the hospital sign from here! | V: Follow the sign, Hammer.
S: Nothing left on the avenue. Four ambulances through, two to go. | V: I will count them with you.
# br_3
S: Movement on the south avenue, Viper. They went all the way around. | V: They really like that bridge. | S: So do we.
# br_3c
S: The south is quiet. Everything they sent around the back is burning. | V: There is no back door.
# po_1
N: Viper, Anchor. Good to see you. They have parked half the war on my pier. | V: Do they have a permit? | N: They do not!
S: First depot is on the east quay, Viper. Anchor is behind the red shed. | V: The red shed stays. Got it.
# po_1c
N: That was the whole pier! I will need a longer rope for the boat. | V: Send me the bill, Anchor.
S: East quay is burning. That is one. | V: I never stop at one.
# po_2
S: Gunboats leaving the harbor, Viper. They have worked out what happens to things that stay. | V: And things that leave.
N: Their boats are out, Viper! They are shooting at anything that floats! | V: Then I will make sure that they do not.
# po_2c
S: No more boats, Viper. The strait is flat. | V: Like a pancake.
N: They are all under! My old boat is now the biggest thing in the harbor! | V: Congratulations, admiral.
# po_3
N: They are back on the west quay, and they have launchers with them. Viper, I am too old for this! | V: You sound very young when you shout. On my way.
S: One depot left, Viper, and everything they have is parked around it. | V: That saves on travel.
# po_3c
S: The harbor is empty, Viper. Of them, I mean. Anchor is still there. | N: Anchor is always still here!
N: I am going to sleep for a month. After I fix the shed. | V: Sleep first, Anchor.
# po_4
S: Some of the fuel is on the move, Viper. Fighters above it. They would like to keep it. | V: They can keep the smoke.
# po_4c
S: That fuel is not going anywhere. Back to the docks, Viper. | V: I left the engine running.
# pw_1
J: Viper, Sentry. Two launchers, one radar, and forty of us in the basement. | V: Any room down there? | J: Not for a jet.
S: The battery sits west of the station, Viper. Radar in the middle. | V: Take out the middle, and the rest falls over.
# pw_1c
S: First battery is finished. The lights did not even blink. | V: I like a steady light.
J: They have gone quiet over there. Dead quiet. | V: Go and put the kettle on, Sentry.
# pw_2
S: Another battery has just woken up, Viper, on the avenue. | V: They should have stayed in bed.
H: Viper, there is a launcher outside my front door! My actual front door! | V: Go out the back, Hammer.
# pw_2c
S: Avenue is clear of launchers. The sky is wide open. | V: I will take the scenic route, then.
H: That one is burning too! My door is fine! | V: I am glad about the door.
# pw_3
S: They want to take Northgate on foot now, Viper. Tanks first, gunships above. | J: We have put the furniture against the gate. | V: Leave the furniture. I am coming.
J: Viper, here they come! And somebody still has to watch the gauges! | V: You watch the gauges. I watch the gate.
# pw_3c
S: They have stopped, Viper. Northgate never missed a second. | V: Neither did Sentry.
J: It is over. We are putting the furniture back. | V: Nice couch, by the way.
# pw_4
S: They are gathering at the stadium, Viper. Next stop is Northgate. | V: This train ends here.
# pw_4c
S: Nothing is coming from the stadium any more. | V: The match has been called off.
# st_1
M: Viper, is that you? They are on the road and they are not slowing down! | V: They will slow down, Mercy. They just do not know it yet.
S: Gun trucks heading for the hospital, Viper. Four hundred meters of road between them. | V: I will need about half of that.
# st_1c
M: The road is quiet. I am going back in to finish. | V: Go. I have the door.
S: No vehicles left near the tents. | V: Let us keep it that way.
# st_2
H: Viper, we have the wounded on board and we are stuck behind their tanks! | V: Tanks do not have right of way. Heads down.
S: Hammer cannot get through on the avenue, Viper. Every minute counts for the people in the back. | V: Then I will not waste one.
# st_2c
H: We are through! We are through! Next stop, Mercy! | V: Drive like you have eggs in the back.
S: The avenue is open. First ambulance is at the door. | V: And the last one? | S: Right behind it.
# st_3
M: They are coming again. I have told everybody to lie on the floor. | V: Good. Stay there with them. This will be over soon.
S: They have saved the worst for last, Viper. Tanks, a launcher, all of it at the hospital. | V: They will not get to see the inside of it.
# st_3c
S: That was all of them. Nobody in the tents was hurt. | V: Nobody? | S: Nobody, Viper.
M: Somebody here is crying. It is the good kind. It might be me. | V: Take a minute, Mercy. I am up here.
# st_4
S: Launcher in the avenue, Viper. It has the ambulance road in range. | V: Not for long.
# st_4c
S: The launcher is out. Ambulances are moving again. | V: All of them? | S: All of them.
# ra_1
H: Viper, we are outside the yard. I have never seen so many shells in one place. | V: How far back can you go? | H: We are already leaving!
S: Ammunition on the east side, Viper. They have not even put a sheet over it. | V: Then it is a gift. With no wrapping.
# ra_1c
S: The east side is gone. The windows in the canteen here just moved. | V: You are forty miles away. | S: Yes.
H: My ears! What? What did you say? | V: I said, good morning, Hammer.
# ra_2
S: Launchers and a radar on the west side, Viper. That is where they keep the good stuff. | V: I only take the good stuff.
H: West gate is opening! They are driving out with everything they can carry! | V: Close your eyes, Hammer.
# ra_2c
H: That was the west side! It was a lovely big yard! | V: It is a lovely big hole now.
S: West side is finished, Viper. Some of the rails are pointing up. | V: The next train goes to the moon.
# ra_3
S: Four trucks got out, Viper. They are in the avenue, and so is Hammer. | V: That is the wrong street to pick.
H: We have found your missing trucks, Viper! They are shooting at us! | V: Do not let them out of your sight. I am right there.
# ra_3c
S: No trucks left, Viper. Not one shell made it to the front. | V: That will be a quiet week for somebody.
H: Last one is burning. Can we go home now? | V: After you, Hammer.
# ra_4
S: Tanks turning toward the yard, Viper. They want to save what is left. | V: There is nothing left. I will tell them.
# ra_4c
S: Those tanks will not get there. | V: They were too late anyway.
# ai_1
J: Viper, tanks at the south fence. There is a school class walking out to the plane right now! | V: Tell them to keep holding hands. I have the tanks.
S: They have come in from the south, Viper. The fence will not stop them. | V: No. That is my job.
# ai_1c
T: Atlas here. The class is on board. They want to know if you do birthdays. | V: Whose birthday is it? | T: Everybody has put their hand up.
S: Nothing left at the south fence. | V: Keep loading, Atlas.
# ai_2
S: Launcher on the north side, Viper. It is pointing straight down the runway. | V: Then nobody rolls until I say so.
J: North side now! They have brought missiles! They want that plane! | V: They can want.
# ai_2c
S: The north side is clear. Atlas, you can breathe. | T: Atlas has been holding it since breakfast.
J: Launcher is burning, right by the sign that says no smoking. | V: They never read the sign.
# ai_3
S: They are coming from three sides, Viper. Atlas needs one more minute. | V: I can make a minute. | T: Please make it a long one!
T: Engines are turning, Viper. Please do not let anything onto that runway! | V: The runway is yours, Atlas. All two miles of it.
# ai_3c
T: Atlas is in the air! There is a boy up here with a teddy bear waving at you! | V: I am waving back. Tell him the bear flies well.
S: Ninety-four people, Viper. All climbing. | V: That is the only number I want to hear today.
# ai_4
S: Tanks on the stadium road, Viper, heading for the runway. | V: The runway is taken.
# ai_4c
S: The road is blocked with what is left of them. | V: They were not on the passenger list.
# hi_raid
S: Viper One-One, Skywatch. A new base, a new map, and I drew the map myself. | V: What is the wavy line? | S: That is my coffee. Good luck, Viper.
K: Viper, Dagger Lead. The coffee was bad, and the plan is worse. Shall we? | V: After me, Dagger.
# hi_nightraid
S: Viper One-One, Skywatch. No moon, no lamps, no talking. | V: You know I cannot do the last one.
K: Viper, Dagger. We are the five things you cannot see. | V: I will take your word for it.
# rd_1
S: The guns around the base first, Viper. Dagger will not come in while they are talking. You are cleared hot. | V: Then I will end the conversation.
H: We are lying in front of their gate, Viper! They have noticed! | V: So have I. In hot. | H: Cleared hot! Hurry!
# rd_dark
S: Find the towers with the lights, Viper. Guns are right below them. You are cleared hot. | V: They are pointing at themselves. Very helpful.
# rd_1c
K: We see a hole in their fence, Viper. Is that yours? | V: Go through it before they ask for it back.
S: The defences are open. Dagger is going in. | V: Down they go. I am staying close.
# rd_column
S: They are throwing everything out of the main gate, Viper. Stop it before it reaches Hammer. You are cleared hot. | V: I will meet them at the door.
H: Tanks! From the base! I thought we were the ones attacking! | V: You are, Hammer. Give me a minute. | H: Cleared hot!
# rd_gunships
S: Two sorts of helicopters over that base, Viper. Only shoot at one of them. You are cleared hot. | V: The ugly ones. Copy.
# rd_back
K: Dagger is all right, Viper. They have run out of ideas. | V: Then it is our turn.
# rd_2
S: The way in is open. Take the base apart, Viper. You are cleared hot. | V: Any particular order? | S: Alphabetical, if you can.
K: We are inside and we are marking everything that looks expensive. | V: You are my favorite people, Dagger. | K: Cleared hot!
# rd_2c
S: I am taking that base off the map, Viper. | V: Use the eraser. It is your drawing.
K: Everybody out, everybody up. That place is finished. | V: Close the door behind you, Dagger.
# rd_escort
S: Two bandits, Viper, and they have seen Dagger. | V: They have not seen me.
# rd_through
S: Dagger is safe outside the wire. Your turn, Viper. | V: I was hoping you would say that.
# rd_jets
S: Fighters off the ground, Viper. They woke up. | V: I am sorry, was I loud?
# rd_smoke
S: Smoke all over the base. Your missiles will take a little longer to see. | V: That is fine. I have brought some that do not care.
# rd_out
S: Dagger is on the way out, Viper, and half their air force is on the way after them. | V: Then I am on the way in between.
# rd_outc
S: Dagger is over the line. Five out of five, Viper. | V: That is a very good number.
# hi_cinder
S: Viper One-One, Skywatch. Five black jets passed our last radar. They did not even try to hide. | V: How rude. How stylish.
S: Viper, there is talk on their channel about five ships and one name. | V: Let me guess. Mine. | S: They spelled it right, Viper. That worries me.
# hi_coldvault
V: Skywatch, Viper One-One, over the snow. Who builds a depot inside a mountain? | S: Somebody who had met you.
S: Minus fourteen in that valley, Viper. The launchers have blankets on. | V: Then I will warm them up.
# cv_1
S: The viaduct first, Viper. Trains used to run there. Now it is tanks. | V: Delays are expected.
?hammer H: They are shooting at us through the arches! It is like being in a very cold shooting gallery! | V: Hold on, Hammer. I am behind them.
# cv_1c
S: That is the bridge open. Hammer is moving up the valley. | V: Tell them to wear two pairs of socks.
# cv_2
S: The sawmill, Viper. Tanks between the logs, fighters above the chimney. | V: I will try not to make splinters.
# cv_2c
S: Sawmill is clear. It even still has a roof. | V: I am getting good at this.
# cv_3
S: Radar on the ridge. It has been watching you since you came in. | V: I hope I gave it something to write about.
# cv_3c
V: Radar is down. | S: And the whole valley has gone blind. Nicely done.
# cv_4
S: They are crossing the frozen lake, Viper. All of them, at once. | V: Has nobody over there ever been a child?
# cv_4c
S: The lake is empty. The ice held, by the way. | V: I am impressed with the ice.
# cv_5
S: All three doors are opening, Viper. Whatever comes out is the last of it. | V: I will wait outside. Politely.
# cv_5c
S: Doors open, lights out. That mountain is finished. | V: It was a perfectly nice mountain before.
# hi_whiteroad
S: Viper One-One, Skywatch. Velm has been cut off for nine days. They are burning the school desks to stay warm. | V: Then today it ends.
V: Skywatch, Viper One-One. That is a very small road. | S: It is the only one they have, Viper.
# wr_1
S: They are coming over the meadow, Viper. There is nothing between them and Velm but snow. | V: And me.
# wr_1c
V: Meadow is clear. | S: Mercy says somebody in the church has started to sing.
# wr_2
S: Trucks on the west road, Viper, and fighters to keep them company. | V: Then I will not be lonely either.
# wr_2c
S: The west road is ours. That is half of the way out. | V: I like that half.
# wr_3
S: Their fuel is at the airfield, Viper. Everything on that road drinks from there. | V: Last orders, then.
# wr_3c
V: Airfield is burning. | S: Then their engines are getting cold. Good.
# wr_4
S: They are trying the ice, Viper. Straight across, straight at Velm. | V: It is a shortcut to the bottom.
# wr_4c
V: Nothing left on the ice. | S: Copy. One roadblock left, and then they can go home.
# wr_5
S: The last block, Viper. Behind it there are forty ambulances with their engines running. | V: Tell them to put it in gear.
# wr_5c
S: The road is open. First ambulance is through. Second. Third. | V: Do not stop counting, Skywatch.
# hi_thinair
S: Viper One-One, Skywatch. That radar has seen every flight we made this month. | V: Then it knows what is coming.
V: Skywatch, Viper One-One. The air is thin up here. | S: So are your excuses. Radar station, Viper.
# ta_1
S: Launchers in the sawmill yard, Viper. They cover the only way up. | V: Then I will ask them to move.
# ta_1c
V: The mill is quiet. | S: The way up is open. Mind the wind on the ridge.
# ta_2
S: Trucks on the valley road and fighters coming over the pass. | V: Busy, for the middle of nowhere.
# ta_2c
S: Road and sky are clear. Only goats left, Viper. | V: I have nothing against goats.
# ta_3
S: Here it is, Viper. Two domes, one radar, and a very big drop. | V: I will try not to push anything over the edge. Much.
# ta_3c
S: The station is blind, and so is everybody it was talking to. | V: Good night, station.
# ta_4
S: Helicopters on the airfield, Viper, blades already turning. | V: They have not got clearance.
# ta_4c
V: Nobody left the airfield. | S: Then the field is next.
# ta_5
S: Everything they have left wants that runway back. | V: It is a popular runway.
# ta_5c
S: The airfield is quiet. You can come down from the clouds, Viper. | V: Do I have to?
# hi_lowtide
S: Viper One-One, Skywatch. The Maravei Islands. People used to pay to come here. | V: I came for free, and somebody is shooting at me. | S: That is in the small print.
V: Skywatch, Viper One-One. The water down there is ridiculous. | S: Eyes on the boats, Viper.
# lt_1
S: Boats in the Narrows, Viper. They are fast, and they are heading for our people on the beach. | V: No boats on the beach. It says so on the sign.
# lt_1c
S: The Narrows are quiet. The beach has not even noticed. | V: That is how I like it.
# lt_2
S: Hammer is stuck at the river, Viper. One bridge, and they are sitting on it. | V: I will ask them to stand up.
# lt_2c
V: Crossing is clear. | S: Hammer is on the bridge. It is making noises. | V: Hammer, or the bridge?
# lt_3
S: Trucks heading for Ambara, Viper. The whole village is on stilts. There is nowhere to hide. | V: Then I will not let it get that far.
# lt_3c
S: Ambara is still standing. On stilts, but standing. | V: Good. Tell them the fish smelled wonderful.
# lt_4
S: They are filling barrels on Kiri, Viper. | V: I will help them empty some.
# lt_4c
S: Kiri has no fuel left, and neither do their boats. | V: Then they will have to row.
# lt_5
S: Port Selu, Viper. Every boat is trying to leave at the same time. | V: Like the end of every holiday.
# lt_5c
S: The harbour is ours. Nothing is moving but the water. | V: It is a very good harbour.
# hi_redearth
S: Viper One-One, Skywatch. Three months ago I could not have found that strip on a map. | V: And in three months? | S: I would like to not find it again.
V: Skywatch, Viper One-One. Green, green, green, red. I have it. | S: That is Korua, Viper. Start with the outer islands.
# re_1
S: Hammer is in the plantation on Tuamo, Viper, with tanks on the other side of the trees. | V: Tell them to pick a thick tree.
# re_1c
V: Tuamo is clear. | S: Copy. Hammer says the coconuts are more dangerous.
# re_2
S: They are holding the landing beach, Viper, and there are fighters above it. | V: Somebody always puts their towel down first.
# re_2c
S: Our boats are on the beach. Nobody got their hair wet. | V: Good service, Skywatch.
# re_3
S: Mercy's boat is at Ambara, Viper. They have painted it white so that everybody can see what it is. | V: I see it. Nobody gets near it.
# re_3c
V: Ambara is quiet. | S: Mercy has gone back to work. They hardly looked up.
# re_4
S: Korua is awake, Viper. They are trying to get their helicopters out. | V: They should have booked earlier.
# re_4c
S: Nothing got off that strip. | V: It is a very short flight list.
# re_5
S: The strip itself, Viper. Everything on it is hostile, and all of it is red with dust. | V: Red on red. I will manage.
# re_5c
V: Korua is finished. | S: The forest can have it back now.
# hi_cloudline
S: Viper One-One, Skywatch. Ondar Station can see a rowing boat from two hundred miles. | V: Can it see me? | S: It is trying very hard to look away.
V: Skywatch, Viper One-One. There is a mountain with a hat on. | S: That is a cloud, Viper. The station is above it.
# cl_1
S: Kiri first, Viper. The launchers there guard the back of the mountain. | V: I like to come in the back.
# cl_1c
V: Kiri is quiet. | S: That is one side of the mountain without teeth.
# cl_2
S: More of them on the landing beach, with fighters above. | V: That beach has seen better summers.
# cl_2c
S: Sand, sea, and nobody shooting. | V: Take a picture, Skywatch. Oh. No windows.
# cl_3
S: Armor on the far bank of the Selu, Viper. Hammer needs that road to get up the mountain. | V: Then they will have to clear off it.
# cl_3c
V: The bank is clear. | S: Hammer is on the mountain road. They want to know how many bends there are. | V: All of them.
# cl_4
S: They are loading the station's crew onto helicopters at Korua. With their code books. | V: Books are heavy. I will catch them.
# cl_4c
S: The code books are still here, Viper. A bit singed. | V: I like mine well read.
# cl_5
S: The station, Viper. The last thing on this mountain that is still awake. | V: Time for bed.
# cl_5c
S: Their screens are dark. The fleet just blew every horn it has. | V: I can hear it from up here.
# hi_furrow
V: Skywatch, Viper One-One. It smells of hay up here. | S: Enjoy it, Viper. In a minute it will smell of tanks.
S: Viper, Corrow Vale. My uncle had a farm there. | V: Which one? | S: The one with the tank on it. | V: Not for long, it is not.
# lf_1
S: They are pushing up the west swell, Viper. Hammer is at the top with nowhere to go. | V: Then nobody comes up.
# lf_1c
V: The slope is clear. | S: And Hammer is still on top of it.
# lf_2
S: Their fuel is parked beside the silos, Viper. | V: Next to all that dry grain? Who does that?
# lf_2c
S: The fuel is gone and the silos are still full. | V: Somebody will have bread this winter, then.
# lf_3
S: Tanks on the Hesk road, Viper. Mercy is in the school. | V: Then school is protected today.
# lf_3c
V: Hesk is clear. | S: Mercy says the blackboard says thank you.
# lf_4
S: They are at the mill bridge, Viper. It is the only one that will hold a tank. | V: It will not have to.
# lf_4c
V: Nothing on the bridge but ducks. | S: Leave the ducks, Viper. On to the vale.
# lf_5
S: One line of tanks between Hammer and the whole valley. | V: I have always been good at lines.
# lf_5c
V: They are turning around. All of them. | S: Let them go, Viper. Hammer is across.
# hi_ninemile
V: Skywatch, Viper One-One. That is the longest queue I have ever seen. | S: They are all waiting for you, Viper.
S: Viper, Skywatch. Two hundred vehicles, one motorway, no exits. | V: I used to have dreams like this.
# nm_1
S: The first of them are at the overpass, Viper. Anchor has four people and a tractor. | V: Then they are nearly even.
# nm_1c
V: That is the front of the queue. | S: And the back has not noticed yet.
# nm_2
S: Some of them have left the motorway at Ostley. | V: There is always somebody who thinks they know a short cut.
# nm_2c
S: No more traffic in Ostley. An old man came out and swept the road. | V: He missed a bit.
# nm_3
S: They are driving into the river, Viper. On purpose. | V: They must really want to be late.
# nm_3c
V: Nobody got across. | S: Sentry is pulling a few of them out of the water. | V: Good. That is the right thing to do.
# nm_4
S: Tanks coming off a train at Dornby, Viper. | V: I hope they have kept their tickets.
# nm_4c
S: Dornby is quiet. The station clock is still going. | V: At least something was on time.
# nm_5
S: The main column, Viper. Four lanes wide. | V: I will need a bigger windscreen wiper.
# nm_5c
S: The road is shut. The battle has started without them. | V: Then ours have a chance.
# hi_groundmist
V: Skywatch, Viper One-One. I can see the tops of trees and not much else. | S: They cannot see much either. Use your ears.
S: Viper, somebody down there has been whispering on the radio all night. | V: What do they say? | S: That they are cold. And where the launchers are.
# gm_1
S: Three launchers, somewhere in the mist by Dornby. | V: Somewhere is a big place. I will be quick.
# gm_1c
V: Dornby is done. | S: And nobody woke up in the village. Nearly nobody.
# gm_2
S: They are wading across the ford, Viper. Trucks behind them, no lamps. | V: Then I will bring my own light.
# gm_2c
S: Nothing in the river now but water. | V: Cold water. I feel for them, Skywatch.
# gm_3
S: Mercy's lamps are off, but their engines gave them away. | V: Then I am going to be louder than they are.
# gm_3c
V: Ostley is clear. How are they? | S: Shaking. Working. Both at the same time.
# gm_4
S: One radar at the silos. It has been on for four seconds in total. | V: That is three too many.
# gm_4c
S: The silos are dark. For real this time. | V: Good. I was beginning to feel watched.
# gm_5
S: The last of them are on the west swell, right below Hammer. | V: Tell Hammer to lie flat.
# gm_5c
V: That is all of them. | S: Look east, Viper. There is a bit of pink. | V: I see it.
# hi_floodgate
S: Viper One-One, Skywatch. Behind that wall there is a lake. Below it there are eleven towns. | V: Then the wall stays shut.
V: Skywatch, Viper One-One. That is a very big wall. | S: Do not lean on it, Viper.
# fg_1
S: Hammer is stuck on the rim highway, Viper. Tanks in both lanes. | V: Somebody should paint a third lane.
# fg_1c
V: The highway is open. | S: Hammer is moving. They are singing about it.
# fg_2
S: They are in the main street of Merrow, Viper. People are hiding under the piers. | V: Then I will keep it away from the water.
# fg_2c
V: Merrow is quiet. | S: They are coming out from under the piers. All of them, Viper.
# fg_3
S: Column in the canyon, Viper. They think the walls will protect them. | V: Walls work both ways.
# fg_3c
S: The canyon road is clear. There is paint on the rock, Viper. | V: That was there before me.
# fg_4
S: Gunships coming down the river, low, between the walls. | V: I know that road. I just came that way.
# fg_4c
V: The river is clear. | S: So is the way to the dam. Be careful with it.
# fg_5
S: They are at the foot of the dam, and somebody has a hand on the controls. | V: I will ask them to take it off.
# fg_5c
S: The gates are locked, and Hammer has the key. | V: Hammer has lost every key they ever had. Give it to somebody else.
# hi_copperking
V: Skywatch, Viper One-One. That is not a hole, that is a country. | S: It is a copper mine, Viper. And it is theirs, for now.
S: Viper, everything they shoot at us starts at the bottom of that pit. | V: Then let us go and complain to the manager.
# ck_1
S: They are flying copper out of Redshelf, Viper. | V: Heavy stuff. They will not go high.
# ck_1c
S: Nothing gets out of Redshelf by air. | V: Now let us talk about the ground.
# ck_2
S: Fuel and shells at the end of the runway. Anchor is in the long grass beside it. | V: Tell Anchor that the grass is about to get shorter.
# ck_2c
V: The strip is burning. | S: Anchor is out of the grass, and in a very good mood.
# ck_3
S: Tanks in the canyon, Viper. Hammer is at the bend, up to the knees in the river. | V: Then I will dry the place out.
# ck_3c
V: The bend is quiet. | S: Hammer has lost a boot. That is the whole damage report.
# ck_4
S: The last convoy is on the rim highway. That is a week of copper. | V: Heavy, slow, and on top of a cliff. I am spoiled.
# ck_4c
S: No convoy left. There is copper all over the road. | V: Somebody is going to have a very shiny bicycle.
# ck_5
S: The mine itself, Viper. Guns on every level. | V: I will start at the top and work down.
# ck_5c
V: The mine is quiet. | S: Copy. Somebody has already switched the big shovel off.
# hi_redwall
V: Skywatch, Viper One-One. Red walls left, red walls right. | S: And launchers on top of both. Stay in the middle, Viper.
S: Viper, eleven pilots went over that rim last week. Four came back. | V: Then I will go under it.
# rw_1
S: They have put two launchers right by the river. | V: They have found my hiding place.
# rw_1c
V: The river is mine again. | S: Then use it. Next ones are up on the rim.
# rw_2
S: Guns on the highway and fighters above, Viper. You will have to come up for this one. | V: Hello, sunshine.
# rw_2c
S: The south rim is quiet. Back down with you. | V: I had just got used to the view.
# rw_3
S: Launchers in the mine, Viper. One is behind the crusher. | V: It is hiding behind the loudest thing in the valley. I respect that.
# rw_3c
V: The mine is clear. | S: Then there is only one side left that can see you.
# rw_4
S: A radar crew is leaving Redshelf by helicopter, Viper. | V: They forgot to take a radar.
# rw_4c
S: Nobody left Redshelf. The last radar is alone up there. | V: I will go and keep it company.
# rw_5
S: Signal Mesa, Viper. The last eye on this canyon. | V: I will be brief.
# rw_5c
V: Radar is down. | S: And eleven pilots have just put a drink aside for you.
# hi_lioncity
V: Skywatch, Viper One-One, over Singapore. It is even prettier than the postcard. | S: Then let us keep it that way. Boats in the strait, trucks on the shore.
S: Viper, they have landed at the gardens. | V: On the flowers? | S: Next to the flowers. | V: That was close.
# mb_1
S: Trucks and guns on the shore at Marina South, Viper. | V: They picked the most expensive parking in the city.
# mb_1c
S: The shore is clear. The gardens did not lose a leaf. | V: Good. I would never have heard the end of it.
# mb_2
S: Gunboats east of the bay, Viper. They have the big wheel in range. | V: Nobody touches the wheel.
# mb_2c
V: The boats are down. | S: Copy. The wheel is still turning.
# mb_3
S: They are on the port road, Viper, and Mercy is between the containers. | V: I am right above the cranes.
# mb_3c
V: The port road is clear. Are you all right, Mercy? | M: We are, Viper. All of us.
# mb_4
S: Fuel on Brani, fighters over Sentosa. | V: And everybody down there in swimming trunks.
# mb_4c
V: Brani is done. | S: Good. Now back to the bay, quickly.
# mb_5
S: They are putting everything into one last push for the bay. | V: And I am putting everything into stopping it. That is me. I am everything.
# mb_5c
V: Is that all of them? | S: All of them, Viper. Somebody is clapping on every balcony.
# hi_eastgate
V: Skywatch, Viper One-One, heading for Changi. | S: Do not fly through the waterfall, Viper. | V: There is a waterfall? | S: Indoors. Please.
S: Viper, they have come up the East Coast. They want those runways. | V: They will have to queue like everybody else.
# ec_1
S: Boats and trucks at East Coast Park, Viper. | V: Somebody was having a barbecue there. I can smell it.
# ec_1c
V: The park is clear. | S: And the barbecue? | V: Well done.
# ec_2
S: More of them, further along the coast, fighters on top. | V: It is a long beach. I have time.
# ec_2c
V: That was the coast. | S: Copy. Next stop is the airport.
# ec_3
S: Launchers short of the runway, Viper. Nobody can land while they are there. | V: Then nobody has to wait long.
# ec_3c
S: The launchers are gone. The first flight is already asking for a slot. | V: Tell them ten minutes.
# ec_4
S: Gunships over the terminals, Viper. | V: That is a no-fly zone. For them.
# ec_4c
V: The sky over the airport is clear. | S: Then let us do the runway.
# ec_5
S: Tanks on the runway, Viper. | V: Those are not on the departures board.
# ec_5c
S: The runway is free. Somebody at the tower just cried a little. | V: Tell the tower that I did too.
# hi_nightshift
V: Skywatch, Viper One-One. It looks like a city made of pipes. | S: Every one of those pipes is full, Viper. Aim carefully.
S: Viper, the night shift on Jurong Island is still at work. They refused to leave. | V: Then we work the same shift.
# ns_1
S: They have rolled launchers in between the tanks. They think you will not dare. | V: I dare. I just do it neatly.
# ns_1c
S: The launchers are out, and not one pipe is leaking. | V: Neatly, I said.
# ns_2
S: Boats in the dark, Viper, south of the island. | V: I can see their wakes. Very pretty. Very silly.
# ns_2c
V: The boats are gone. | S: Copy. Now to the far west.
# ns_3
S: They have reached Tuas, Viper. That is the end of the road. | V: For them, yes.
# ns_3c
S: Tuas is quiet again. The cranes have started moving. | V: Night shift. I love these people.
# ns_4
S: Something is moving on the east side. Fighters above it. | V: Leave a light on for me.
# ns_4c
V: East side is clear. | S: One more, and then we can all have breakfast.
# ns_5
S: The last of them are going for the plants, Viper. | V: Not on my shift.
# ns_5c
S: Quiet on the whole island. The night shift says good morning. | V: Good morning, night shift.
# hi_refinery
V: Skywatch, Viper One-One, over the basin. One flame, a lot of sand, and a great many tanks. | S: Remove the last one, please.
S: Viper, the crew at Hadar has not left the control house for six days. | V: Is somebody bringing them food? | S: You are bringing them quiet.
# hi_highway
V: Skywatch, Viper One-One. I can see a road and nothing else. | S: Follow it, Viper. The nothing ends soon.
S: Viper, that column has bread, boots and shells for a whole army. | V: They can leave the bread.
# hi_airstrip
V: Skywatch, Viper One-One. I see an airstrip, and it sees me. | S: That is the radar, Viper. Break that first.
S: Viper, Karan is short of everything except launchers. | V: They could start by giving me fewer of those.
# hi_apache
V: Skywatch, Viper One-One. I am so low that I can read the signs. | S: What do they say? | V: Turn around. | S: Do not. Hammer is at the ford.
S: Viper One-One, Skywatch. Hammer has been asking for you every ten minutes. | V: What did you tell them? | S: Nine minutes ago I said soon.
# hx_1
H: Viper! We are at the outpost! It used to have walls! | V: I see you, Hammer. Stay behind the smoke. | H: There is a lot in front of the smoke!
# hx_1c
H: They have stopped! I can hear birds! | V: Load the wounded, Hammer. Quickly. | S: The way out is west, Viper, and they know it too.
# hx_2
S: They have put a cork in the river bend, Viper. Tanks and guns. | V: I will bring the corkscrew. | H: We are right behind you, Viper!
# hx_2c
H: We are through the bend! | S: Viper, something heavy just took off behind the ridge. | V: It never rains, Skywatch. It only pours.
# hx_3
Q: I have waited all day for a real pilot. | V: Has one turned up? | S: That is Kodiak, Viper. Rockets, guns and seekers. Do not stand still.
# hx_3c
S: Kodiak is going down! | V: Hammer, that is your road. | H: We are on it, Viper! All of us!
# hi_h_sabil
S: Viper, the market in Sabil opens at eight. It has not opened for a week. | V: What do they sell? | S: Melons. | V: Then this is serious.
V: Skywatch, Viper One-One. Lots of houses, very few friends. | S: Hammer is one of them, Viper. Third street from the tower.
# hs_1
H: Viper! They are upstairs, we are downstairs, and nobody is leaving! | V: I will take the roof off the conversation.
# hs_1c
H: No more shooting on this street! | S: Six wounded at the market, Viper. They need to go now. | V: Tell them that their taxi is here.
# hs_2
S: The wounded are at the green smoke. One of them is a baker, and he will not stop talking. | V: I like him already. Going down.
# hs_2c
S: All six are at the aid station. The baker is telling everybody how to run it. | V: Good. That means he will live.
# hs_3
H: This is the last street, Viper! They have parked a tank in it! | V: I will give it a ticket.
# hs_3c
H: The street is open! Sabil is behind us! | V: Did you say goodbye? | H: Very loudly!
# hi_h_city
V: Skywatch, Viper One-One. These streets are exactly one helicopter wide. | S: Then do not turn around, Viper.
S: Viper, the Old Quarter. Hammer has twelve streets to go. | V: How many have they done? | S: They are standing in the first one.
# hc_1
H: They are behind the shutters, Viper! All of the shutters! | V: Green ones or blue ones? | H: Viper!
# hc_1c
H: We have the street! Somebody left a table set for four! | V: Do not touch it. They are coming back for that. | S: Cathedral Street next, Viper. Tanks this time.
# hc_2
S: Tanks in front of the cathedral, and rifles in every house around it. | V: The big ones first. Then I will knock on doors.
# hc_2c
H: The cathedral doors are open! There are children in here, Viper! | V: Are they all right? | H: They are asking if the noise was you. | S: Viper, one more coming in from the north. Large.
# hc_3
Q: You again, with your little helicopter. | V: You again, with your big mouth. | S: Kodiak, Viper. He has more armor than last time.
# hc_3c
S: Kodiak is down, Viper. He landed on a bakery. | V: Is the bakery all right? | S: It will need a new sign.
# hi_h_velm
S: Viper, the road to Velm is gone. There is only snow, and you. | V: Then I am the road.
V: Skywatch, Viper One-One. My wipers have frozen. | S: You have wipers? | V: I had wipers.
# hv_1
M: Viper, we are by the green smoke. We cannot feel our feet, but we can hear you! | V: That is the best thing to hear. Coming down.
# hv_1c
M: We are on solid ground. Thank you, Viper. | V: You are not going back in there. | M: We are going back in there. | V: I know. I just had to say it.
# hv_2
H: Every house with a chimney is theirs, Viper! We have a bus stop! | V: Hold the bus stop, Hammer.
# hv_2c
H: We have found a stove, and it works! | S: Eight more at the north end, Viper. Then we are done. | V: Keep the stove going.
# hv_3
S: A family of eight, by the smoke. The grandmother says that she has never flown. | V: Tell her that she is about to do it properly.
# hv_3c
S: All eight are safe. The grandmother wants to know if you are married. | V: Tell her that the line is breaking up.
# hi_h_quay
S: Viper, the harbour town. Hammer is ashore, wet, and in a mood. | V: Which mood? | S: The wet one.
V: Skywatch, Viper One-One. Palm trees, warm sea, small arms fire. | S: Two out of three, Viper. Fix the third.
# hq_1
H: They have the whole main street, Viper! We have a fruit stand! | V: How is the fruit? | H: Full of holes!
# hq_1c
H: The main street is ours! And so is the fruit! | S: Viper, one of our transports is down by the plantation. Crew of four. | V: Turning now.
# hq_2
T: This is Atlas, on the ground, in one piece. We would like to be somewhere else! | V: That can be arranged. Pop the smoke.
# hq_2c
T: I am never flying again. | V: You fly for a living, Atlas. | T: I am never flying with you again! | S: Viper, the harbour. They want it back.
# hq_3
S: Tanks and gunships coming at the harbour, Viper. Hammer has nowhere to go but in. | H: And I have only just got dry!
# hq_3c
H: They have gone! It is ours! I am sitting on a crab! | V: Give it back its beach, Hammer.
# hi_h_hesk
S: Viper, tanks on the road to Hesk. There are forty houses, and one very good baker. | V: I am already on my way.
V: Skywatch, Viper One-One. The corn is higher than I am. | S: Then climb, Viper. A little.
# hf_1
S: The column is in the fields, Viper. Hammer has two trucks and a farmer with a grudge. | V: Then they are outnumbered already.
# hf_1c
H: The tanks are done! The farmer has put a scarecrow on one! | S: Some of them are in the village, on foot. | V: Then I will go house to house. From outside.
# hf_2
S: They are inside Hesk now, Viper. In the houses, upstairs. | V: Is the bakery safe? | S: That is up to you.
# hf_2c
H: Hesk is ours! There is bread! I repeat, there is bread! | S: Hold that thought. Big rotor, from the north. | V: He can smell it as well.
# hf_3
Q: I have walked, I have taken the train, and I have had enough of you. | V: Have you tried the bus? | S: Kodiak, Viper. He sounds upset.
# hf_3c
S: Kodiak is down again. He is waving something. | V: White flag? | S: A timetable, Viper.
# hi_h_patrol
V: Skywatch, Viper One-One. Rotors are turning, coffee is spilled. | S: Then you are ready. First call is the closest one.
S: Viper One-One, three calls, all of them urgent. | V: Which one is the most urgent? | S: The one that is shouting.
S: Viper, everybody who can walk is walking. You have the ones who cannot. | V: Then I had better get going.
V: Skywatch, Viper One-One. What is on the menu? | S: Trouble, trouble, and a small helicopter. | V: No dessert?
# hw_street
H: Viper, we are in the street, and the street is not on our side! | V: I will have a word with it.
S: Rifles in the houses, left and right, Viper. Hammer is in a doorway. | V: How many in one doorway? | S: All of them.
H: They have the high floors, Viper! We have a post box! | V: Stay behind the post box. I have the high floors.
# hw_street_c
H: Quiet! It is quiet! We are off! | V: Look both ways, Hammer.
S: That street is ours. A window just opened, and somebody waved. | V: With a rifle? | S: With a tea towel.
# hw_lift
S: Green smoke, Viper. A nurse, two drivers and a very old man. | V: Tell him that he can sit in front.
H: They have been hiding in a cellar for two days, Viper. They heard your rotor and came out. | V: Then I had better not be late.
# hw_lift_c
S: All of them are safe, Viper. | V: That is what this thing is for.
S: They are at the aid station. The old man wants to go again. | V: Tell him that Tuesdays are half price.
# hw_hold
H: They keep coming, Viper, and we have to stay right here! | V: Then stay. I will do the moving.
S: Hammer has to hold that spot until help comes. | V: Help is here. It is loud, and it needs an oil change.
# hw_hold_c
H: We held! I do not know how, but we held! | V: I know how. You did not leave.
S: They have given up, Viper. The position is ours. | V: Good people down there.
# hw_hunt
S: Vehicles on the move, Viper. Find them, and stop them. | V: Hide and seek. I am very good at seek.
S: Their trucks think that they are hidden. | V: I can see the dust, the smoke and one of their elbows.
# hw_hunt_c
S: Nothing left of that column. | V: They should have taken the bus.
# hw_duel
S: One of theirs is up, Viper. Same size as you. | V: Then it comes down to charm.
S: Enemy helicopter, coming to find you. | V: Good. I hate waiting.
# hw_duel_c
S: He is down, Viper. Walking, and very cross. | V: Best way to be down.
# win_h_patrol
S: That was all of it, Viper. Come home. The coffee is hot. | V: You said that last time. | S: I lied last time.
H: Hammer to Viper. Everybody is here. I counted twice. | V: That is my favorite sum. Coming home.
S: Good day, Viper. Nobody left behind. | V: Then it was the best kind. On my way.
# win_bridge
S: All six ambulances, Viper. The bridge is still there, and so are you. Come home. | V: What a lovely list.
# win_port
S: The docks are quiet, Viper. Anchor is painting the shed. | V: What color? | S: Red. Come home.
# win_power
S: Three hospitals, one school and my kettle. All still on. Come home, Viper. | V: Pour me a cup.
# win_stadium
S: Nobody was hurt in the tents. I wanted to say that again. Come home, Viper. | V: Say it as often as you like.
# win_rail
H: Viper, there is a train wheel on my roof. | V: Was it there this morning? | H: It was not! | S: Come home, Viper.
# win_airport
S: Atlas is over the sea, and the bear is on board. Come home, Viper. | V: That is all I wanted to know.
# win_raid
S: I have rubbed that base off the map. Come home, Viper. | V: Leave a little smudge. For the memory.
# win_nightraid
S: Lights out, everybody home, and it is not even morning. | V: I will be asleep before I land. | S: Please do not.
# win_h_sabil
S: The market opens tomorrow, Viper. | V: Melons? | S: They are keeping one for you. Come home.
# win_h_city
S: Three hundred people, Viper. Walking home. | V: I will fly slowly. I want to watch.
# win_h_velm
S: Velm is empty, and everybody is warm. Come home, Viper. | V: Is there a heater at home? | S: There is a dog.
# win_h_quay
H: We are all in the sea, Viper. On purpose this time. | V: Enjoy it, Hammer. | S: Come home, Viper.
# win_h_hesk
S: The baker has sent something up to the base. It is still warm. | V: Clear the runway. Clear everything.
# loss_bridge
S: Hammer had to pull back, Viper. We lost the bridge for now. They are asking if you are all right.
# loss_port
S: The docks are theirs tonight, Viper. We will try again.
# loss_power
S: Northgate is dark, Viper. The hospitals are on their own power. Rest, and then we go back.
# loss_stadium
S: Mercy has moved everybody underground. They are holding on, Viper. Do not give up on them.
# loss_rail
S: The shells got out, Viper. We will have to stop them on the road instead.
# loss_airport
S: Atlas could not take off. They are all still there, Viper. So we go again.
# loss
S: Not this time, Viper. Catch your breath. I will be right here.
S: It did not work. That happens. Come back up when you are ready, One-One.
# boss_in_bomber
S: Viper, the big bomber is back over the city. Its bays are open. | V: Then I had better shut them.
# boss_in_ship
S: Viper, the battleship is back in the bay, and it has seen you. | V: It is hard to miss each other.
# boss_in_carrier
S: Broodwing again, Viper. The sky is full of little ones. | V: Somebody should have closed the nest.
# boss_in_crawler
S: Viper, the ground is moving. That is Goliath. | V: It is a ship on tracks. Who signs off on these things?
# boss_in_cannon
S: Viper, that gun can reach four cities from where it stands. | V: Then it has fired for the last time.
`;
