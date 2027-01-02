# Progress

## Added after Milestone 9, on request

### A code for every mission
- `mission1` to `mission33` in the **Codes** box (title screen or pause menu). The name of a mission works too, like `borderrun`. Spaces and capitals do not matter.
- It starts a **new game in an empty save slot**, standing where that mission starts, with everything the missions before it give you: money, weapons, clothes, friends and season. Your car is parked nearby. Your other games stay as they are. If all three slots are full, it asks which one to replace.
- `mission29` and not `luckyrapids`: that word already takes you to the casino.
- What each mission leaves behind is in `data/codes.json` under `missions`; the code is `mission` in `js/game.js`.
- **Fixed on the way:** loading another game while you were playing could write your old position, time and ammo into the game being loaded. And the "slots are full" window showed a wrong sentence with `%n` in it.

### The US border: visa only
- **The rule now:** the only way into the United States is a **US visa**. The PR card, the fake status card, the envelope and driving through the barrier no longer work. Going home to Canada always works.
- **One fee, one time.** $2,500 at every airport kiosk and desk (Loonie Air, Beta Airways inside and outside, the visa desk in the check-in hall) or $3,500 when you arrive at the Rainbow Bridge (the officer, or Duty Free-ish next door). It never runs out.
- **With a visa** the arm goes up by itself as you drive up, at any speed, both ways. Only with a gun or a stolen car do you have to stop and talk, and sometimes he searches the car (pay $750 and lose the guns, or drive off with two stars). With police stars the arm stays down.
- **Without a visa** your car rolls to a stop at the arm and the officer offers you one. Walking or driving round the booths, coming ashore, a parachute or a jetpack: two polite officers bring you back to the Canadian side. Aircraft are turned around at the line. Loonie Air sells you a visa at check-in or gives the money back.
- **Mission 27** needs the visa too. If you are short, Dot pays the rest. The trailer goes through on smell alone. The van gets three questions about the chips; a bad round means three stars, but you are in. **Mission 26** is as it was: it stays on the river. The bonus mission "Under the Radar" asks for a visa before it starts.
- Old saves without a visa: if you are already over there you can stay and go home, but the next trip needs a visa.
- Code: `visa`. Words and prices: `data/border.json`. Code for it: `js/border.js`.

**Glitches fixed at the bridge**
- "You broke the United States" and four stars when you followed another car under the raised arm, or touched the arm at normal speed, even with a visa. Arms can no longer be broken, and the other half of the road has an arm now too.
- The camera jumped inside the car on the way up the ramp. The ground under raised roads was a staircase (steps up to 1.5 metres) while the picture was smooth. This was wrong on ten stretches: the bridge, the Gardiner, the DVP and the QEW. All are smooth now (`deck` in `js/map.js`).
- The concrete walls sank into the road on the ramps (`js/roads.js`).
- The door of Duty Free-ish opened only its perfume shop outside missions, so nobody could reach the free lockers.

### Inside Pearson Airport
- You can walk into the terminal from the start of the game (after Mission 1), through any of its three front doors. Files: `js/terminal.js`, words, prices and people in `data/terminal.json`. Code: `airport`.
- **Check-in hall:** a desk and three kiosks for Loonie Air, a desk and three kiosks for Beta Airways, a big departures board, two places to eat.
- **Security:** five guards, x-ray belts and a metal detector that you walk through. Without a gun it is green. With a gun it beeps and you have 7 seconds to go back. Free lockers stand next to it. If you stay, the guards attack and the police come (two stars). You get your weapons back when you leave the building, or after the flight.
- **Gates:** A1 for Buffalo and B2 for Haryana, with the planes outside the windows, chairs where you can wait, and four more places to eat.
- **Six restaurants:** Last Call Coffee, Jet Lag Bagels, Terminal Velocity Burgers, Delayed Dumplings, Carry-On Curry, Pie in the Sky. Each dish has a Buy button with the price.
- **Flights stay locked:** Buffalo until after Mission 28, Haryana until after Mission 21. Before that the kiosks, desks and gate agents tell you when they open. After that you buy a ticket at a kiosk or a desk, go through security and board at the gate. The island and Buffalo airports still work from one desk.
- Fixed on the way: after a flight to Pearson you landed inside the doorway instead of in front of it, and the nervous man with the bag stood there too.
- Limits: you cannot go in during a mission or with the police behind you, as in the mall. People in the hall do not go through security themselves.

### Haryana
- Opens after **Mission 21** (you approve yourself at the Ministry of Status). Mom texts you, and Beta Airways appears on the map. Before that the kiosk outside the doors refuses you. Ticket: $1,299, return. Code: `sonipat` (the older code `haryana` is still "you cannot be wasted").
- **The trip:** kiosk, security, gate B2, a flight scene, a bus to Sonipat. Weapons wait in a locker. Coming home costs nothing and no days: the calendar goes back to the day you left, and an officer looks at your card.
- **The town** is its own small map (about 330 by 230 metres): houses, a clock tower, fields, a bazaar, dust and heat all year. Traffic drives on the left. Toronto is not drawn while you are there, and the town is not drawn while you are in Toronto.
- **Rickshaws:** they drive around, wait at the bus stand and can be driven.
- **Mom's house:** she serves food on every visit, for free. It fills your health. Dad nods. You can sleep there.
- **Visa Bazaar:** the main street is full of ads for cheap Canadian visas, with shops, Uncle Lucky's visa office, a photo studio, English lessons and a billboard with your face. What you tell people there changes the billboard.
- No police and no phone service there. If you hit somebody, Mom hears about it and texts you. If you are wasted, you wake up at Mom's.
- Files: `js/haryana.js` (trip, map, phone), `js/sonipat.js` (the town), `js/bazaar.js` (people, shops, Mom), `js/rickshaw.js`, `data/haryana.json`. Plan: `docs/haryana-plan.md`.
- Measured on High: 27 to 33 people, 11 vehicles, 150 to 235 draw calls. That is lighter than King Street at night.
- Limits: you cannot carry passengers in the rickshaw for money, there is no mission in the town, and missions in Toronto wait until you are back.

### How Haryana and the airport were tested
In Chromium on a desktop screen and on a phone screen, upright and sideways: both flights there and back, security with and without a gun, the alarm, the lockers, every restaurant, every shop in the bazaar, Mom's house, being wasted there, saving and loading in the town and in the terminal, switching saves, old saves, all codes, random key presses, and all 241 mission checkpoints. No console errors. Not tested: a real phone, Safari, Firefox.

### Bug hunt over the whole game
**Fixed, reported by the player**
- **Blurry when people talk.** On phones the picture was drawn at a quarter to a third of the screen's real sharpness. Now every close-up (missions, dates, mog-offs, the barber, the closet) is sharp: 2.13 instead of 1.0 on a phone with a 3x screen. If a device cannot keep up, it takes some of it back by itself. Faces in the crowd are painted larger when they are close. Numbers: `sharp` in `data/settings.json`.
- **People with three arms.** It was two people in one place: walkers went through standing people, and strangers stood inside or right behind the speaker with an arm up. Now nobody stands inside anybody, walkers keep to their lane and turn round at the end of the block, strangers step out of the picture during a talk, and raised arms no longer grow out of big hair.

**Fixed, found on the way**
- Mission titles, messages and speech bubbles covered faces during talks. They wait, or sit at the edge.
- On phones, message cards, lesson cards, meters and the mission card covered each other or the buttons. One small arranger (`js/tidy.js`) now finds a free place for each of them, at any screen size.
- Old graphics (WebGL 1 only): the game started with black buildings and no people. Now a clear message.
- Signs and T-shirts could go blank after a lot of travelling (the sheet they are painted on was full). Now they are painted a little smaller instead.
- A helicopter hovering 45 metres over the chop shop or Rocky's garage was offered a sale. "The The Executive Decision" lost one "The".
- A mission step that was still behind the curtain when its mission stopped could go on without a mission and fail in every frame. Seen only in tests.

**How it was checked:** all 241 checkpoints of all missions; every door in and out; every one of the 39 vehicles in, driven and out; all 81 "go there" codes; about 140 shop windows, menus and phone apps at two phone sizes; the screen in play at nine sizes, with the largest text too; all 1,859 lines of dialogue and the names, places, looks and things in `data/`; flying over every place; 20 runs with random input, spread over the milestones. **Not checked:** a real phone, a real graphics card, Safari, Firefox, a real controller.

### Easy landing
- **The plane lands itself:** press **G** in the air, tap **Land** on a phone, or press down on the cross of a gamepad. It flies to the nearest open runway (Pearson, the island, Buffalo or Northwood), lines up, comes down and stops. Steer, climb, dive or brake and you are flying again. The same button also stops it. In flight school and the bonus flights it goes to the runway the mission asks for.
- **Helicopters** come down where they are, or on the nearest flat dry spot.
- **Doing it yourself:** yellow rings lead to the runway in front of you, with one short piece of advice. Hold Down and the plane lines up, slows down and follows the rings.
- **Soft touch:** holding Down can no longer break an aircraft on flat ground. Before, it cost the prop plane 11 health, the stunt plane 47 and the jet 4. Slow no longer stalls the plane, and it brakes by itself after touching down.
- **Off switch:** Settings, Play, "Help me land planes". It turns off the soft touch, the rings and the lining up. The Land button stays.
- It only uses runways you may use: not Northwood without `nomilitary`, not Buffalo without papers, nothing in a closed area.
- **Fixed on the way:** summer sailboats stopped a plane flying over them at any height, trains pushed a plane above them sideways, and the car wash could catch a hovering helicopter.
- **Tested:** the button from 11 places in five aircraft (53 landings, all down), from streets between the towers, and a player who only follows the advice (24 of 24). Also all six flight and bonus missions with a landing step, keyboard, touch, simulated controller, night, start of the game. **Known limits:** started very low between towers, it can still scrape a wall before it climbs out. **Not tested:** a real phone or controller.
- Words and numbers are in `data/air.json` under `landing`, the code is in `js/landing.js`.

