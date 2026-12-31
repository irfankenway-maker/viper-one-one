// The radio over Singapore. Same form as script1.js
export default `
# hi_lioncity
S: Viper One-One, Skywatch. Welcome to Singapore. Gunboats in the strait, and trucks ashore south of Marina Bay. | V: And the skyline? | S: Built to last. You are free to fly around it.
S: Viper, Skywatch. Sixty kilometres of island, and they had to pick the part with the best view. | V: Then let us not keep them waiting.
# mb_1
H: Hammer is dug in at Marina South, Viper. The big hotel is right behind us! | V: The one with the ship on the roof? I see it.
S: They have come ashore at Marina South, Viper. Nothing gets past the gardens. | V: Nobody steps on the flowers. Understood.
# mb_1c
H: Marina South is ours! | V: Enjoy the gardens, Hammer.
S: Marina South is clear. Gunboats next, on the east side.
# mb_2
S: Gunboats off Marina East, Viper, and fighters above them. | V: Room for everybody.
V: Boats in sight, east of the big wheel. | S: Sink them before they turn into the bay.
# mb_2c
S: No boats left off Marina East. Nice and quiet. | V: I will come back for the sunset.
# mb_3
M: Viper, Mercy. Our aid station is on the quay at Tanjong Pagar, and they are coming down the port road! | V: Stay behind the containers, Mercy.
S: Mercy is at the container port, Viper. Keep that column away from them. | V: On my way.
# mb_3c
M: They have stopped. Thank you, Viper! | V: Any time, Mercy.
S: The port is safe. Now the south side, by Sentosa.
# mb_4
S: They are filling up at Brani, right across from Sentosa. | V: Bad spot for a picnic.
V: Fuel trucks on Brani, fighters over the cable cars. | S: Both, please, Viper.
# mb_4c
S: Brani is burning. Sentosa can go back to the beach. | V: Save me a chair.
# mb_5
H: Everything they have left is coming at the bay, Viper! | V: Then this is where it ends.
S: Last push, Viper. All of it, straight at Marina Bay. | V: Front row seats, for the whole city.
# mb_5c
H: They are done! The whole bay is ours! | V: Nice view you have there, Hammer.
S: Marina Bay is clear, Viper. Every light is still on.
# win_lioncity
S: The island is quiet. Come home, Viper. | V: One more turn round the bay first. | S: I did not hear that.
H: Hammer is buying supper at the hawker centre, Viper. | V: Order for me. Extra chilli.
# loss_lioncity
S: They are through to the bay. Break off, Viper. | V: Copy. We come back for it.
# hi_eastgate
S: Viper One-One, Skywatch. They want an airport, and they have picked the best one in the world. | V: Do they have a boarding pass? | S: They do not.
S: Viper, Skywatch. East Coast first, then up to Changi. Keep the runways ours. | V: Now boarding.
# ec_1
S: Gunboats close to East Coast Park, Viper, and trucks on the shore. | V: No swimming today.
N: Viper, Anchor. They are landing on the beach, right by the bicycle path! | V: Ring your bell, Anchor. I am coming through.
# ec_1c
S: The beach is clear. Next group is further down the coast.
# ec_2
S: Fighters over the East Coast, vehicles below. | V: I will take the set menu.
# ec_2c
S: East Coast is quiet. On to Changi, Viper.
# ec_3
J: Viper, Sentry. Launchers by the beach, short of the airport! | V: Heads down, Sentry.
S: Launchers on the coast, Viper. They are watching the approach to Changi. | V: Not for long.
# ec_3c
J: Launchers are out! The way to the airport is open. | V: Thank you, Sentry.
# ec_4
S: Gunships over the airport, Viper. None of them have a landing slot. | V: Cancelled. All of them.
# ec_4c
S: Nothing hostile over the runways. Last group is on the ground. | V: Final call, then.
# ec_5
H: Hammer is on the airfield. They are right across the runway from us! | V: Hold there. I am on final.
S: This is the last of them, Viper. Take the field back. | V: Clear the runway, please.
# ec_5c
H: The runway is ours! | V: Mind the gap, Hammer.
S: Changi is open, Viper.
# win_eastgate
S: First flight leaves in an hour, Viper. On time. | V: I would expect nothing less.
S: The tower at Changi says thank you. | V: Tell them the service was excellent. | S: Come home, Viper.
# loss_eastgate
S: They hold the field. Break off, Viper. | V: Copy. It is only a delay.
# hi_nightshift
S: Viper One-One, Skywatch. Jurong Island never sleeps, and tonight neither do we. | V: What are we looking for? | S: Whoever is standing where the fuel is.
S: Viper, Skywatch. Tanks, pipes and chimneys from here to Tuas. The hostile ones have wheels. | V: That helps.
# ns_1
J: Viper, Sentry. They have set up launchers between the plants! | V: Then we switch them off first.
S: Launchers on Jurong Island, Viper. Clear those first. | V: Going in dark.
# ns_1c
J: Launchers are out! | V: Good eyes, Sentry.
# ns_2
S: Gunboats off the south shore, fighters above. They came in without lamps. | V: I noticed.
# ns_2c
S: The water is empty again. Head west, Viper, to Tuas.
# ns_3
N: Viper, Anchor. Heavy vehicles at the end of Tuas, all the way down by the sea! | V: Then they have nowhere to go.
S: Tuas, Viper. As far west as this island goes. | V: End of the line.
# ns_3c
N: Tuas is quiet! | V: Get some rest, Anchor.
# ns_4
S: Movement on the east side of Jurong Island, and fighters in the dark. | V: Night shift, all of it.
# ns_4c
S: East side is clear. One group left, Viper.
# ns_5
H: They are trying for the plants, Viper! We are right in front of them! | V: Hold on, Hammer. I am right above you.
S: Everything they have left is coming at the plants. | V: Clocking in for the last hour.
# ns_5c
H: They have stopped! Not one tank is burning. Of ours, I mean! | V: I knew what you meant.
S: Jurong Island is safe, Viper.
# win_nightshift
S: End of the shift, Viper. The lights stay on. | V: Somebody else can do the morning.
H: Hammer is having breakfast in Jurong, Viper. | V: Coffee, extra strong, please.
# loss_nightshift
S: They are among the plants. Break off, Viper. | V: Copy. We take the next shift too.
# hi_redisland
S: Viper One-One, Skywatch. They have landed on every side of the island at once. | V: Then I cannot miss.
S: Viper, Skywatch. The whole island is yours today, from Tuas to Changi. Start wherever you like. | V: Is there a map with food on it?
# hi_fourbases
S: Viper One-One, Skywatch. They are sitting in all four air bases. | V: In my parking space?
S: Viper, Skywatch. Tengah, Sembawang, Paya Lebar and Changi. We want them back, in any order. | V: Four stops. Got it.
# hi_blackout
S: Viper One-One, Skywatch. They came ashore in the dark, all along the coast. | V: Nobody lands quietly on my watch.
S: Viper, Skywatch. It is dark, it is late, and they are everywhere. | V: Sounds like my first flat.
# wi_1
S: Red marks on the chart are enemy positions, Viper. Take them in any order. There is no clock. | V: Finally. A day at my own speed.
S: They are spread all over the island. Pick one and go. | V: I will start with the one that looks at me funny.
# wi_2
S: The heavy aircraft circle over the bases. No rush, Viper. They have nowhere to land. | V: Neither do I, until this is done.
S: Four bases, and a few places in between. Your choice where we begin. | V: Best runway first.
# wi_3
S: They hide in the dark with their fuel and their ammunition. No clock tonight. | V: Good. I only ever sleep in the mornings.
S: The marks on the chart are all I have, Viper. Go and see what sits there. | V: Bringing my own light.
# wi_1c
S: That was the last of them. The whole island is ours again. | V: The whole island? I would have settled for the beach.
# wi_2c
S: All four bases are ours again, Viper. | V: Tell them to leave a light on for me.
# wi_3c
S: The coast is clear, Viper. | V: You have waited all night to say that.
# wide_go
S: Enemy on the ground below you, Viper. | V: Good morning, everybody.
S: That is one of the marks. Plenty of them down there. | V: Plenty is my favourite number.
V: I see them. | S: Then they can hear you.
S: You are over the next group, Viper. | V: Knock, knock.
S: This is one of their camps. Take your time. | V: I will be thorough.
V: There they are. | S: Nobody down there looks happy to see you.
# wide_clear
S: That area is clear. On to the next, whichever you like. | V: Decisions, decisions.
S: Nothing moves down there any more. Check the chart, Viper. | V: Crossing it off.
S: Clear. The rest of the island is still waiting. | V: I hate to keep people waiting.
V: This one is done. | S: Confirmed. Nice and tidy.
S: Good work. Enjoy the view on the way to the next one. | V: It is a very good view.
# wide_half
S: That is half the island, Viper. | V: The other half looks nervous.
S: Halfway there. How are you feeling? | V: Hungry.
# wide_last
S: One area left, Viper. | V: Saved the best for last. I hope.
S: Only one mark left on the chart. | V: Then let us clean the chart.
# win_redisland
S: The whole island is quiet, Viper. Come home. | V: One slow lap first. For the view.
H: People are waving from the rooftops, Viper! All of them, I think! | V: I am waving back. Can they see it? | H: No.
# win_fourbases
S: Four bases, all ours. Which one would you like to land on? | V: The one with breakfast.
H: Hammer is on the runway at Changi, Viper. Even the shops are open. | V: Get me something small.
# win_blackout
S: The lights are coming on again, one street after the other. | V: That is worth staying up for.
H: Morning, Viper. Nobody lost a house tonight. | V: Then it was a good night, Hammer.
`;
