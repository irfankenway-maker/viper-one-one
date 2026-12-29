// The big visitors: bombers, radar plane, gunship, stealth jets, swarm, and the two giants of the air. Same form as the other scripts.
export default `
# sky_raid_in
S: Viper, heavy bombers inbound! They are heading for our people. Get to them before they get there! | V: Turning to meet them.
S: Big formation on the scope, slow and low. Those are bombers, Viper. Stop them before they open the doors! | V: Nobody drops anything today.
S: Enemy bombers, two fighters with them. The clock is running! | V: Then I will not stop for coffee.
S: Bombers on the way to our side. If they get through, it will hurt. | V: They will not get through.
# sky_raid_out
S: The last bomber is going down! Our people are cheering, Viper. | V: Tell them to keep their heads down. It is raining wings.
S: Raid is broken. Not one of them got home. | V: They should have taken the train.
V: That was the last one. | S: Confirmed, the bombers are gone. Beautiful work.
# sky_raid_hit
S: Bombs are falling on our people! Get the rest of them, Viper! | V: I am on it!
S: They got through! We have been hit down there! | V: Not again. Not on my watch.
# sky_seer_in
S: There is a radar plane circling high up. It tells all the others where you are. | V: Then somebody should turn it off.
S: Viper, big dish, high and wide. While it flies, they shoot straighter. Take it down and they are half blind. | V: I will go and close its eye.
S: Enemy radar plane on the map. It never shoots, but everybody else shoots better because of it. | V: The brains of the operation. Got it.
# sky_seer_out
S: Radar plane is down! Listen to them, Viper, they have no idea where you are! | V: Neither do I, half the time.
S: That was their eye in the sky. Their aim just fell apart. | V: Lights out.
# sky_dog_in
S: Gunship over our people! It flies in circles and never stops firing. Bring it down! | V: On my way. Stay away from its left side, I know.
S: Viper, that big slow one has three guns on its left side, all pointed at our people! | V: Then I will come from the right.
H: Something large is circling over us, and it is not friendly! Viper, please! | V: I see it. Hold on, Hammer.
# sky_dog_hit
S: The gunship took one of ours! Hurry, Viper! | V: Almost there!
# sky_dog_out
S: Gunship is down! The guns are quiet. | V: Round and round, and then straight down.
H: It is falling! It is falling! Thank you, Viper! | V: Any time, Hammer.
# sky_wisp_in
S: Viper, I had two contacts, and now I have none. Stealth jets. You cannot lock them until you are close. | V: Then I will use my eyes, like in the old days.
S: Stealth fighters in the area. Radar will not help you. Look for black shapes against the sky! | V: Looking. This is the scary part of the movie.
S: Something is out there that my scope cannot hold. Stealth jets. Get close, then lock. | V: Come out, come out, wherever you are.
# sky_wisp_out
S: That was the last stealth jet. | V: Two million hours of science, and it still burns.
V: Got the ghost. | S: I never saw it, Viper. I will take your word for it.
# sky_gnat_in
S: Drone swarm, Viper! A whole cloud of them! Use the missiles that take many at once! | V: One for each of you. Form a line.
S: I count, no, I stopped counting. Small drones, very many! | V: It is like flying through popcorn.
S: Swarm inbound. They dive at our people, so thin them out quickly! | V: I brought a fly swatter.
# sky_gnat_out
S: Swarm is gone. All of it! | V: I am going to be picking those out of my intake for a week.
S: No more drones. The sky is empty again. | V: Finally. Some peace and quiet.
# boss_in_sovereign
S: Viper, there is a battleship over the city. Yes, over it. Codename Sovereign. It flies on four lift rings! | V: Somebody read too many comics.
S: Sovereign is here. A warship in the air, Viper! Break the rings that carry it, and stay out of the way of the big turrets! | V: Rings first. Got it.
S: Look up, Viper. Codename Sovereign. Its reactor hangs under the keel, behind steel shutters. | V: Then I start with the rings, and finish from below.
# boss_half_sovereign
S: It is leaning over, Viper! It cannot hold its height! | V: Ships are not supposed to be up here anyway.
S: Half of its guns are silent, and it is sinking toward the roofs! | V: Good. I was getting tired of climbing.
# boss_core_sovereign
S: The shutters are open! The reactor is right under the keel. Go in from below! | V: Going under the ship. My mother must never hear of this.
S: Reactor is bare, Viper! Hit it from below! | V: Down, and then up. Here we go.
# boss_down_sovereign
S: Sovereign is breaking in two! Get away from it, Viper! | V: Abandon ship. That is an order.
S: It is going down! All of it is going down! | V: The captain should go with it. I will not.
# boss_in_moonliner
S: That moon is not the moon, Viper. It is an airship, and it is full of drones. Codename Moonliner. | V: It is beautiful. I almost feel bad.
S: Moonliner is overhead. Burn the two hangars under its belly, or the drones never stop! | V: Hangars first. Then the lights go out.
S: Giant airship over us, neon from nose to tail. | V: Did somebody order a nightclub? | S: Yes. With drones. Close it down, Viper.
# boss_half_moonliner
S: Its skin is burning, Viper! I can see the frame! | V: Everybody out, the party is over.
# boss_core_moonliner
S: The gas cells are bare! One good hit and it goes up! | V: No smoking, gentlemen.
V: I can see right into it. | S: That is the gas, Viper. Hit it, and then get far away!
# boss_down_moonliner
S: It is all on fire! Oh, look at that. Get clear, Viper! | V: That is the biggest candle I ever saw.
S: Moonliner is coming down in flames! | V: Last dance.
`;