### What the game needs (read from the code and measured)
- **WebGL 2.** Needed for buildings and people. With less than that, the game says so and does not start.
- **Browser:** Chrome or Edge 105, Firefox 121, Safari 15.4 or newer (the style sheet uses `:has()`). Must come from a web server, not from a double-clicked file.
- **Memory:** 0.8 to 0.9 GB on the title screen, 1.2 GB (Low) to 1.4 GB (High) after many areas. About 0.3 to 0.4 GB of it is graphics memory: seven sign sheets (31 million pixels) and 90 to 125 MB of shapes.
- **Processor:** the game's own work takes 3 to 4 ms a frame on Low and 5 to 8 ms on High on one 2.1 GHz server core (drawing switched off). 60 frames a second leaves 16.7 ms.
- **Drawing:** up to about 950,000 triangles on Low and 4.7 million on High (Yonge and Dundas).
- **Not needed:** sound, saved data in the browser (without it nothing is kept), internet after loading, a separate graphics card.
- Automatic starts on High with 8 cores and 8 GB, on Medium on other computers, on Low on phones with up to 4 cores or 3 GB. It steps down if a computer stays below 46 frames a second, a phone below 27.
- Measured in Chromium without a graphics card. Not measured on a real phone or graphics card.

### The SKS rifle
- **Sold only over a legal counter:** Northern Outfitters in Brampton and Hamilton, Liberty Guns & Groceries in Buffalo, and the two tackle shops, Bait & Debate and The Reel Estate. $2,200, and $30 for 10 rounds. No dealer, crew or van has it, and nobody drops it.
- **Needs a real gun licence.** Uncle Bobby's fake one is refused, everywhere. A player with the fake one can now buy the safety course and swap it for a real one ($250, at Northern Outfitters or a tackle shop).
- Ten shots, one per press or steady while you hold the button. Between the hunting rifle and the AK: 42 damage, 100 metres. It shares its place on the wheel with the hunting rifle and the crossbow, so the other one goes home.
- The cheat `allguns` still gives every weapon, this one too.
- Numbers in `data/weapons.json` (`legalOnly`), words in `data/armoury.json`, the shape in `js/arms.js`.

### Wait, and a code that sets the clock
- **Wait:** pause and press **Wait**, press **L**, or tap the clock on a phone. Set the time with the slider (hours), the − and + buttons (15 minutes) or Morning, Noon, Evening and Night. Up to 24 hours. Then the sky goes over in a few seconds. Any key, button or tap stops it early.
- Waiting gives some health back and makes you hungry, like sleeping. A drunk or high hero is sober after an hour. After midnight it is the next day, with new daily challenges.
- **You cannot wait** in a mission, with police stars, while somebody attacks you, with a Rydr order or a passenger, when a date is waiting, in the air, in water or in a moving car. The game says why. Waiting in a parked car or inside works.
- **The clock code:** put a time in the **Codes** box: `10:30 pm`, `22:30`, `7 am`, `midnight`, `noon`, `sunrise` or `sunset`. It is that time at once, on the same day. While playing you can also just type `time2230` or `time7am`. This works in a mission too.
- Rent from a house you own and house payments go by real playing time, so waiting does not pay you.
- **Tested** in a browser with keyboard, touch and a simulated controller, at desktop and phone size, upright and sideways. **Not tested:** a real phone or a real controller.
- Words and numbers are in `data/wait.json`, the code is in `js/wait.js`.

