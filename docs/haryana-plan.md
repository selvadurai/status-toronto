# Haryana: the plan

Status: **a plan only. Nothing is built yet.** Map: `docs/maps/haryana.svg`.

## The idea in one line
You finally got your PR, so now you can go home. Everybody at home wants to leave for Canada, and they think you are a movie star.

## 1. Getting there

**Where:** a ticket kiosk outside the doors of Pearson Airport. It belongs to **Beta Airways** ("Still testing."). It stands there from the first day of the game, so you walk past it, try it, and get refused.

**When it opens:** only with your **real PR**, the letter from the Ministry of Status. Before that the kiosk shows the flight, but it has no Buy button. What it says depends on how far you are:

| You are | The kiosk says |
|---|---|
| A new student | "Checking status... STUDENT. If you leave now, we cannot promise the door will still be there." |
| Banned | "Checking status... still checking... please do not make eye contact with the kiosk." |
| Holding the fake card | "This card says PERMNENT. So close." |
| Waiting for the letter | "Your file is in progress. So is this kiosk." |
| Wanted by police | "You are very popular with the police today. Try again when you are less popular." |
| **A permanent resident** | **"WELCOME, PERMANENT RESIDENT. You may now leave."** |

**What PR takes in the game now:** 50 lost student cards, 5 exams, a $1,365 application and a wait of 72 game hours. Some cards are in Niagara and Buffalo, so the earliest is after Mission 26. When the letter comes, Mom texts: "Now you can visit. I already started cooking."

**The ticket:** $1,299 return, with a button that says `Buy $1,299`. The flight home is already paid, so you can never get stuck.

**Security:** weapons stay in the free airport locker the game already has. You get them back when you return.

**The flight:** a short scene you can skip. "Fourteen hours. Two movies. One elbow." The town loads behind it. You step off a bus the next morning at 9:00.

**Going home:** the bus stand, any time.

## 2. The town (small)

- **340 by 240 metres.** About a third of Brampton. A rickshaw crosses it in about half a minute.
- One bazaar street, a clock tower roundabout, two quiet lanes, fields all around. You cannot leave through the fields: "That is your uncle's field. He is watching."
- **The look:** the same cartoon style. Warm sun, dust in the air, painted walls, flat roofs with water tanks, tangled wires, string lights, mustard fields. Always sunny and hot. No snow and no fall.
- **People:** 30 to 50 on the street, all adults, in kurtas, shawls, turbans and office shirts. Buffalo at the pond.
- Cars, scooters and rickshaws drive **on the left**.
- No character voices and no background hiss, as everywhere in the game.

## 3. Mom's house

- A small house with a courtyard, a kitchen and a string bed. You can walk in.
- **Mom cooks every time you visit.** You sit, the food appears, you eat. It gives you full health, it is free, and it never makes you gain weight.
- A different dish each time: aloo parantha with white butter, kadhi chawal, bajra khichdi with ghee, sarson ka saag with makki roti, rajma chawal, churma, kheer. On the first visit: all of them at once.
- She has something to say about you, and it depends on your game: your weight, your clothes, your gold chain, your rank, your diploma, and who you are dating.
  - "You are thin." (She says this at any weight.)
  - "One more. That was not one. That was a small one."
  - "Is the gold real? Then sit away from the window."
- Dad sits behind a newspaper. Once per visit he lowers it, nods, and puts it back.
- If you choose the ending where you fly home, her first scene is different, because you have already been back once.

## 4. Visa Bazaar

Every shop downtown sells Canada. Signs, banners, painted walls, posters, and the backs of the rickshaws. The joke is always on the agents and their promises, never on the people who buy.