### Jestermaxxing: an extra story at Yonge and Dundas
- **Where:** Yonge and Dundas, by day (11 to 5:30). Open once "Low Angle" (Coach Chisel's first story) is done. Pays $1,200. The code `jestermaxxing` starts it from any save.
- **First half, you film.** Coach Chisel has given up on his jaw. He is funny now, on purpose. His jester is **Speaker Boy**, who wears a 31-kilo speaker on his head and dances much better than he does. Keep both in the picture, press on the beat while they dance, and clip the disasters: a dentist who will not laugh, a speaker that connects to the wrong phone, a dance battle against a goose, and Chisel wearing the speaker.
- **Second half, you dance.** The chat wants the camera man. You hand the phone to **Bunty**, your sleepy roommate, and copy Speaker Boy's steps on the beat (arrow keys, WASD, the arrows or the four round buttons on a controller, or four big buttons on a phone). Bunty films his thumb, himself, the ground while he sleeps, and the goose.
- **Afterwards** Speaker Boy dances in the square every day from noon. Dance with him for tips, $40 to $160, as often as you like.
- Speaker Boy has the clothes, the speaker and the pose from the photo, but his own cartoon face, because the photo shows a real person.
- **Both livestreams are kinder at the start:** in the first ten seconds you lose viewers more slowly when you look the wrong way.
- **Tested** in a browser at desktop and phone size, upright and sideways: both halves to the reward, failing and trying again in both halves, quitting in the middle, the daily dance job, the dance with a simulated controller, a King Street stream from start to end, all mission checkpoints, and five old saves. **Not tested:** a real phone or a real controller.
- Words, music and numbers are in `data/jester.json`, the code is in `js/jester.js`.

### Save codes
- **Every slot has its own save code.** Pause and press **My save code**, or press **Save code** beside a slot under **Save and load**. The code is the whole game: money, missions, weapons, homes, cars, clothes, rank, phone, and the last checkpoint if you are in a mission.
- **Two ways to keep it.** **Copy the code** to paste it yourself, or **Save as a text file**. The file holds the code, what is in the game, and how to get it back.
- **The game tells you to do it.** After **Save here** and after saving at Northern Roast the code is on the screen at once. After a mission, after sleeping and before you quit there is a short reminder. Each slot shows if your code is kept, or how many missions it is behind.
- **Getting it back.** The title screen has **Load a save code**. Paste the code or open the text file. The game shows what is in it before you choose a slot, and asks before it replaces a game. It also finds a code inside other text, with broken lines, or several codes in one text.
- **A bad code says what is wrong:** nothing found, a part is missing, a letter changed, or a newer version. Codes from older versions still work.
- The instructions are in the menu under **Save and load**. All words are in `data/saves.json`, the pages in `js/saves.js`, the code itself in `js/save.js`.
- Not in the code: the settings, and the photos on the phone. They belong to the browser.
- In the playable copy on claude.ai the text file goes through claude.ai, which may ask first. **Copy the code** works without it.

### Challenges, surprises and a rank
- **Three daily challenges.** On the phone under **Hustle** (the crown), and as three small boxes on screen. They start after Mission 2: eat three times, deliver without a bump, get 5 stars three times. After that three new ones each morning in the game, picked from 36: win a mog-off, catch a bass, lose the police, honk ten times, and so on. Each one pays $150 to $600 and more as the story goes on. All three give a bonus and a tiffin box with something random in it. You can swap one a day.
- **Nothing is lost if you stop playing.** The list waits until you finish it, on purpose. The first full set on a real day pays a double bonus.
- **Eleven surprises on the street,** every 2 to 4 minutes when you have nothing else to do. On foot: a man takes your phone (and you cannot use it until you get it back), a raccoon takes your samosas, a goose attacks, a lost wallet, a flash mob, money on the road, a very polite robber, and fans who want a picture. In a car: a stranger who wants to race for money, geese crossing the road, money on the road, and a man with a bag who needs a lift. Each one can be ignored. They never start during a mission, a job, a date or a chase. There is a switch in Settings under Play.
- **A rank, always on screen.** Twelve steps from Basement to King of Toronto, with the next reward written on the bar. Almost everything gives points. The rewards: cash, cheaper food, better Rydr pay, a velvet tracksuit, police who forget sooner, a gold car (parked at home, or Vik the valet brings it), free entry at clubs, cheaper bottles, $2,000 a day, less damage, and at the top a crown and $250,000. The whole list is on the Rank tab.
- **Old saves** get a fair starting rank from what is already done.
- **Codes:** `surprise` starts one now, `rankup` gives the next rank.
- **Also fixed:** calling your cousin or Bunty to bring the car always answered "No signal here". The dating, restaurant and massage updates had broken it.
- **Tested** in a browser at desktop and phone size, upright and sideways: a new game, all 36 challenges, every surprise at least once (races won and lost), all twelve ranks, five old saves, all 237 mission checkpoints, and random play with one surprise after another. No console errors.
- **Not tested:** a real phone, and how the rewards feel over many hours of play. The points per step are my estimate and are easy to change.
- Words and numbers are in `data/daily.json`, `data/surprise.json` and `data/rank.json`; the code is in `js/daily.js`, `js/surprise.js` and `js/rank.js`.

### Pyaar Pressure: the dating app, and dates anywhere
- **The app** is on the phone from the first day (cards with a heart). Swipe or press the buttons: left is no, right is yes. 24 women, each with a job, two photos and a prompt. **Matches depend on three scores you can see on the "You" tab:** looks (weight, gym, hair, clothes), status (missions, respect, homes, mog-offs, bottles) and money. Every woman has her own standard.
- **A new game gets no matches.** Measured over thousands of swipes: women who would like you back are 0 of 24 until Milestone 3, then about 3 (Milestone 4), 7, 10, 16 and 19 (after the story). Later on some like you first.
- **After a match** you pick a first message. A bad one can end it. Then she is in Contacts and you can call her.
- **A date is one of three things.** Eat at a restaurant (30 places on the map, you pay the bill or ask to split it), go sightseeing (16 places, more as the map opens), or **Bollyflix and Chill** at your place (any home you own, the basement included, with roommates) or hers.
- **Bollyflix and Chill** needs nerve: 60 of 100, from looks, status, money, mog-offs won and good dates. She can say no, wants at least one dinner first, and asking again the same day is refused. It is two people in clothes on a sofa with a blanket, popcorn and a bad film. Then the screen fades and it is morning. Nothing else is shown, on purpose.
- **If you are late or bring the police,** she leaves and likes you less.
- **Five full hearts:** she sends soup once a day when you call. It heals you completely.
- **Mog-offs on King Street:** every win gives you her number, and she can be called and dated like the others. Three new women join after the first five wins. **Numbers never expire.**
- **Later in the game women walk up to you on the street.** From Mission 16, and only if your scores are good. You can talk, get the number, or walk on.
- **Bottle service:** the more you spend in one night, the more women come to your table: 1 at $300, 2 at $1,200, up to 8 at $50,000 (at most 5 on slow phones). Big spending also counts for status and makes people on the street friendlier.
- **Code:** `rizz` gives you perfect taste ratings until midnight.
- **Tested** in a browser at desktop and phone size, upright and sideways: a new game, the whole app, every sightseeing place, five restaurants, film nights in five homes and at hers, bad answers, a refusal, being late, police, no money, splitting the bill, bottle tables of all sizes, old saves, all mission checkpoints. No errors.
- **Not tested:** a real phone, and the other 25 restaurants one by one (they share one dining room that changes its sign, colours, food and talk).
- **The name "Bollyflix"** is also used by real websites that offer pirated films. In the game it is only a joke with its own drawn logo. If you ever share the game, consider another name: it is in `data/match.json`.
- People, words, numbers and places are in `data/match.json`; the code is in `js/match.js`, `js/sofa.js` and `js/dating.js`.

### Shooting inside every building
- **The glitch is fixed.** Your gun is now in your hand in every room, with the ammo count and the weapon wheel (before, it was invisible but still fired). Bullets stop at walls, floors and furniture.
- **People inside react.** They shout, hide or run for the door. Guards and door staff fight back. Everybody can be hurt and searched, like on the street. Your family, Ree and Grey, and Coach Chisel and Dustin cannot be hurt: they duck and complain.
- **Police:** after about five seconds somebody calls them. You get 2 stars, 3 if somebody died, 4 for five or more. They wait outside, and the stars do not cool down while you stay in the room. Leaving fast does not help if somebody died. Nobody calls the police in the trap house, the lab, the villa, the two haunted houses or your own homes.
- **Shops:** a shot clerk leaves the till unguarded, and that counts as a robbery. The farm supply clerk can be shot too, but there is no money in that till. In other rooms nobody serves you until you have left and come back.
- During missions the story still decides who can be hurt. The shooting range is unchanged.
- **Also fixed:** the door of Falls After Dark in Niagara could freeze the game.
- Words and numbers are in `data/ruckus.json`; the code is in `js/ruckus.js` and `js/fight.js`.

### Low Angle: the looksmaxxing livestream
- **Where:** Cheekbone Condos on King Street, Suite 690. Open once Mission 2 is done, as an extra story ("Low Angle") that begins with a Rydr delivery of fourteen boiled eggs from the 24/7 Mart.
- **What happens:** Coach Chisel offers **$1,000** to film his livestream on King Street at night. You hold the phone: keep him in the frame, stay at the right distance, give him the angle he asks for, and press Clip when something goes wrong for him. He tries to "mog" a fire hydrant, his own phone, a living statue, a hot dog lady, a raccoon and a man called Gary. He loses to all of them. (The job adds a pigeon, a cardboard cutout and a bouncer.)
- **Camera man job:** after that, go to his door from 8 pm. Three victims a night, picked at random. You are paid by the viewer, $80 to $400. About 13,000 viewers (steady filming, no clips) is $220; 29,000 or more (all the clips) is the full $400.
- **Code:** `lowangle` or `livestream` takes you there.
- Left out on purpose: steroids, starving, and hitting your own face. The joke is on the influencer, never on how people look.
- All words, victims and pay are in `data/stream.json`; the code is in `js/stream.js`.

### Uncle Bob's Trucking School
- **Where:** Steeles Avenue in Brampton, beside the tracks, with its own yard, cones and a loading dock. It has a truck icon on the map and is open from the first day.
- **Two ways to get a truck licence.** Give Uncle Bob **$100** and he prints it on the spot, no lessons. Or take **five lessons** for $60 each: cones, backing into a dock, forty litres of chai with no lid, Highway 401 at 60 to 82 km/h, and a road test with a wedding cake. If you fail, the lesson starts again and costs nothing. A passed lesson is free to repeat, for a better hubcap (rusty, silver, gold).
- **With a licence:** the school truck in the yard is yours to take any time, and every truck you drive pulls harder and dents less. It is not needed for any mission.
- **Only for passing all five:** Uncle Bob's orange vest and cap in your closet, and the honest diploma instead of the paid one.
- **There is no repeatable paid trucking job.** The lessons pay nothing. The trucking missions are still 22, 30 and 31.
- Prices, lessons and lines are in `data/bobs.json`; the code is in `js/bobs.js`.

### Four more diploma mills in Brampton
- **Samosa State University, University of Unit 7, Royal Maple College of Business & Hair** and **PhD Express**, a drive-thru you can use from the car. All four are on or near Queen Street.
- Each sells three diplomas ($39 to $1,499). You press Buy, answer three questions (every answer is right) and get the paper, which then hangs on the basement wall. Statistics counts them.
- **All twelve** make you Doctor of Everything, with a purple gown for the closet. They help with nothing, on purpose.
- Content is in `data/campus.json`; the code is in `js/campus.js`.

### Inside the Institute of Excellence
- **You can walk in now.** The teacher looks up and says "No class today, go to work and make money". It is a speech bubble with no voice.
- **The student ID exams moved inside**, to the exam room door in the classroom. The graduation starts there too, or from the street.

### The Skip key in the opening and the endings
- **Fixed:** the button said "Skip Bksp", but the key and the gamepad button did nothing there. Only a click worked.

### Leaving a side job
- **Fixed:** "Leave the job" in the pause menu did nothing for odd jobs, flight lessons, street races and bonus jobs. Now it takes you back to where you started the job.

### How these were tested
- An automatic driver passed all five lessons in a real browser, two of them at phone size. Failing and starting again works. All twelve diplomas, the drive-thru, both kinds of licence, the exams, the graduation and all eight new codes work. A new game and old saves work, no errors in the console.
- **Not tested:** a person driving the lessons. The gates, the speed limits and the dock may need adjusting after you try them. A real phone was not used either.

### Shooting people: they die, and you can search them
- **Somebody you shoot dead stays down.** Their eyes turn to crosses, there are no dizzy stars, and they do not get up. The same goes for explosions, fire, the tank and the jet. This replaces the "cartoon hits only" line in the brief, as asked. **Fists, bats, the taser, snowballs and cars only knock people out**, and they get up as before.
- **Search the pockets:** stand next to a body and press the button. You can do it once per body. You get cash, what they had in their hand (with what is left in the magazine), and often a belonging. If you can see a gold chain or big headphones on them, that is what you get, and it goes in your closet at home. Food goes straight to your health.
- **Things you cannot use** (phones, watches, rings, a police badge) go in your bag. Any gun dealer buys the whole bag: the offer is at the top of the list. Statistics shows what the bag is worth.
- **Who has what:** people on King Street at night and Sunny's agents carry the most, soldiers the least. Police officers have a pistol, and soldiers have a C7.
- **Bodies** stay for about a minute and a half, then go when you look away. At most 16 at a time (8 on slow phones).
- **Police:** a dead officer stays dead, so more have to come. When everybody from a police car is dead, the car stays there and you can take it.
- **Not everybody can die.** Shopkeepers, the family and people with a job in the story cannot be hurt, as before. Twelve people who fight you and still talk to you later are only knocked out: Ree and two of her friends, the bus stop gang, Chad and one of his team, Dino, Gord Gasket and Bruno Overtime.
- Who carries what, the prices and the lines are in `data/loot.json`; the code is in `js/loot.js`.

### People on the street can be hurt
- **People who only stand and chat can now be shot or punched:** The Village, Chinatown, the performers and groups at Yonge and Dundas and at the falls, Honeymoon Hill, the beach, the theme park, the parade crowd and the lines outside the clubs. Before, they were protected and the shots did nothing. Shopkeepers and doormen are still protected.

### No police after you wake up at the hospital
- **Fixed:** a report that was still on its way when you went down could arrive after you woke up, and give you up to 5 stars at the hospital. The same could happen after "Give up" in a mission. Now everything is dropped when you wake up. A new crime still brings the police.

### Camera with your back to a wall
- **Fixed:** with your back right against a wall outdoors, the camera sat in the hero's hair and you saw only brown. Now it goes up and looks over the head.

### How these were tested
- All 226 mission checkpoints load. In nearly every mission fight, everybody was shot dead and the story went on. A new game and old saves work. Desktop and phone size, no errors in the console.
- **Not tested:** killing the enemies in the helicopter part of Mission 33 and in the drive away from the lab in "Bad Chemistry". The test cannot fly or drive those parts. A real phone was not used either.

### A closet in every home
- **Every place you can sleep in has a closet:** the basement (from the first day), Mortgage Drive, the condo, the safehouse, the motel, the loft and the penthouse. It stands open, with clothes, shoes and a sign. Before, the basement had none and you changed clothes at the fridge.
- **Stand in front of it and open it:** you see the hero in front of a mirror. Tap any outfit to try it on, turn around, then **Wear this** or **Never mind**. Nothing changes until you press the button.
- **What hangs in it:** everything you bought, won or borrowed, the same in every home. Two outfits are new and free from the first day: a white tee with jeans, and a cricket kit.
- **On top:** jewellery, dark glasses and headphones you own can go on and off here. The game now remembers pieces you take off. Before, taking them off lost them.
- **Fixed on the way:** the $240 gold chain was hidden inside the shirt. You can see it now, also over puffer jackets.
- **Fixed on the way:** on a phone the screen could go dark brown when a wall was right behind you, for example each time you left the basement. The camera went into the wall. Before the fix, 82 of the first 196 views at doors were blocked. Now all 224 doors are clear, except that the hoop at the two basketball courts and the name sign at the two skate parks can still stand in the way until you take a step.
- The closet does not open during a mission, because you cannot go home then.
- Content is in `data/clothing.json`; the code is in `js/closet.js`.

### The army base: troops, a tank and a fighter jet
- **CFB Northwood has a garrison.** Up to 34 soldiers with C7 rifles (18 or 26 on slower machines): the gate, four towers, a drill squad, patrols, and two people guarding a jet.
- **Step inside and you have five stars.** Every soldier within 80 m comes for you. Only five shoot at the same time, so you have about ten seconds in the open.
- **Code `nomilitary`:** walk in, no stars. The soldiers salute, the barrier goes up. You can take the tank, the jet and shoot on the range without anybody phoning. Type it again to switch it off. It lasts until you leave the game.
- **Code `openvault`:** unlocks the weapons vault (the armoury) for good in that save, also before Mission 30, and fills the shelves again each time you type it: C7 rifle, rocket launcher, vest and $4,000. In Mission 30 the keypad opens by itself. **Code `northwoodvault`** (or `armoury`) does the same and puts you at the door.
- **Open from the first day to the end**, in every save. No barricade, no lock on the map. Code `northwood` (or `armybase`) puts you at the gate.
- **Mission 30** (Surplus) brings its own soldiers, so the garrison steps aside while it runs. The armoury itself stays locked until that mission, unless you typed `openvault`: the door says you do not know the code yet.
- If you walk in during a mission that has no police, the soldiers still shoot, but there are no stars.
- **The tank, "The Apology".** Parked near the gate. The mouse, a drag or the right stick turns the gun, up is farther. Click, F, Fire or RB shoots a shell that flies in an arc up to 240 m and blows up everything within 14 m, a new one every 1.5 seconds. It locks on to cars, police and the police helicopter by itself (switch: auto-aim in Settings). It drives over cars. **Nothing can damage it, and nobody can pull you out.** It cannot swim: in the lake it sinks and you get out. Code `tank` puts one in front of you anywhere, from Milestone 1.
- **The jet, "The Overbudget".** On the apron next to a new runway. Free to steal, no pilot licence, 560 km/h. Missiles follow what the red ring is on, up to 620 m away, and also hit without a lock. The wheels fold in, it flattens out by itself near the ground so holding Down is a safe landing, the engines burn, and there is a parachute under the seat like in every plane. Code `fighterjet`: you are already flying it.
- **The tank, the jet and the army helicopter** can be taken from the first day. During missions the tank stays locked.
- A police helicopter that is shot down comes back after 40 seconds.
- On phones the plane buttons have moved when there is a Fire button: Up is above Go. Before, a phone held sideways had no Up button while a gun was out.
- Everything you can change is in `data/north.json` (soldiers, posts, how hard they are), `data/army.json` (tank, jet, missiles) and `data/vehicles.json`. Code: `js/north.js`, `js/army.js`.
- The rifle in the armoury and in Mission 30 is called the C7 now.

### Massage parlours
- **Happy Endings** on Yonge Street downtown, open from the start. Every visit ends with a bedtime story, and the story ends well. Codes `happyendings`, `massage`.
- **Release Me** on Honeymoon Hill, open with the rest of Niagara (after Mission 26). You say the two words, a lawyer stamps you out. Code `releaseme`.
- **What it does:** three massages each, $35 to $150, always with a Buy button. The small one gives 40 or 50 health, the others all of it. The most expensive also makes everything hurt less for 4 or 5 minutes. The clock moves on by 20 to 90 minutes.
- **The massage is never shown.** A sign hangs on a closed door, a few lines come through, the health bar fills. About 8 to 16 seconds, with a Skip button.
- Closed to you while the police are after you or during a mission. If your health is low, your cousin texts you about the place once.
- **Only attractive women work there, no men:** Pearl at the desk and Paige, the massage therapist, in Toronto; Sue at the desk and Brenda, the massage therapist, in Niagara. Neat uniforms, all grown up. The waiting customers are women too.
- Names, prices, stories and jokes are in `data/spa.json`, the code in `js/spa.js`, looks in `data/people.json` (`spa_*`).
- Fixed on the way: one spectator at the basketball courts had a hairstyle that does not exist. On faster computers this gave an error and the spectator was missing.

### Three jerk chicken spots
- **Drum Major Jerk** on the corner of Jane and Finch, North York (opens with the area, Mission 10). Desmond marched in a band for 26 years. Code `jerk`.
- **Knee Jerk** on Lawrence Avenue in York (Mission 5). Nadine, order first, think later. Also oxtail. Code `kneejerk`.
- **Total Jerk** on Lawrence Avenue East in Scarborough (Mission 20). Winston at the grill, and Lorna, who named the place after him. Code `totaljerk`.
- Each has two oil drum grills that smoke, a cook who shouts, people to talk to, a parking lot, a picnic table, lights, and something enormous on the roof (a chicken, a drumstick, a hot pepper in sunglasses). Order at the grill or at the door, $2 to $29, a Buy button on every line. Open from 11 a.m. until 1 or 2 a.m.
- **One drop of the sauce** ($2) makes your ears steam and your feet fast for a while.
- You cannot go inside, like the other fast food places. During missions the cook is away, but the door still sells food. Rydr passengers can ask to go there.
- Signs: `data/shops.json`. Menus: `data/stores.json`. People and lines: `data/jerk.json`. Code: `js/jerk.js`.

### Street basketball, one on one
- **Two courts:** Dundas Court downtown (open from Milestone 1, your cousin texts about it after Mission 2) and Tower Court at Jane and Finch (when North York opens, Mission 10). Orange ball on the map. Codes `hoops` and `towercourt`.
- **Five regulars on each court, 9 in the morning to half past midnight.** Walk up and press the action key: play for fun, or for $20 to $500 (two money games a day with each). The champion of a court only plays you after you beat the other four. Beating a champion gives you a Talons jersey.
- **Half a court, first to 7, 9 or 11.** One point inside the line, two outside. After a basket the other side gets the ball. A stolen ball or a rebound has to go back past the line first. 16 seconds to shoot.
- **Controls:** hold Jump and let go in the green to shoot, tap it to fake, run at the hoop for a layup or a dunk, Hit is a crossover. On defence Hit steals and Jump blocks. Phone buttons and the gamepad change their names while you play (gamepad: A shoot, X cross or steal, B leave).
- Take the ball on the ground to shoot around alone. It counts your best row.
- Losing to somebody makes them a little softer next time. Easy helps too.
- Everything you can change is in `data/hoops.json`. Code: `js/court.js` (the cage), `js/hoops.js` (the game), looks in `data/people.json` (`hoop_*`).

### Buying things
- **Nothing is charged until you press a button that says Buy** (or Pay, Rent, Tip) with the price on it. Quick purchases on the street open a small card first: "Buy · $15" or "Not now". While the police chase you there is no card, there is no time.
- **Barber:** try every hairstyle and beard on in the mirror for free. **Buy** pays, **OK** closes, and leaving without buying gives you your old hair back. Rocky's shop and the phone case shop work the same way.
- Words: `data/stores.json` "buy". Code: `buy` in `js/ui.js`, `act` in `js/game.js`.

### Cricket from the start
- The cricket ground is open from the first day, all year, with three bowlers. Code `cricket`.

### Drunk driving
- **Allowed.** The taxi still offers a ride home for $35, but **Drive anyway** is now the other button.
- The steering answers late and the car drifts. Slow driving is possible, fast driving ends in a ditch. It wears off more slowly behind the wheel.
- **A police car that sees you stops you, at any speed:** breath test, a $1,000 fine and six hours in the drunk tank. Then your cousin drives you back to the car. Driving off is a chase, as always. Other drivers can phone the police too, which is one star.
- Numbers and words: `data/clubs.json` "drive", `data/police.json` "stops". Code: `js/clubs.js`, `js/police.js`.

### Frosted Windows, the legal dispensaries
- **Three shops you can walk into:** Queen Street West downtown and Steeles Avenue in Brampton (both from Milestone 1), and Lawrence Avenue in Scarborough. Green leaf on the map, open 9 to 23. They can be robbed like any other store.
- **Joint $9, blunt $16, gummies $8, brownie $10.** Up to ten things in your pocket, used from the new **Pocket** app on the phone. The app shows up after the first purchase.
- **A joint or blunt works in seconds, outdoors only. Edibles do nothing for half a minute, then a lot.** The colours move, you walk slower, you get hungry fast, and you steer late. It never helps. Take too much and you wake up four hours later.
- Driving high gets the same taxi offer and the same police stop. Taking your pocket over the border costs you the pocket. Nothing can be used in a mission.
- Code `dispensary` (also `weed`, `edibles`, `joint`, `blunt`). Everything is in `data/high.json` and `js/high.js`.

### Getting busted
- **Your cousin bails you out and drives you.** Caught in Brampton: home. Caught anywhere else: back to the side of the road where it happened, with the car you were caught in at the curb, so nobody has to cross the map again. On a highway it is the nearest street. The drunk tank follows the same rule.
- Still lost: the bail, six hours, what you were carrying and your open Rydr orders. Caught in America without papers, you are still sent back to the Niagara police station.
- Words and numbers: `data/police.json` "ride". Code: `js/police.js` (`out`, `bring`).

### Known limits
- Buildings do not break. A shell or missile leaves a black mark on them and that is all.

## Milestone 9: Polish

Status: finished, waiting for feedback.

### New look
- **Black tee, gold chain, gold watch, white low-tops** instead of the overcoat (`data/clothing.json` "swag", `data/people.json` "pankaj_swag", `js/characters.js`). The kada stays on the right wrist. The watch and shoes are made-up brands with no logos. Cousin sends it at the start of summer (after Mission 21), and Missions 32, 33 and the roof ending use it. It is also for sale from the first day, for $900: Threadbare & Sons in Queen Centre, the clothes store on Yonge Street, and two shops in Eastgate Centre. Typing `swag` in the game gives it for free. It skips the line at every club and opens the high-roller room. It is a T-shirt: he shivers in it in winter. Saves that had the coat now have this.

### Speed
- A third to two thirds fewer triangles in most places. Roads are cut into tiles, crowds are only drawn where the camera looks, far people are simpler.
- On Automatic, the game first softens the picture in small steps before it drops a graphics preset, and goes back up when it can (`js/pace.js`, numbers in `data/settings.json`).

### Comfort (Settings, new "Comfort" tab, `js/ease.js`)
- **Gamepad and arrow keys work everywhere:** title screen, pause menu, settings, phone, map, shops, casino tables, puzzles, dancing, arcade, dates and fishing.
- **Show sounds as words:** "Siren", "Gunshot" and so on, with an arrow that shows where it comes from.
- **Bigger words and buttons** in three sizes, next to the subtitle sizes.
- **Tap instead of hold** for running, aiming, gas and the weapon wheel.
- **Left-handed buttons** on a phone.
- Colour-blind safe markers and less shaking and flashing were there already.

### Balance
- **A part that beats you gets softer** with every failed try (less damage, more time), on Easy and Normal. **After three failed tries you may skip the part**, play it again on Easy, or keep trying. It is also in the pause menu after nine minutes on the same part, so no bug can lock you in. A puzzle can be skipped after 50 seconds. Your pay stays the same (`js/help.js`, words and numbers in `data/settings.json`, "stuck").
- **Side jobs pay less than the missions of the same time:** early bonus missions, the first three street races, the last race and cocaine sales went down.

### Fixed
- **After BUSTED or WASTED in a mission, the black screen covered the Retry button.** The buttons worked if you clicked blind. This was wrong since Milestone 2.
- Station signs came out blank after visiting most of the subway and train stations.
- If a phone takes the graphics away while you are in another app, the game saves, says so, and carries on when they come back.
- Sound comes back after a phone call. Older phones can draw round corners. The queue puzzle survives turning the phone.
- **The ski hill up north (Chad Mountain and the Bait & Debate shop) is really open from Milestone 1.** It was meant to be, but the roadblock of the army base stood across the only road there until Mission 30. The roadblock now stands on the army's own road. Cousin's text about the hill comes 8 seconds after Mission 1.
- Seven traffic lights stood in the middle of a road (one on the way to the ski hill). All 531 now stand beside it.
- The codes `plazaone`, `yorkgate`, `eastgate` and `arena` never got to their place from a new game, and filled all three save slots. They work now.
- Small games name gamepad buttons (A, B, LB) when you play with a gamepad, not keys.
- The golf club sign no longer says "Closed until May" in summer.
- Reloading in the middle of Missions 29 or 30 no longer leaves you in the casino robe or the army uniform. Giving up in a costume gives you your own clothes back.

### Tested
- **The whole story from a new game to the end**, played by a test robot. When it is stuck for some seconds it is moved to its goal or helped through a puzzle or fight, so this shows that nothing blocks, crashes or loses the save, not that the difficulty is right. Phone size from Mission 1 to the credits, both endings watched in full. Desktop size: the same, from a new game to the end, and both endings watched in full. No errors from the game. The clothes bug above was found this way and fixed near the end; after the fix all 226 checkpoints and the costume missions were tested again, not the whole story.
- **All 226 mission checkpoints** can be started on their own. **All 71 codes** arrive, also from an empty browser. Saves from Milestones 1, 4, 5, 7 and 8 still load.
- **Fresh save** on desktop and phone size, with pictures checked: title, first steps, first mission, menus.
- **Random button mashing:** 39 runs, in the open world and inside missions. Nothing got stuck.
- **Gamepad (a pretend one):** driving, fishing, gym, ski run, skateboard, arcade, vault reels, cricket.
- **Ski hill from Milestone 1** and the **two tackle shops** on desktop and phone size.
- All texts spell-checked. All 531 traffic lights stand beside the road.

### Known limits
- Tested only in Chromium, on a computer without a graphics card. Not in Safari or Firefox, not on a real phone, not with a real gamepad (a pretend one was used).
- Nobody has listened to the sound. The levels were measured: nothing is too loud or distorted.
- Difficulty is still a guess until people play. The skip button is the safety net.

### Left out of the brief
- Taking cocaine or crack yourself, addiction and the recovery story (section H). Alcohol works, and so does legal cannabis now (see the top).
- The LCB-No back room and safe, tire repair, weekly raids on the army base, and being recognised in a store you robbed twice.

## Added after Milestone 8, on request

Status: finished, waiting for feedback.

- **No stars for stealing a plane or a helicopter.**
- **Your body changes** (`js/body.js`, `data/body.json`). Food fills you up, and hours, running and fighting empty you. Eat on a full stomach and you gain weight; stay empty and you lose it. There are seven sizes, from Skin and bones to Extra large, and each one shows on the body, changes your running, punches and stamina, and gets you a message from Mom or Cousin. The phone has a page for it. Codes: `skinny`, `bulk`, `jacked`.
- **Two gyms** (`js/gym.js`, `data/gym.json`): Iron Paratha on Queen Street in Brampton and The Sweat Lease on King Street. $15 a day, or $89 once for both. Treadmill (left, right, left, right), dumbbells and bench press (press on the green), and a ring with three partners in each gym. Strength makes your arms bigger, your punches harder and your frame wider. No police and no knockouts in the ring. Codes: `gym`, `gymtoronto`.
- **Mog-offs** (`js/mog.js`, `data/mog.json`): on King Street, from 8 p.m. to 3 a.m. only. By day there is a sign. Five looksmaxxers wait there, one after another. The street makes a circle around you. Win by posing (your jaw, frame, eyes and clothes come from your weight, your strength, the face audit, your health and what you wear) or win with your fists. No police. When you win, a woman from the crowd walks over, and for the rest of the night she walks and drives with you and takes a selfie. Bianca, who runs a hair salon, also gives you her number, and can be called for dates from the next day. Code: `mogoff`.
- **Vaanga Vaanga** (`js/vaanga.js`, `data/vaanga.json`): a Tamil restaurant beside the Scarborough subway station. Masala dosa, kothu roti, mutton rolls and filter coffee. Order at the counter or sit down, and what you ordered lands on your table. Scarborough opens at Mission 20; the code `dosa` takes you there in a second game. The signs are in Tamil and English, or only in English on a device without Tamil letters.
- **Chad Mountain** (`js/peak.js`, `js/resort.js`, `js/chad.js`, `data/chad.json`): a ski resort north of the map, at the end of Chad Mountain Road. Cousin sends a text soon after the first mission and the mountain goes on the map. The lift pass is $10 a day and includes skis or a snowboard. Three hills: Starter Home (green, 3 jumps), Fixed Rate (blue, 6 jumps) and Variable Rate (black diamond, 8 big jumps). Hold Jump to crouch, let go on the edge, then spin, flip and grab. Tricks build a chain, landings pay it out, and there are loonies in the air, medals, a high score board and an Again! button that skips the line. In winter and spring it is snow. **In summer the lift takes a dirt bike up** and the trail, The Reno, is open: tables, gaps, whoops and banked corners. Codes: `chad` (or `ski`, `snowboard`) and `motocross` (summer, in a second game). Cars stop at the foot of the hill. You can walk on it, and ski patrol brings you down.
- **Gone Fishing** (`js/fishing.js`, `js/tussle.js`, `js/fish.js`, `data/fishing.json`): fish from the shore, from the docks and from a boat on Lake Ontario, and on the Niagara River from Mission 26. Cast, wait, set the hook, then fight: reel when the fish is tired, give line when it runs, lean against it. 24 kinds of fish, each with its own seasons, waters and bait. **Winter and spring:** pike, brown trout, rainbow trout, suckers, carp, perch and a rare muskie in the lake; redhorse, trout, muskie, massive muskie and sturgeon in the river. **Summer** adds bass, sunfish, bluegill, pumpkinseed, crappie, walleye, bullhead, catfish and monster catfish. Chinook are rare from shore and common in the middle of the lake, with trout and Atlantic salmon. A Chinook is the hardest fight in the game, and it can pull a small boat. Bait follows the player's list, checked against fishing guides: worms for bass, sunfish, perch, bullhead and suckers, corn for carp, stink bait for channel catfish, lures for most of the rest. The phone keeps a page of what you caught.
- **Two sportsman shops** (`js/tackle.js`, `data/tackle.json`): **Bait & Debate** on Chad Mountain Road, with an outdoor rifle range beside it, and **The Reel Estate** by the river in Niagara (from Mission 26). Rods, line, live bait, lures, floats and gear, a scale that pays for your fish, and a gun counter that asks for your licence and sells only the hunting rifle and the shotgun. For pistols and everything bigger you need the illegal dealers (gun icon on the map). Codes: `fishing`, `tackle`, `niagarafish`, `salmon`.
- **Hospitals** no longer take your weapons or your money. Only the Buffalo hospital sends a bill ($2,000, half with Simran's help). You still keep your weapons there. Being arrested is unchanged.
- **Two skate parks** (`js/skatepark.js`, `js/skate.js`, `data/skate.json`): **Bail Court** by the water downtown and **Deck Permit** in Brampton. Skateboards and scooters lie around; walk up and take one. Ollies, flips, tailwhips, grabs, spins, grinds, manuals and ramp airs join into combos. Collect the letters S-T-A-T-U-S, or start a two-minute run for a medal, cash and a place on the board. Falling costs you the combo and some dignity, never health. The boards stay at the park. Codes: `skate`, `skatebrampton`.

Known limits: a full circle on King Street is heavy for a slow computer without a graphics card. The Chad Mountain runs were played by a test robot, not by hand on a real phone or gamepad, so the feel of the jumps still needs a human. Fishing and skating were played with real keys on a computer and real touches on a phone-size screen, but not on a real phone or with a gamepad. Boats open in spring, so the middle of the lake cannot be fished in winter except with the code `salmon`. You cannot ride a board out of the park. The scooter and board tricks share one set of controls.

## Milestone 8: new streets, new enemies

Status: finished, waiting for feedback. New things are spread over the whole game, from Milestone 1 to the last. Polish moved to Milestone 9.

### New places
- **Chinatown** on Spadina Avenue: a gate, lanterns, a market, a bakery, and Moon Gate, where you can sit down and eat.
- **The Village** on Church Street: rainbow crosswalks, flags, a cafe, The Spare Room bar with trivia, and Sequin Court with a drag show at night.
- **Three more clubs** on King Street: Heat Advisory, Cold Storage (after Mission 7) and The Landlord (after Mission 14). Each has its own music, look, dress code and prices.
- **Yonge and Dundas:** giant screens, the square, dancers, a drummer, a juggler and more, and people who preach conspiracy theories.
- **Casa Loma:** a castle on Spadina you can go into, with a hall, a library, a secret tunnel, a wedding and a tower.
- **Rake House in Oakville:** a gate made of rakes, driveway, pool, studio and half a basketball court. The gate opens after Mission 12. The living room opens after the mission "Rake's Chain".
- **Jane and Finch,** at the west end of Finch Avenue: two towers, a plaza with a patty shop, a court, and the grey house with four rooms. After "Rake's Chain" it is a community kitchen.
- **Sudsy's Coin Laundry in Hamilton,** with a room behind the dryer, and **Villa Fontana in Vaughan,** a banquet hall.
- **Steve's Sky School at Pearson,** a parachute school with one teacher.

### Crowds
`js/throng.js` draws a few hundred people in a few batches. The nearest ones are real people you can bump, scare or shoot. A gunshot clears the street. Phones show fewer people. Four places are packed: **King Street at night, Yonge and Dundas, the Niagara Falls lookout with Honeymoon Hill, and Wonderland North** (when it is open, with rope lineups at every ride, giant plush prizes, balloons and funnel cake).
- **The Stacys** run bottle service in every club. Women in cocktail dresses and sleazy men who "know the owner" stand outside.
- **Looksmaxxers and influencers** on King Street and around downtown (`js/crowd.js`, `data/crowd.json`).

### New systems
- **Gunshots and police** (`js/heard.js`, `shots` in `data/police.json`): if nobody hears it, nothing happens. If people hear it, some of them phone, and how many depends on the area. One call sends one car to look around. They only chase you if they see you. Three calls in 75 seconds, shooting in front of police, or hitting somebody still means a chase.
- **Planes at Pearson:** a prop plane, a stunt plane and a cargo plane, and a real runway. With your wings you can rent or steal. Without them you can only steal. Stealing any plane or helicopter gives no stars. You can fly over places the story has not opened, but not land there.
- **Parachutes** (`js/chute.js`, `data/chute.json`): every plane and helicopter carries one. Get out above 22 metres and you fall. Steer the fall, dive, open it, turn, and slow down just before the ground. It opens by itself if you forget. Seven painted targets pay $200 to $1,500, once a day each. Steve sells jumps for $150, or $350 above a target. The third jump gives you your own parachute.
- **Jetpack** (`js/jetpack.js`): type `jetpack`. Hold Jump to rise, Duck to come down, Run for speed. Guns work in the air. Type it again to take it off.
- **Gun dealers** have their own icon and filter on the map. Nine new ones, each with a cover story.
- **Blood** when somebody is shot, asked for by the player. It is cartoon red, it fades, and Settings can switch it off. This replaces the "no blood" line in the brief.

### Four extra story missions
They do not change the numbers of the 33 old ones. Each has its own yellow mark, checkpoints, a row in the phone and a code. `js/extra.js`, `data/extra.json`.

| Mission | Opens after | Where | Code |
|---|---|---|---|
| Rake's Chain | Mission 12 | Oakville, then Jane and Finch | `rakeschain` |
| Wrong Platform | Mission 14, until Mission 17 (then as a memory in the phone) | Beside the WENT line | `wrongplatform` |
| Bad Chemistry | Mission 23 | Hamilton | `badchemistry` |
| Family Meeting | Mission 29 | Vaughan | `familymeeting` |

- After "Bad Chemistry" the laundry is yours and pays every day.
- In "Family Meeting" you pay (a lot now, 5% of your cash every week, at least and at most a fixed amount) or fight. If you fight, the nephews come back four times, then Mrs. Fontana calls it even.

### Codes
- Places: `chinatown`, `dumplings`, `village`, `dragshow`, `heat`, `coldstorage`, `landlord`, `kingstreet`, `yongedundas`, `casaloma`, `rakehouse`, `janefinch`, `laundry`, `villafontana`, `falls`, `planes`, `parachute`.
- `milestone8` now starts after the story with three extra stories waiting on the map. `milestone9` has everything done, and $2,000,000.
- Easier cheat words: `allguns` does the same as `naan`, `ammo` the same as `brampton`.

### Fixed on the way
- **A save could load to a blue screen.** If the next step after a checkpoint opened a window (the casino vault in Mission 29, the last choice in Mission 33), the loading curtain never went up. It has been wrong since Milestone 6. Games stuck there load again. `begin` in `js/game.js` now lifts the curtain first.
- **"Bad Chemistry" could hang at the truck stop** when a biker was stuck behind something. Stuck bikers now fall off.
- In "Rake's Chain" the spare car now faces the gate.
- On small screens the lesson box no longer covers messages or the radio card.

### How it was tested
- The 33 missions were played from a new game to the end on desktop and on phone size, by a script that drives, walks and shoots. When it was stuck for some seconds it was helped: moved closer to the goal. Both endings were watched on phone size, and one on desktop.
- The four extra missions were each played from the first step to the last in one go, on both sizes (Family Meeting both ways: paying and fighting).
- A save was loaded at every one of the 226 checkpoints.
- Saves written by the real Milestone 7 version load and go on.
- All new codes, all three planes on phone size, parachutes from all eight aircraft, the shops in Chinatown and The Village.
- No console errors at the end of any of these.

### Known limits
- Tested only on a computer without a graphics card. The crowds draw slowly there, so the real speed on a phone or laptop is not known. If a street is slow, lower the picture quality in Settings.
- No real phone, no Safari and no real gamepad. The gamepad code for the jetpack, planes and parachutes is written but untested.
- Tests have no sound, so nobody has listened to the new club music, drums and violin.
- While the jetpack or a plane passes over a closed area you can look, but you cannot land there.

### Left out on purpose
- Character voices, background noise and the fall season (your rules).
- Haryana: driving rickshaw passengers for money, cricket there, a mission there, a second town.
- The mansion has one room you can enter. The studio and the pool are outside.

### Where things are
`js/extra.js` (the four stories), `js/rake.js`, `js/rails.js` (train ride), `js/lab.js`, `js/family.js`, `js/chute.js`, `js/airport.js`, `js/jetpack.js`, `js/heard.js`, `js/throng.js`, `js/dundas.js`, `js/lookout.js`, `js/castle.js`, `js/dealers.js`, `js/quarters.js`. Words and numbers are in files with the same names in `data/`.

## Milestone 7: city life

Status: finished. After the story, or in between missions, there is a city to waste money in.

### What is new
- **Wonderland North in Vaughan** (after Mission 7, spring and summer, closed in winter): two big coasters, a drop tower, swings, spinning cups, a wheel and a log flume. You sit in every one, with several views and a "Hands up" button. Carnival games with prizes, food, a day wristband.
- **Malls you can walk into:** Flower City Centre (Brampton, gold and wedding wear), Plaza One (Mississauga, food), Yorkgate (North York, luxury), Eastgate Centre (Scarborough, sneakers), next to Queen Centre.
- **Nightclubs:** The Vault on King Street and Falls After Dark in Niagara, 10 pm to 3 am. The bouncer judges your clothes. Dancing is a small arrow game. Bottle service from $500 to $50,000, with a bill at the end. Drinks never help, and there is always a taxi home.
- **The King Street loft and The Vault** can be bought for $600,000 after Mission 29. The club pays you every day.
- **Dating:** Simran, Alexis, Dani and Maya. Three rounds of talking, five places to go, and each of them helps you in a different way.
- **Betting and basketball:** BetNorth on the phone (in-game money only, the house wins in the end). Talons home games at Bank Arena, a half-time shooting contest, and selling tickets on the sidewalk.
- **Ripplez Aquarium** with a shark tunnel and an octopus who tips games. **The 6 Tower** now has a turning restaurant, the edge walk, and a jump with a rented parachute (two stars).
- **Rides on the Rydr app:** seven kinds of passenger, with rewards at 10, 25, 50 and 100 rides.
- **The King streetcar:** wave at it, tap your card, sneak in at the back, or take the controls. Look out of the front window and get off where you like.
- **Cricket, all year, from the start:** the Brampton ground near your house has a game from 9 am to 9 pm in every season. Six balls against one of three bowlers. In winter everybody is in a parka. Your cousin texts you about it after Mission 1. Code: `cricket`, works in a new game.
- **Summer** (from Mission 22): Eastside Beach with volleyball, sunbathing, sandcastles and a $9 scoop. Patios on the harbour, on Yonge Street and in Port Nap. The Taste of Everything festival with a samosa contest. The Big Feather Parade on Queens Quay from noon to 8, which you can join.
- **21 bonus missions** in the phone under Side jobs: Rush Hour, Last Train, Off the Rails, Union Station Drop, Harbour Run, Chopper Down, Falls Dare, Under the Radar, Air Rocky, Gardiner Wheelie Run, Lane Splitter, Vineyard Scramble, Biker Bar, The Books, Last Call, Grand Opening, Something Fishy, Smash and Grab, The Kit, Last Call Run, Carry-On.
- **Eight cheat words** in the Codes box: `brampton` (ammo), `haryana` (you cannot be wasted), `dosa` ($100,000), `naan` (every weapon), `chai` (no police), `doubledouble` (speed), `snowday` (snow) and `401` (empty roads). The ones that stay on turn off when you leave the game.

### Codes for places
`wonderland`, `flowermall`, `plazaone`, `yorkgate`, `eastgate`, `vault`, `afterdark`, `aquarium`, `arena`, `beach`, `parade`, `festival`, `cricket`, `patio`. The summer ones and `afterdark` need a game that has reached that part. They offer to start one if yours has not.

`milestone8` starts after the story with everything open: the loft, the club, real papers, wings and $1,500,000.

### Fixed on the way
- **Mission 31 could not be finished.** The game crashed when the soup truck arrived, so the story stopped there. It has been wrong since Milestone 6. A game that got stuck there goes on from its checkpoint.
- Mission 18 has a second checkpoint, after the million views.
- Missions 18, 25 and 31: the hardest step gets a little easier every time you lose it.

### Known limits
- Two scripted players went through the whole story on one save each, one at desktop size and one at phone size: all 33 missions, with one ending each. When they got stuck, a helper moved them to the goal, cleared the police or gave them a rifle (Missions 31 and 33). So this shows that nothing blocks the story. It does not show that every drive and fight is a fair one.
- Not yet played by a person, on a real phone, in Safari or with a real gamepad.
- Saves written by the Milestone 6 version were loaded in this one, before, between and in the middle of missions. Nothing was lost.
- Difficulty and prices are guesses until people play. The parts to watch: the third bowler in cricket, the samosa contest, and how fast the club pays back its price.
- On a slow computer the timing games (dancing, cricket, volleyball) are harder, because the picture updates less often. The game corrects for some of that.
- On/off cheats are not kept in the save.

### Left out of this milestone
- Taking drugs yourself, addiction and the recovery story from section H of the brief. Alcohol works. Nothing else can be used by the player.
- BetNorth advertises on the radio and the phone, not on billboards. The two sheets that hold every sign in the city are full.
- Tire repair, the LCB-No back room and safe, and weekly raids on the army base.

### How it is put together
The park is `js/wonderland.js` and `js/rides.js`, the malls `js/malls.js`, clubs `js/clubs.js`, the loft `js/loft.js`, dates `js/dating.js`, betting and basketball `js/sports.js`, the aquarium and the tower extras `js/sights.js`, rides on the app `js/fares.js`, the streetcar `js/tram.js`, summer `js/summer.js` and `js/cricket.js`, bonus missions `js/bonus.js`, cheats `js/cheats.js`. Every word and price is in the file with the same name in `data/`.

## Milestone 6: Niagara and Buffalo

Status: finished. The whole story can be played, from the airport to either ending. (Until the fix noted under Milestone 7, Mission 31 crashed at its end.)

### What is new
- **The seasons** are winter (Missions 1 to 6), spring (7 to 21) and summer (22 to the end). There is no fall. Old saves that were in fall wake up in summer.
- **Niagara Falls** opens at Mission 26: the big Falls, a train stop on the WENT line, the casino, the Rainbow Bridge and Honeymoon Hill.
- **Lucky Rapids casino:** slots, roulette, blackjack, poker, baccarat, craps, video poker and a money wheel. In-game money only. The odds are the real ones, so the house wins in the end.
- **Honeymoon Hill:** haunted houses and museums you walk into, a mirror maze, a wheel and other rides you sit on, fairground games and photo spots.
- **The border:** you need a US visa to enter the United States (see "The US border: visa only"). **Real papers** come from the Institute in Brampton and the Ministry: three small exams, a form, $1,365 and three days.
- **The other side:** Niagara Falls NY, the I-190 and Buffalo, with miles, American police and wing places.
- **Aircraft:** a flight school on the Toronto island, planes, helicopters, a parachute, and Loonie Air flights to Buffalo.
- **A Niagara motel** to sleep in.
- **Missions 27 to 33:** Border Run, The Buffalo Contact, Lucky Rapids, Surplus, QEW Convoy, Penthouse, King of King West. All have checkpoints and can be replayed.
- **Two endings** at the top of Dhillon Tower: take the throne, or fly home. Then credits with your own numbers, and the city stays open. Replay Mission 33 to see the other one.
- **A secret third ending** for people who find all 50 lost student cards.
- **Your roof:** after the story, ride up Dhillon Tower any time. The gold helicopter is on the pad.

### Codes for places
`casino`, `niagara`, `hill`, `border`, `papers` (real papers at once), `fly` (wings, two planes and a helicopter), `loonieair`.

### Known limits
- Tested in Chromium at desktop and phone size, by scripted players that steer through the game's own controls. The missions were played in overlapping parts, not in one sitting. Not yet played by a person, on a real phone, in Safari or with a real gamepad.
- Difficulty is a guess until people play it. The parts to watch: the roof of the soup truck in Mission 31, the fights in the penthouse in Mission 32, and the gold helicopter in Mission 33.
- Your own `data/weapons.json` has one small change: the Diwali rockets are marked for summer, because there is no fall.

### How it is put together
Missions 27 to 33 use steps from `js/act4.js`, `js/north.js`, `js/roof.js` and `js/finale.js`. Endings, credits and the graduation are in `js/finale.js` with every word in `data/finale.json`. The casino is `js/casino.js`, the border `js/border.js`, the hill `js/fun.js`, `js/rides.js` and `js/arcade.js`, the papers `js/papers.js`, aircraft `js/air.js`.

## Milestone 5: the road south

Status: finished.

### What is new
- **Summer** starts here, at Mission 22. (It was first built as fall. There is no fall in the game any more: winter, spring, then summer to the end.)
- **The QEW** from Downtown to Niagara, with a high bridge at Hamilton. **Burlington** opens at Mission 22, **Hamilton** at Mission 23, **St. Catharines** at Mission 24, a small **Niagara Falls** at Mission 26.
- **Missions 22 to 26:** Big Rig, Steel and Smoke, Grape Escape, Royalty Check, Into the Mist. All have checkpoints and can be replayed. Mission 24 has three endings: burn the barns, take the wine, or own half. The owner's half pays every day at the barn door.
- **Boats:** jet ski, speedboat, fishing boat and tour boat at three marinas and in Niagara. You can swim, briefly.
- **Bikes:** dirt bike, sport bike, gas scooter and police motorcycle, with wheelies and a helmet.
- **Train stops** at Mississauga, Oakville, Burlington and Hamilton. Each opens with its town.
- **Eight street races** on the 401, the Gardiner, the DVP, the QEW and around Hamilton. Look for the checkered marks on the map. Bring any car or motorbike. First place pays the prize, second gives your entry back.
- **Taking over corners** (after Mission 21): knock out everyone on a crew's corner, say it is yours, and hold it against two waves. It pays $350 a day in a jar you collect, your own people stand there, and sometimes the crew wants it back. Two new crews: the Night Shift in Hamilton and Bitter Grapes in St. Catharines.
- **Selling on the street** (after Mission 15): the Trunk Guy sells bags. Buyers walk up if you stand still. Others ignore you, phone the police after five seconds, or are the police. Selling a lot in one area makes it hot, shown red on the map, and it cools over days. Fentanyl is not on the list and never will be.
- **Lost and Found**, the seller at the Hamilton docks (after Mission 23, 8 pm to 4 am), and a **Diwali stall** with rockets in the Driving School plaza in Brampton.
- **Prince Raja's cheque:** $1,500 every week after Mission 25.

### Known limits
- Tested in Chromium at desktop, phone and phone-sideways size, by scripted players that steer through the game's own controls. Not yet played by a person, on a real phone, in Safari or with a real gamepad.
- Difficulty is a guess until people play it. The parts to watch: catching the gold car in Mission 25, the patrol lights in Mission 26, and whether the race rivals are fast enough for you.
- The Niagara boat dock sits on the river, as the detailed Niagara map shows, not where the big map's number is.
- `service_rifle` and `sniper_rifle` had no price in `data/weapons.json`. They now cost $6,500 and $8,000 before the dock's markup.

### Left out of this milestone
- Vaughan and its amusement park, and the inside of the other malls (Milestone 7).
- Riding the streetcar, tire repair, the LCB-No back room and safe.

### How it is put together
Missions 22 to 26 use steps from `js/act3.js`. Races, corners, street sales and the weekly money are in `js/streets.js`, with every road, price and joke in `data/streets.json`. The new towns are in `js/south.js`, boats in `js/boats.js`, bikes in `js/bikes.js`.

## Added on request: trains, Queen Centre and The 6 Tower

All of this is open from the start of the game, as soon as Mission 1 is done. It was planned for later milestones.

- **WENT train** between Brampton station (Main Street) and Union. $9, or step over the gate and hope the inspector is asleep. It really arrives, waits and leaves. The ride takes about 40 seconds with the scenery going past, or sleep through it.
- **The subway (TTS)** with nine stops. $3.35. The ride itself is a quick cut. Stops in areas that are still closed say which mission opens them.
- **Transit map** in the phone, at the stations and in Union.
- **Queen Centre** (downtown, Queen Street): clothes, a barber (haircut and beard, kept in every outfit), a jeweller, a phone shop (case colours, headphones), an arcade with a small game called STATUS '87, a food court with a free sample, a fountain, and a guard on two wheels. Hit people there and you are out until tomorrow.
- **The 6 Tower**: a lift to an open deck 176 metres up, a glass ledge, four telescopes, a few visitors. First ride free, then $15. It puts downtown on your map. The view is the real city, not a picture.
- Trains, the mall and the tower are closed while you are in a mission or wanted by the police.

| Code | What it does |
|---|---|
| `gotrain` or `train` | Free pass for every train and subway, and takes you to Brampton station |
| `ttc` or `subway` | The same pass, and takes you to St George station |
| `union` | Takes you to Union |
| `queencentre` or `mall` | Takes you to Queen Centre |
| `airport` | Takes you to the doors of Pearson Airport |
| `visa` | Gives you a US visa |
| `sonipat` | Takes you to the Beta Airways ticket kiosk, with the story far enough for the flight to Haryana |
| `cntower` or `tower` | Takes you to The 6 Tower |

These use your last game. During a mission they offer to leave it. During Mission 1, which cannot be left, they offer a second game in an empty slot.

Left out: the Niagara train stop (Milestone 6), riding the streetcar, a subway carriage you can walk in, the tower's edge walk, restaurant and base jump, and the inside of the other malls (Milestone 7).

Files: `js/train.js`, `js/transit.js`, `js/mall.js`, `js/tower.js`, with words and prices in `data/transit.json`, `data/malls.json`, `data/tower.json`.

## Milestone 4: Act 2, part 2

Status: finished.

### What is new
- **Missions 15 to 21:** Drive-Thru Rush, Landlord Special, Flower City, Viral or Die, Release Party, Scarborough Welcome, Processing Times May Vary. All have checkpoints and can be replayed from the phone. Mission 15 asks who keeps the till money, Mission 21 asks how you get in and who gets approved, and people remember.
- **Scarborough** (opens at Mission 20) with towers, plazas, bungalows and the Ministry line, and **the rest of Caledon** with farms and a tiger pen. The Ministry of Status is a room of its own, with three small puzzles: the queue, the stamps and the printer.
- **Property:** the Mortgage Drive house in Brampton (after Mission 16) and the Harbourfront condo (after Mission 20). Pay it all or 20% down. The house has a basement to rent: fairly, or not. Miss three payments and the bank changes the locks. Two parking spots remember your cars. Flower City sometimes comes to the door. Ree's safehouse in Scarborough has a bed for you.
- **Your cousin stops answering** after Mission 17. Bunty's hatchback takes over, and Bunty brings it when you call.
- **Rocky's custom shop** at his garage (after Mission 19): paint, spoiler, engine, tires, bumpers, neon, horns. It works on any car. Bunty's hatchback and cars in your driveway keep it.
- **Odd jobs** on the phone (after Mission 19): five from Rocky, once a day each. A tiger, a rich car, three fake Rockys, a cake that is his head, more views.
- **Bars FM** starts after Mission 19. **The dhol** from Mission 19 is a weapon.
- **Van Man** (after Mission 20) sells weapons in Scarborough, on a different street each day. Now and then the man near the van is a police officer.
- **A drone** (after Mission 21, $2,500 at the gun sellers): fly it for 45 seconds and it puts everyone who dislikes you on the small map.
- **Car wash** at three gas stations. It takes off the police if they are not looking.
- **The Last Bus Crew** in Scarborough. Flower City is angry for good after Mission 17, on three corners.
- **The conveyor belt** at The Beer Depot is not a ride.
- **Police escapes in missions** can be won by hiding or by outrunning them.

### Milestone codes
Open **Codes** on the title screen or in the pause menu and type one. It starts in an empty save slot, or asks which one to replace.

| Code | Starts at |
|---|---|
| `milestone1` | A new game, from the airport |
| `milestone2` | Mission 3, with Missions 1 and 2 done and $556 |
| `milestone3` | Mission 7, with Missions 1 to 6 done and $1,864 |
| `milestone4` | Mission 15, with Missions 1 to 14 done and $16,070 |
| `milestone5` | Mission 22, in summer, with Missions 1 to 21 done and $66,070 |
| `milestone6` | Mission 27, with Missions 1 to 26 done and $171,070 |
| `milestone7` | After the story: all 33 missions done, $791,070, a gold chain and a gold helicopter |
| `milestone8` | The same, with the loft, the club, real papers, wings and $1,500,000. Three of the extra stories are still to play |
| `milestone9` | Everything done, all six extra stories too, and $2,000,000 |

The codes live in `data/codes.json`. When a milestone is finished, add the next code there and raise `built`. The eight cheat words go in the same box.

### Known limits
- Tested in Chromium at desktop, phone and phone-sideways size, by scripted players that steer through the game's own controls. Not yet played by a person, on a real phone, in Safari or with a real gamepad.
- Difficulty is a guess until people play it. The parts to watch: the escape in Mission 17, the million views in Mission 18, the three waves in Mission 20 and the way out in Mission 21.
- Computer drivers sometimes bunch up at busy lights, and on the 401 on purpose.
- Flower City's visits to your house only happen while the game runs with a tenant in the basement.
- The city's signs are on two sheets.

### Left out of this milestone
- Vaughan. Inside the malls. (Street sales, races, crew areas and bikes came with Milestone 5.)
- From Milestone 2: the LCB-No back room and safe, tire repair, being known at a store you robbed twice.

### How it is put together
Missions 15 to 21 use steps from `js/act2b.js` (robbers, landlord, chase, views, waves) and `js/ministry.js` (the Ministry and its puzzles, words in `data/ministry.json`). Places you own are in `js/property.js` and `data/properties.json`. What the story opens up is in `js/unlocks.js` and `data/unlocks.json`, Rocky's jobs in `data/odd.json`. New buildings are in `js/scarborough.js`, new rooms in `js/sets3.js`.

## Milestone 3: Act 2, part 1

Status: finished.

### What is new
- **Spring:** Mission 7 ends winter. Snow melts to patches, rain, puddles, potholes, closed lanes with barrels you can knock over. Pankaj gets a new look and a new name, PJ.
- **Missions 7 to 14:** The Announcement, Cash Only, Exposure, Plaza Politics, Sangeet Heist, 401 Express, Truce or Consequences, Ghostwriter. All have checkpoints and can be replayed from the phone.
- **New places:** Mississauga (opens at Mission 8), North York (Mission 10), and Prince Raja's mansion in Caledon (Mission 14). Four new rooms: Rocky's garage studio, the banquet hall, parking level B2, the inside of the mansion.
- **New things to do in missions:** strip cars against the clock, be boring at a police check, take pictures, carry speakers while a DJ is not looking, get chased by an uncle, fight from behind cars, sneak past guards and toss a loonie to distract them.
- **Your cousin's Rydr account:** yours is closed. His rating starts at 4.88, and he texts you if it drops under 4.5.
- **Crews:** Northside in North York and Flower City in Brampton stand on their corners. What they think of you changes with what you do. If a crew is angry it will chase you off. Their areas are shaded on the map.
- **Second Chance Auto:** sell any stolen car in the middle bay. Dolly has a list of twenty special cars to find for more money.
- **Two sellers:** the Trunk Guy at Permit Road parking after 10 pm (from Mission 13), and the mop closet at Second Chance Auto (from Mission 8, closed every fifth day).
- **Phone:** Ree (sealed boxes to deliver) and Rocky (raps at you) are in Contacts.
- **Radio:** new spring lines and news about the missions, as text only.
- **Leave the mission** is now a button in the pause menu. The mission waits for you.
- Cars you walk away from are towed once you are far away. The newest three stay.
- If a mission car is wrecked, the next one is a little tougher. Each retry after a wreck or an arrest also starts with one police star fewer (never below one). Police bullets now hurt mission cars less, as crashes already did.

### Known limits
- Tested in Chromium at desktop, phone and phone-sideways size, by scripted players that steer through the game's own controls. Not yet played by a person, on a real phone, in Safari or with a real gamepad.
- Difficulty is a guess until people play it. In Mission 14 the way out of the mansion is the part to watch, then the police in Missions 8 and 12.
- Computer drivers sometimes bunch up at busy lights, and on the 401 on purpose.
- The malls have signs but you cannot go inside yet.

### Left out of this milestone
- Selling things on the street, street races and taking over crew areas. The crews and their reputation are ready for them.
- Inside the malls. Dirt bikes and sport bikes. The rest of Caledon, and Vaughan.
- From Milestone 2: gas scooter and police motorcycle, the LCB-No back room and safe, tire repair and the car wash, being known at a store you robbed twice.

### How the missions are written
Each mission is a list of steps in `data/missions.json`. `js/missions.js` holds the basic steps, `js/verbs.js` those of Act 1 and `js/act2.js` those of Act 2 (strip, spot, photos, heist, baraat, tail, sneak, take). `"when": ["m04", "buy"]` makes a step belong to one side of a choice. `"sets"` on a mission changes the save when it is passed, such as the season. Crews, sellers, the list of twenty cars and the account rules are in `data/crews.json`.

## Milestone 2: trouble

Status: finished.

### What is new
- **Missions 3 to 6:** Tuition Due, Guaranteed Pass (buy a fake licence or drive the real test), Bike Gone, Borrowed Not Stolen. All of them have checkpoints, and you can replay them from the phone.
- **New places:** the York plaza and Oakville, with gates that open at Missions 5 and 6. Corner stores, gas stations, the college, DriveCheck, the farm store.
- **Fighting:** fists, kicks, blocks, thrown and swung things, guns with aim help, knockdowns. (Blood for gunshots came in Milestone 8.) Weapon wheel, a chest at home for the rest.
- **Police:** one to five stars, witnesses, patrols, foot and car chases, hiding places, masks, traffic stops, a helicopter at five stars. BUSTED means jail, then your cousin drives you (see "Getting busted" at the top). WASTED goes to the hospital. In a mission you can retry or give up.
- **Shops and food:** restaurants, drive-thru, Northern Outfitters coats, real gun licence test, stores you can walk into and rob.
- **People:** Priya (a good delivery zone once a day), Uncle Bobby (boxes to deliver, fake gun licence), Mom's parcel at home after Mission 3 (a belan and three jars of achaar that heal you).
- **Radio:** four stations of original music. The hosts, ads and news are text on screen only.
- **Snowstorms** are thicker, and food cools faster in them.

### Extra keys
Left click or F: hit, fire, throw. Right click or V: block, aim. Hold Tab: weapon wheel. Q: last weapon. R: reload. T: radio. Z: mask. X: achaar. On a phone there are buttons for each.

### Known limits
- Tested in Chromium at desktop, phone and phone-sideways size, by scripted players that steer through the game's own controls. Not yet played by a person, on a real phone, in Safari or with a real gamepad.
- Difficulty is a guess until people play it. The Mission 6 chase and the police are the parts to watch. Officers now need 2.6 seconds at a car door, and each retry of a mission makes them a little slower (`officer` in `data/police.json`, `mercy` in `js/police.js`).
- Computer drivers sometimes bunch up at busy lights.
- Priya, Bobby and the crew speak in subtitles only, on purpose.

### Left out of this milestone
- Gas scooter and police motorcycle.
- The LCB-No back room and safe, and carrying bottles out.
- Tire repair and the car wash at gas stations.
- Being known at a corner store after you rob it more than once.

### How the missions are written
Each mission is a list of steps in `data/missions.json`. `js/missions.js` holds the basic steps, `js/verbs.js` the newer ones: choice, bill, fight, flee, steal, chase, exam, park, brick, kick. `"when": ["m04", "buy"]` makes a step belong to one side of a choice.

## Milestone 1: vertical slice

Status: finished.

### How to play it
Run `python3 -m http.server 8000` in this folder, then open http://localhost:8000.

### What works
- **Start to finish:** content warning, title, skippable intro, Mission 1 (Welcome to Canada), Mission 2 (Five Stars Only), then free play.
- **City:** Pearson, a small Brampton and Downtown, joined by the 401, the 410, the DVP and the Gardiner. Districts load as you get near.
- **On foot:** walk, run, jump, vault, climb, crouch, crawl. **Driving:** cars and the e-bike, handbrake, damage, horn.
- **Life:** traffic with lights and lanes, parked cars, a streetcar, pedestrians who talk and jump out of the way, day and night, snow and snowstorms.
- **Rydr Eats:** up to three orders at once, heat bars, notes, tips, star ratings, double pay in storms.
- **Phone:** Rydr, map, messages, contacts, missions with replay, camera, photos, statistics, settings.
- **Maps:** round minimap, yellow route on the road, full map with clouds, locked districts, filters and a purple pin.
- **Home:** sleep, save, change clothes.
- **Saves:** three slots, autosave, mission checkpoints, export and import codes, a version number in every save.
- **Controls:** keyboard with changeable keys, mouse, touch, gamepad.
- **Comfort:** subtitle size, colour-blind safe markers, less shaking, tap to run, three difficulty levels, three graphics levels.
- **Talking:** silent on purpose, with subtitles, speech bubbles and moving mouths. Every line has an ID, so a real recording can be added later.

### Decisions after feedback
- **No background hiss.** The wind, rain, road, city and room noise loops, and the plane's in the opening, were removed because they sounded like white noise. Do not bring them back. What you hear is music, your engine and short effects.
- **No cartoon babble.** It was built as section 6 of the brief describes, then removed because it sounded bad. Do not bring it back, including for radio DJs and new characters. A line without a recording stays silent.

### Adding a real voice clip
Save it as `voices/<line id>.mp3` and add the ID to the `clips` list in `data/clips.json`. Line IDs are in `data/dialogue.json`. The Voices slider comes back in Settings once there is at least one clip.

### Known limits
- Speed has only been tested on a machine without a graphics card. The 60 and 30 fps targets still need a real laptop and phone.
- The gamepad code has not been tried with a real gamepad.
- There are no voice recordings, so nobody is heard speaking.
- The basement camera is tight near walls.

### Left out on purpose, for later milestones
- Later milestones: the other districts, properties, dating, casino, boats, aircraft, cheats.

### Where things are
- `data/`: missions, dialogue, people, cars, food, places and settings
- `js/game.js`: the main loop. `js/missions.js` runs the steps written in `data/missions.json`.
- `reference/` is ignored by git on purpose: the repo is public and that game is private.

## Next
All nine milestones are built. What comes next is up to the player: play it, and say what is too hard, too easy, too slow or not funny.