- COME TO CANADA! *(bring jacket)*
- CHEAP CANADIAN VISA. Was: one tractor. Today: half a tractor.
- FREE* CANADA VISA *(\*not free, not a visa)*
- PR GUARANTEED* *(\*PR means Photo Ready)*
- 100% SUCCESS RATE. 0% REPLY RATE.
- STUDY IN CANADA. No studying!
- DIPLOMA IN 3 DAYS. Closed Sunday, so 4.
- BUY 1 VISA, GET 1 COUSIN FREE
- TORONTO ROOM, LAKE VIEW* *(\*there is a lake in the same province)*
- JOB READY: MANAGER *(of one bicycle)*
- SPEAK LIKE A CANADIAN. Lesson 1: "Sorry." Course complete. $400.
- SNOW EXPERIENCE CENTRE. Sit in our freezer, ten minutes.
- ORIGINAL CANADA VISA, and across the street: MORE ORIGINAL CANADA VISA
- On a rickshaw: "Canada visa done here. Driver is also agent."

**The big one over the roundabout:** a billboard with your own face. "HE WENT. LOOK AT HIM NOW.* *\*Not typical.*" Nobody asked you.

**Uncle Lucky**, visa agent, is the man who sold you your offer letter to a college that was a phone repair shop. He is Uncle Bobby's brother. He greets you as his best customer and asks for a review. You choose the answer: five stars, one star, or the truth. Each gets a different ending and changes the billboard.

**The photo studio** takes your picture in front of a painted Toronto. People who have never been to Toronto correct you about it.

## 5. Rickshaws

- **Yellow and green, three wheels, a horn that never rests.** New vehicle, drawn for the game.
- Take one at the rickshaw stand, or ask a driver. About 45 km/h, turns on the spot, leans in corners. Keyboard, touch and controller all work, as with every vehicle.
- They are the main traffic: 8 to 12 around you, stopping anywhere they like.

## 6. Instead of police

No guns and no stars here. If you hit somebody or wreck a rickshaw, the street phones your mother. She texts you within ten seconds: "Why did you hit Sharma ji's scooter." At dinner she brings it up.

## 7. What it costs the hardware

| | In Toronto | In Haryana |
|---|---|---|
| Memory | nothing extra | about 30 to 50 MB more |
| Graphics work | nothing extra | lighter than downtown |
| Download | 0.1 to 0.2 MB more in total | |

These are estimates from areas of this size in the game now.

**How:** Haryana gets its own small map, its own map screen and its own sheet of signs. It is built during the flight and cleared when you leave. Toronto stays asleep in memory and is not drawn, the same way the game already hides the city when you walk into a building. A fully separate map would save more memory, but this town is too small to be worth a long loading screen each way.

## 8. What happens to the rest of the game

- Toronto missions, Rydr and the daily challenges pause while you are away, and nothing expires. Rent and loans wait too.
- The game saves in Haryana as well. Old saves keep working.
- The phone works: messages, music, map (of the town), save.
- Cheats that bring tanks, jets or the jetpack stay in Toronto.
- New code **`sonipat`**: gives you PR and puts you at the kiosk, for testing. The word `haryana` is already the unlimited lives cheat. The codes `milestone8` and `milestone9` already have PR.
- **Fix on the way:** the brief says Pankaj is from Sonipat, Haryana, but a few lines in the game say Jalandhar or Ludhiana, which are in Punjab. They need to match before he goes home.

## 9. Building it, step by step

Each step is tested and saved before the next one.

1. **The trip:** kiosk, PR check, ticket, locker, flight, arrival, flight home. The town is only roads and ground.
2. **The town:** houses, bazaar, clock tower, fields, light, map screen.
3. **Rickshaws and people:** the new vehicle, traffic on the left, the crowd.
4. **Mom's house:** the room, the food, what she says.
5. **Visa Bazaar:** all the signs, the billboard, Uncle Lucky, the photo studio, "Mom knows".
6. **Test everything:** new game, old saves, no PR, fake PR, real PR, phone and desktop, memory before and after. Then notes and the playable copy.

**The two hardest parts:** driving on the left (all traffic in the game keeps right today), and clearing the town out of memory cleanly when you leave.

## 10. Left out, unless you want them

- Driving passengers for money in the rickshaw.
- Playing cricket on the ground. The game has cricket already, so this is a small job.
- A mission in Haryana, such as shutting down Uncle Lucky.
- More towns, or Delhi.
- No children, no jokes about religion, and no real airline, agent or college names, like everywhere in the game.
