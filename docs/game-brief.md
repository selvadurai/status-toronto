# STATUS: A Toronto Story (build prompt)

Build an original open-world action game that runs in a web browser, in the spirit of early-2000s 3D crime games. Read this whole brief first (Parts 1 to 4). Then build **only the milestone I name**, test it, give me a way to play it, and stop for my feedback. If I name none, build Milestone 1.

## 1. Engine and look

Reuse the engine from my own game, **The Adventures of Yhellio**. If this project has a `reference/yhellio/` folder, use that copy. Otherwise read it at https://claude.ai/artifact/NME5BzQny2hNihdLMVzxP4. If you can reach neither, stop and tell me. Do not guess at the style.

- Read its files first: `core.js`, `characters.js`, `world.js`, `towns.js`, `player.js`, `ui.js`, `game.js`, `train.js`, `css/style.css`. Copy what you need into the new game. Never change the original.
- Yhellio uses real transit names and logos and a child hero. Do not carry those over.
- Keep: toon shading, dark ink outlines, paper grain, drawn faces with expressions, windows and signs that light up at night, the day and night cycle, the follow camera, touch controls, the lettering and menu style.
- Rounded shapes, not blocky.
- **Every character is clearly an adult.** Smaller heads and longer legs than Yhellio, same art style. See `protagonist.png` if attached, and Part 2 section A.
- Plain readable JavaScript, separate files, no build step. Game content lives in data files, never hardcoded: `missions`, `dialogue`, `weapons`, `vehicles`, `food`, `clothing`, `shops`, `properties`, `radio`.

**Speed targets:** 60 fps on a laptop, 30 fps on a mid-range phone, first load under 15 MB, playable within 10 seconds. Low, Medium and High graphics presets, picked automatically and changeable. Load districts as the player gets near, and keep a simple far version of each one visible from the air.

## 2. Story

**Pankaj Dahiya**, a young man from Sonipat, Haryana, lands at Pearson in January to study at the Lakeshore Global Institute of Excellence, a diploma mill. He delivers food to pay rent. A fictional prime minister cancels all student visas, he loses his job, and he is pulled into crime. He rises to downtown kingpin, and it costs him something at each step.

**Tone:** funny, warm and satirical. Jokes aim at systems: diploma mills, landlords, rent, visa processing, condo life, traffic. Never at Punjabi, Haryanvi or any other people. Restaurant workers are tired and overworked, not stupid, and staff are a mixed cast.

**What people call him:** the name tracks his rise.

| Stage | Name used |
|---|---|
| Mom | "Panku," always |
| Cousin and Priya | Pankaj |
| Act 1 customers | "Pan-cake?" or whatever the app shows them |
| Act 2, on the street | PJ |
| Act 3 | Pankaj Dahiya, said slowly and with respect |

**Setting rules:** all brands, crews, politicians, artists and companies are fictional. Real place names are fine. No crew is named after a real neighbourhood.

**Seasons:** Act 1 winter, Act 2 spring, Act 3 fall, then permanent summer after the ending. Season changes ground, trees, light, clothing and tire grip.

### Main cast

| Character | Who | Voice |
|---|---|---|
| Pankaj Dahiya (the player) | Nerdy, polite, homesick. Always wears a steel kada. | Soft in Act 1, calm and low by Act 3 |
| Cousin | Picks him up at the airport, drives an old red sedan | Loud, warm, fast |
| Priya | Classmate, shift lead at Northern Roast, his conscience | Quick, dry, tired |
| Uncle Bobby | Driving school owner, sells fake papers | Deep, slow, always selling |
| Rocky "Bars" Gill | Terrible Brampton rapper, 312 followers | Loud, off-beat |
| Prince Raja | Famous rapper, rival | Smooth, vain |
| Ree | Leader of the Northside Crew | Quiet, serious |
| Sunny Dhillon | Realtor on every bus bench | Endless enthusiasm |

**Pankaj's outfits by stage:** sweater vest and glasses (day one), hoodie and orange delivery bag (Act 1), black puffer and toque (Act 2), black T-shirt, gold chain, gold watch and white low-top sneakers (Act 3).

## 3. Map

- **Toronto:** Downtown (King Street, Harbourfront, Union Station, The 6 Tower), York, North York (Northside Crew), Scarborough (rival gang), Brampton (home, Flower City crew), Vaughan (Wonderland North), Pearson
- **QEW towns:** Mississauga (chop shops), Oakville (luxury cars), Burlington (truck stop), Hamilton (steel docks), St. Catharines (wine country)
- **Far:** Niagara Falls (Clifton Hill, casino, motels, boats), Rainbow Bridge border, Buffalo, Caledon, CFB Northwood military base
- **Highways:** 401, 410, DVP, Gardiner, QEW, I-190
- Locked districts open with the story. Lake Ontario is open water you can cross.

## 4. Controls

- Walk, run, jump, crouch, crawl. One button jumps, vaults low things and climbs taller ones.
- Auto-aim picks the nearest visible target in front of the camera. Manual aim is optional.
- Keyboard and mouse, touch (joystick and buttons), and gamepad. On-screen prompt whenever an action is possible.
- Forgiving: slide along walls, short grace period on jumps, never get stuck.

## 5. Systems

**Vehicles:** e-bike, scooter, sedans, sports cars, vans, trucks, dirt bike, sport bike, cruiser, police car and bike, streetcar, jet ski, speedboat, helicopter, prop plane. Arcade handling. Enter any car. Damage shows, and riders can fall off bikes. A flight school teaches aircraft.

**Transit:** commuter train (Brampton, Union, Niagara Falls) as fast travel. Two subway lines and a King streetcar in Toronto. Fare or jump the turnstile. Fictional transit names.

**Police:** 1 to 5 stars. Break line of sight to cool down. Officers arrest on foot at low stars and shoot at high stars, with helicopters at 5. Witnesses phone the police if they see a crime; some do not care. Masks and hiding spots help.

**Arrested ("BUSTED"):** you are released outside the nearest police station. **Out of health ("WASTED"):** you are released outside the nearest hospital. The game never ends and no progress is lost. Full rules in Part 2, section M.

**Weapons:** use the 36 items in Part 4. Cartoon hits only: people are knocked out and dizzy, no blood.

**Buying guns:** Northern Outfitters sells everything to anyone with a PAL, fake (20% chance of being flagged) or real (a course). Illegal dealers need no licence. Buffalo is cheaper but must be smuggled home.

**Border:** no status means smuggle, bribe or crash through. A fake PR card risks inspection. Real PR passes, with the joke that Canadian PR does not work for the US.

**Jobs on the Rydr app:** food delivery (food gets cold, tips, stars) and rideshare passengers with personalities. After the visa ban he uses his cousin's account.

**Crime:** car theft and an import list of 20 cars, robbing gas stations and corner stores, turf wars, street dealing with witnesses and heat. Fentanyl can never be sold.

**Substances:** alcohol, marijuana, cocaine and crack only ever cost the player, with an addiction meter and a recovery story. Fentanyl risks instant overdose. Naloxone saves lives. No stat boosts, no real-world instructions.

**Food and health:** Northern Roast, Root & Bun, Bayou Bird, Punjab Da Dhaba, Mithai Mahal. Fullness limit. Three jars of Mom's achaar that fully heal and never restock.

**Shopping:** five parody malls with clothes, barber, jewellery, food court and arcade. Outfits change how bouncers, dates, crews and police react.

**Property:** Brampton house ($120k, rent the basement as a fair or a bad landlord), Harbourfront condo ($350k), Niagara motel ($250k), King Street loft and club ($600k). Each has a save point, wardrobe and garage.

**Nightlife, 10 pm to 3 am:** The Vault (King Street) and Falls After Dark (Niagara). Dress code, rhythm dance game, theme nights. Drinking only makes things worse.

**Dating:** all adults. Charm, dancing and dialogue matter more than money. Each person has their own tastes and can say no. Ignoring a no gets you thrown out. Dates unlock a perk.

**Casino:** slots, blackjack, roulette, poker with a real house edge. **BetNorth** sports betting on fictional teams. In-game cash only, never real money.

**Attractions:** The 6 Tower (reveals the map, edge walk, base jump), Ripplez Aquarium, Wonderland North coaster, Toronto Talons basketball.

**Phone:** one hub for Rydr, contacts, map, missions, bank, betting, camera and settings.

**Weapon wheel, minimap and full map:** full rules in Part 2, section N.

**Cheats:** type the word while playing, or enter it in the pause menu (the only way on phones). Show "CHEAT ACTIVATED" and mark the save as "cheats used."

| Code | Effect | Type |
|---|---|---|
| `brampton` | Unlimited ammo, no reloading | On/off |
| `haryana` | Unlimited lives: cannot be wasted, can still be arrested | On/off |
| `dosa` | Adds $100,000 CAD | Each use |
| `naan` | Unlocks all weapons with full ammo | Each use |
| `chai` | Clears all wanted stars | Each use |
| `doubledouble` | Gives a Northern Roast coffee: +15 health and a sprint boost | Each use |
| `snowday` | Makes it snow, with slippery roads, in any season | On/off |
| `401` | Clears all traffic | On/off |

Typing a code must not leave a menu open or a weapon switched because its letters and numbers are also shortcut keys. When a code completes, undo any shortcut it set off.

## 6. Sound

- **Every conversation has audio.** Each line has an ID, speaker, text and mood. Play a recorded clip if one exists, otherwise a cartoon babble in that character's own pitch and speed. Subtitles always on.
- NPCs react out loud to bumps, near misses, guns, traffic and police. At most three talk at once, quieter with distance.
- **Radio in every car**, music composed in code: Desi Beats 101.9 (bhangra), 6ix FM (drill), Bars FM (Rocky, deliberately bad), Latin Nights 98.6. DJ lines, fake ads, and news that reacts to missions. I may add my own songs later.
- Separate volume sliders for voices, music and effects.

## 7. Intro (skippable, about 35 seconds)

A plane lands over the city lights at night. He walks out of Arrivals in a sweater vest. His cousin asks where his jacket is. They drive the 401. They reach a Brampton basement with a pile of shoes at the door. Title card: STATUS. Go straight into Mission 1.

## 8. Missions

**Act 1, The Grind (winter)**
1. Welcome to Canada: drive from Pearson to the basement
2. Five Stars Only: first delivery shift, rude condo bro
3. Tuition Due: snowstorm deliveries for "Advanced Excel"
4. Guaranteed Pass: buy a fake driver's licence or pass the test
5. Bike Gone: chase the e-bike thief
6. Borrowed, Not Stolen: first car theft, in Oakville

**Act 2, The Rug Pull (spring)**

7. The Announcement: visas cancelled, account shut down
8. Cash Only: strip cars before a raid
9. Exposure: meet Rocky
10. Plaza Politics: deliver sealed packages
11. Sangeet Heist: steal wedding speakers, chased by dhol players
12. 401 Express: lose 3 stars in rush hour
13. Truce or Consequences: ambush in a parking garage
14. Ghostwriter: steal Prince Raja's lyric book
15. Drive-Thru Rush: chase the robbers of Priya's shop
16. Landlord Special: wreck the slumlord's car collection
17. Flower City: drive-by on the crew that shot up the basement
18. Viral or Die: film a video in a stolen supercar
19. Release Party: hold off three waves
20. Scarborough Welcome: defend the new safehouse
21. Processing Times May Vary: break into the Ministry of Status. A silly puzzle, not real hacking. Approve yourself or everyone. The approval is later reversed, leaving only a fake card.

**Act 3, The Climb (fall)**

22. Big Rig: hijack a truck in Burlington
23. Steel and Smoke: dock deal goes bad
24. Grape Escape: raid the wine barns
25. Royalty Check: Prince Raja wants revenge
26. Into the Mist: smuggle by boat under the falls
27. Border Run: cross into Buffalo
28. The Buffalo Contact: tougher police
29. Lucky Rapids: three-stage casino heist
30. Surplus: raid the military base by stealth, disguise or force
31. QEW Convoy: get the money home
32. Penthouse: take the tower he used to deliver to
33. King of King West: rooftop finale

**Endings:** take the throne, or fly home with the money. Secret ending, "Graduated": find all 50 lost student ID cards.

**Side content:** real PR chain, street races, turf wars, Diwali in Brampton, clubs, flight school, Rydr shifts, boat and plane dares, Rocky's favours, random street events (raccoons, parking tickets).

Mission types to build once and reuse: drive, deliver, steal, chase, escape, assault, defend, race, stealth, heist, drive-by, choice.

## 9. Things that must not be missed

- **Content warning** at first launch, and a mature tag. No children in the world. No sexual content.
- **Teach by playing:** Missions 1 to 3 introduce one control at a time. No walls of text.
- **GPS route** on the minimap and road, with custom waypoints.
- **Checkpoints** inside long missions, and Easy, Normal and Hard.
- **Saves:** three slots in the browser, autosave after missions, export and import as a code, versioned so updates never break old saves.
- **Economy:** missions pay $200 to $1,000 in Act 1, $1,000 to $8,000 in Act 2, and $10,000 to $150,000 in Act 3. Side jobs never beat missions.
- **Accessibility:** remappable keys, subtitle size, colour-blind safe markers, reduced shake and flashing, hold-or-toggle options.
- **Consequences:** Priya, his cousin and his mom remember what he does. Mom phones now and then, and he lies to her about how it is going.
- **Living city:** traffic, streetcars, people with day and night habits, snow plows, shops with opening hours.
- **Pause, photo mode, statistics page, credits.**
- **Never softlock:** if a mission item, car or person is lost, give a way back.

## 10. Milestones

1. **Vertical slice:** Pearson, a small Brampton and Downtown joined by a highway, walking, driving, traffic, pedestrians, intro, Missions 1 and 2, food delivery, minimap, save, phone controls, voices.
2. **Trouble:** police, fighting, weapons, hospital and police station, radio, shops and food, Missions 3 to 6.
3. **Act 2, part 1:** spring, North York, Mississauga, crews, Missions 7 to 14.
4. **Act 2, part 2:** Scarborough, Caledon, property, Missions 15 to 21.
5. **The road south:** QEW towns, boats, bikes, Missions 22 to 26.
6. **Niagara and Buffalo:** border, casino, aircraft, Missions 27 to 33, endings.
7. **City life:** transit, malls, clubs, dating, betting, attractions, side content, summer.
8. **Polish:** balance, speed, accessibility, bug fixing.

**Before you call a milestone done:** play it from a fresh save to the end, on a desktop size and a phone size. Check for errors in the console. Confirm that saves from the last milestone still load. Then tell me what works, what does not, and what you left out.

---

# PART 2: FULL DETAIL

Part 1 is the summary. This part holds every detail. If they disagree, Part 2 wins.

## A. Pankaj, stage by stage

Same rigged body throughout, with swappable clothing parts. Players can re-wear any owned outfit at a safehouse.

| Stage | Look | Changes at |
|---|---|---|
| Day one | Maroon sweater vest over a blue shirt, high khakis, thick glasses, trimmed beard, student ID on a lanyard reading "DAHIYA, PANKAJ", big backpack, suitcase with a maple leaf sticker | Mission 1 |
| Act 1 | Blue hoodie, jeans, white sneakers, orange delivery bag, glasses | Mission 2 |
| Act 2 | Black puffer, track pants, cap or toque, no glasses | Mission 7 |
| Act 3 | Black T-shirt, chunky gold chain, big gold watch on the left wrist, fresh white low-top sneakers (made-up brands, no logos) | Mission 22, and on sale from the start |

- The steel kada stays on his right wrist in every outfit.
- He has no real winter jacket until he buys one, and shivers in Act 1 scenes.
- After the visa ban he throws his student ID in a dumpster.
- In the first scene he looks around nervously.

**Other looks**
- **Priya:** brown polo, mustard apron, visor, headset, braid, coffee and a donut box in hand.
- **Northside Crew (4 leads):** Ree in a black puffer, ski mask, chain and side bag. A grey tracksuit with hood and black face mask, on his phone. An olive parka with toque and light blue face mask. A red puffer vest with a three-hole ski mask. Swap jacket colours and masks for street members.
- **Rocky "Bars" Gill:** fake designer tracksuit, sunglasses indoors, gold-painted chain, 2009 compact car with a spoiler. His dad thinks he studies accounting.
- **Uncle Bobby:** shades, chain, office above a phone repair shop, poster saying "100% PASS RATE."
- **Restaurant staff, mixed cast:** a worker alone at 2 am doing three jobs, a student with an open textbook, a shift lead awake 30 hours ("Double-double. Next."), a grumpy adult part-timer, a cheerful retiree, a tip-stealing manager who becomes a side mission target, and a rude customer the player can confront.

## B. Characters over the story

- **Cousin:** picks you up at Pearson. Your Rydr account in Act 2 is his, and he is furious if it gets flagged below 4.5 stars. He stops talking to you after the Flower City drive-by. Sunny puts your property deeds in his name.
- **Priya:** Act 1, covers for you in class and shares good delivery zones. Act 2, also hit by the ban, overhears crews at her shop and tips you off. Act 3, runs the Northern Roast franchise if you buy it. Goes cold if you approve only yourself at the Ministry, rob her shop or run a slum.
- **Mom:** phones now and then. He lies to her. Her care package holds pickle jars and a belan.
- **Seven basement roommates**, including Bunty, who works nights.

## C. World rules

- Compress distances. Suggested scale: 1 unit on the world map = 5 metres, so Downtown to Niagara is roughly 90 seconds at highway speed. Adjust for fun.
- Highways double as loading zones.
- **Seasons**

| | Winter (Act 1) | Spring (Act 2) | Fall (Act 3) | Summer (after the ending, forever) |
|---|---|---|---|---|
| Look | Snow, grey sky, early sunset, breath | Slush turning green, rain, construction | Red and orange trees, golden light, fog | Brightest light, warm nights |
| Play | Low grip, double pay on snow days | Wet roads, potholes, closed lanes | Wet leaves | Beaches, festivals, patios, cricket, street parades |
| Only here | Snow shovel, snowballs, outdoor rinks, mall clearance sales | Road detours | Diwali in Brampton with rockets, Halloween, Thanksgiving, a new wave of students in the food court | Boats everywhere, carnival-style parade |

Winter-only items stay in the armoury once collected.

- **Weather effects:** wet roads that reflect neon, falling snow, rain, fog.
- **Lighting:** separate settings for each season and time of day. Glowing neon, windows and headlights at night. Warm low sun at golden hour.

## D. Mission detail

**1. Welcome to Canada.** Driving lesson from Pearson to the basement. Ends at a pile of shoes by the door.

**2. Five Stars Only.** Pick up food, beat the timer. A condo bro gives one star for cold fries at minus 22.

**3. Tuition Due.** The college wants $8,000 for "Advanced Excel." The game covers this with an in-story payment plan, so the player only earns the first instalment in snowstorm deliveries.

**4. Guaranteed Pass.** The app pays double for car deliveries, but the next road test is 8 months away.
- *Buy:* Gold Package, $1,500 (reduced by two odd deliveries for Bobby). Night handoff behind the DriveCheck centre, foot chase with a security guard. Gives a fake licence.
- *Earn:* lessons, $300. Test with a sighing examiner: full stops, parallel parking, slow zone, 401 merge. Retry allowed. Gives a real licence.
- Effect: when pulled over, a fake licence has a 30% chance of 2 stars. A real one just means a ticket. Bobby calls later with jobs if you bought.

**5. Bike Gone.** The Northside Crew takes the e-bike at a York plaza. Foot chase.

**6. Borrowed, Not Stolen.** "Move my friend's car," in Oakville. Pay attention to the brick on the seat.

**7. The Announcement.** Visa ban mid-delivery. App off, landlord wants cash. Snow is melting: "Everything was supposed to get better in spring."

**8. Cash Only.** Strip cars at the Mississauga chop shop before a raid.

**9. Exposure.** Butter chicken to Rocky's garage: egg-carton foam, ring light, no tip, a "management position."

**10. Plaza Politics.** Sealed packages between North York plazas. Random police checks.

**11. Sangeet Heist.** Steal a DJ sound system from a huge wedding. Escape through the baraat with dhol players and DJ Uncle behind you. Pays $800.

**12. 401 Express.** Lose 3 stars in rush hour.

**13. Truce or Consequences.** Ree's meeting is an ambush in a parking garage. First pistol.

**14. Ghostwriter.** Stealth in Prince Raja's Caledon mansion for his lyric notebook. Rocky claims every verse.

**15. Drive-Thru Rush.** Priya's shop is robbed. Catch them before the 401.

**16. Landlord Special.** Your slumlord evicts students illegally. Wreck his luxury cars.

**17. Flower City.** The landlord's hired crew shoots out the basement windows. Roll up slowly with a Northside partner who shoots while you drive (seat swap on desktop). Only crew are targets. Each bystander hit adds a star and cuts pay 20%. Two cars chase you through cul-de-sacs. Lose 3 stars on the 410 or in a car wash. Brampton becomes contested. Cousin cuts you off.

**18. Viral or Die.** Film Rocky's video in a stolen supercar on the 410. A Views meter fills with stunts. The song goes viral for being terrible.

**19. Release Party.** Flower City crashes the banquet hall. Three waves while Rocky hides in the washroom. Unlocks his garage as a car custom shop, his radio station, the dhol, and silly phone jobs ("bro, I need a tiger").

**20. Scarborough Welcome.** Hold the new safehouse for three waves.

**21. Processing Times May Vary.** The Ministry of Status, a grey tower with one guard and a 1998 computer.
- *Get in:* steal a keycard from a burnt-out caseworker at the Northern Roast drive-thru, or ram the loading dock (2 stars).
- *Inside:* cubicles, cameras, a fax still printing. Ten lost application files tell short student stories.
- *Puzzle, three parts:* drag file 1,284,553 up the queue while audits fall like blocks, connect rubber stamps from Received to Approved, then un-jam an ancient printer as footsteps approach.
- *Choice:* approve yourself (3 stars, Priya is hurt) or everyone (5 stars, news calls it a glitch, you can never tell anyone).
- *A week later:* "PROCESSING ERROR." Approvals reversed. The card only passes a quick glance.

**22. Big Rig.** Hijack a Burlington transport without damaging cargo.
**23. Steel and Smoke.** Hamilton dock deal goes bad. Leave with the shipment. Unlocks the Service Rifle and Dock Contact.
**24. Grape Escape.** Raid rival wine barns and drive out through the vines. Burn, steal or take over the barn.
**25. Royalty Check.** Prince Raja comes for his lyrics.
**26. Into the Mist.** Night smuggling on a tour boat under the falls.
**27. Border Run.** Trailer, bribe, crash through (4 stars), or flash the card.
**28. The Buffalo Contact.** Faster, tougher police.
**29. Lucky Rapids.** Scout, break in, escape down the strip to the QEW. Gambling there first reveals guards and vault doors.
**30. Surplus.** CFB Northwood armoury. Scout with drone or camera. Stealth (fence, crossbow, taser), disguise (supply truck, uniform, gate questions) or loud (5 stars). Door puzzle, load crates before shift change, 4 star escape, hide in a barn. Rewards: rocket launcher, minigun, crate of Service Rifles, body armour. Bonus: escape by military helicopter and keep it. In free roam the base is 4 stars on sight, with weekly armoury raids.
**31. QEW Convoy.** Bring the money home with every crew and cop after you.
**32. Penthouse.** Take the condo tower you used to deliver to.
**33. King of King West.** Rooftop finale and the ending choice.

**Bonus missions**
- *Transit:* Rush Hour (train fight), Last Train (beat closing time), Off the Rails (steal a streetcar to block police), Union Station Drop (spot your contact first)
- *Air and water:* Harbour Run, Chopper Down (hide under the Gardiner), Falls Dare, Under the Radar (low flight to Buffalo), Air Rocky (drop flyers)
- *Bikes:* Gardiner Wheelie Run, Lane Splitter, Vineyard Scramble, Biker Bar
- *Clubs:* The Books (steal a rival's laundering records during an EDM night), Last Call (slip out unseen), Grand Opening (protect your club)
- *City:* Something Fishy (steal a rare turtle from the aquarium), Smash and Grab (mall jewellery), Narcan (race a naloxone kit to a roommate; slow driving never fails it)

**Real PR chain:** find 50 lost student ID cards, pass 5 absurd college exams, apply, wait out a processing timer, get the letter. Cross the border legally with any clean car. First crossing: "Buddy, Canadian PR doesn't work for the US." He waves you through.

## E. Border logic

- No status: smuggle, bribe or crash.
- Fake card: 25% risk, plus 30% if the car is stolen, plus 30% if carrying weapons. Failing means a 3 star chase.
- Real PR: pass, unless the car or trunk is dirty.
- Three quick questions ("Purpose of visit?"). Calm, short answers pass.

## F. Jobs

**Rydr Eats:** heat meter on food, stack 2 to 3 orders, slow concierges and elevators, silly notes ("Leave at door", "Extra ketchup or 1 star"), double pay in snow. A sport bike doubles pay.

**Rydr rides:** late for a flight, 3 am clubbers who may throw up, a talkative uncle, Niagara tourists (best fare), "follow that car," and a shady guy with a bag. Passengers jump out if police chase you.

**Milestones:** 10 rides, more night requests. 25, luxury rides at double pay. 50, free repairs at Maya's shop. 100, passengers share crime tips.

## G. Crime systems

**Dealing:** product is weed, cocaine and crack only. Buy wholesale, sell for more, prices vary by district and hour.

| NPC | Reaction |
|---|---|
| Buyer | Walks up |
| Indifferent | Ignores you |
| Law-abiding | Phones police after 5 seconds if they can see you within 25 m |
| Undercover | Busted, 2 stars, no warning sign |

Run, or bribe some of them. Threatening always makes it worse. Walls and vans block sight. Heat rises with each deal and fades over days.

| Area | Day | Night |
|---|---|---|
| King Street | Mostly law-abiding | Buyers near clubs |
| North York plazas | Mixed | Mostly indifferent |
| Brampton | Many witnesses | Quiet |
| Niagara strip | Tourists report everything | Party crowd |

**Store robberies:** aim at the clerk, fill a cash meter, leave. Clerks may comply, hit an alarm, fight back or run. 2 stars, or 1 with a mask. Shoot cameras first. Three-day cooldown.

| Store | Cash | Cameras | Fight | Alarm |
|---|---|---|---|---|
| Northern Petro | $800 to $1,500 | 3 | 10% | 30% |
| Esto Gas | $600 to $1,200 | 1 | 20% | 20% |
| 24/7 Mart | $400 to $900 | 2 | 10% | 40% |
| Mack's Mart | $500 to $1,000 | 2 | 30% | 20% |
| Corner Variety | $150 to $400 | 0 | 15% | 10% |
| LCB-No (liquor store) | $1,500 to $3,000 | 4 | 5% | 60% |
| The Beer Depot | $700 to $1,300 | 2 | 25% | 25% |

**Liquor stores:** the biggest store payday, and the hardest. LCB-No is the bright, government-run chain. The Beer Depot is a bare warehouse with a conveyor belt.
- **Where:** LCB-No in Downtown, North York, Brampton, Mississauga and Niagara Falls. The Beer Depot in Scarborough, York and Hamilton.
- **Hours:** 10 am to 9 pm. After closing, break in through the back: no clerk or witnesses, but the alarm is certain unless the player cuts it in a short puzzle.
- **LCB-No has a guard** at the door, a locked entrance gate and a time-lock safe. The till is quick. The safe holds another $2,000 to $4,000 but takes 45 seconds to open. Base wanted level is 3 stars, or 2 with a mask.
- **Bottles as loot:** grab up to 6 rare bottles worth $100 to $600 each and sell them to club hosts, Uncle Bobby or the chop shop. Running or taking hits can smash them.
- **Bottles can be thrown** to distract people. Smashed bottles leave a slippery patch that trips chasers.
- **Comedy:** the clerk still asks for two pieces of ID during the robbery, and offers a loyalty card.
- **The Beer Depot trick:** ride the conveyor belt into the back room to skip the counter.
- Same three-day cooldown, witness and heat rules as other stores.
- **Side job, "Last Call Run":** a club host pays double for a truckload of stolen stock before 10 pm. Drive smoothly or lose bottles.

Robbing a family Corner Variety hurts your name in that area. Priya's shop is off limits. Gas stations also sell snacks, fix tires and have a car wash that drops 1 star.

**Import list:** 20 cars from Oakville to Scarborough, sold in Mississauga. **Races:** 8, on the 401, Gardiner, QEW and Hamilton roads.

**Gun sellers**

| Seller | Where | Stock | Price | Note |
|---|---|---|---|---|
| Northern Outfitters | Brampton, Hamilton | Everything | Normal | Needs a PAL. Fake PAL $2,000 from Bobby, 20% flag chance: 2 stars and a ban |
| The Trunk Guy | North York garage | Pistol, SMG, taser | +40% | 10 pm to 4 am |
| Chop shop back room | Mississauga | Shotgun, molotov, grenade, smoke | +30% | Closed during raids |
| Dock Contact | Hamilton | AK, Service Rifle, sniper | +50% | After mission 23 |
| Van Man | Scarborough, moves | Random | +10% | 8% chance of a sting, watch for a man in a parked car |
| Buffalo Supplier | Buffalo | Everything | -30% | Smuggle it home |

Buying often builds trust and lowers prices. Real PAL: safety course, written test and range test, never flagged. Items marked secret or reward in the weapon data are never sold.

**Weapon notes:** one weapon per slot, the rest wait in the armoury. Cricket bat has a "six" swing. The chappal stuns and can be reused. The dhol makes people dance. The rubber chicken makes police laugh instead of arrest. Smoke breaks line of sight. The `naan` cheat unlocks every entry in the file.

## H. Health, food and substances

| Item | Price | Health |
|---|---|---|
| Double-double and donut | $4 | +15 |
| Breakfast sandwich | $6 | +25 |
| Root & Bun burger, root beer | $11 | +35 |
| Bayou Bird chicken combo | $12 | +45 |
| Dhaba butter chicken, naan, lassi | $18 | +60 |
| Mithai Mahal sweets | $25 | +100 |

Coffee helps sprinting. Spicy food briefly resists damage. Overeating slows you. Drive-thrus have lines, and cutting starts fights. Mall stalls: poutine, pretzels, bubble tea, and a free chicken sample (+5). Northern Roast is also a save point.

| Substance | What the player sees | Cost |
|---|---|---|
| Alcohol | Blur, sway | Wobbly driving, traffic stops |
| Marijuana | Colour shift, hunger | Slow reactions |
| Cocaine | Jitters | Heart meter, crash, addiction |
| Crack | Short rush | Hard crash, fast addiction, people react |
| Fentanyl | Nothing good | Likely overdose, naloxone or hospital |

Withdrawal shakes aim and narrows vision. Friends notice and Priya steps in. A York clinic runs a short recovery story. Naloxone kits are free at pharmacies and from Priya.

## I. Property, malls, nightlife

**Property**

| Place | Price | Unlocks after | Gives |
|---|---|---|---|
| Brampton house | $120,000 | Mission 16 | Save, wardrobe, 2 cars, basement to rent |
| Harbourfront condo | $350,000 | Mission 20 | Save, 450 sq ft, blocked view, boat slip |
| Niagara motel | $250,000 | Clearing the Lundy's Lane crew | Save, 4 cars, tourist income |
| King Street loft and club | $600,000 | Mission 29 | Save, 3 cars, The Vault, laundering |

Fair landlord: low rent, heat, thank-you texts and tips. Slumlord: 8 tenants, triple income, complaints, and friends lose respect. Income stops building if not collected. Rival crews raid.

**Malls:** Queen Centre (Downtown), Flower City Centre (Brampton, wedding wear and gold), Plaza One (Mississauga, best food court), Eastgate Centre (Scarborough, streetwear), Yorkgate (North York, luxury). Barber, jeweller, phone shop, arcade with a retro version of this game, and security guards on two-wheelers.

**Clubs:** Bhangra, hip-hop and drill, and Latin nights at both. EDM at Niagara only. The vest is refused, the hoodie is "not tonight," the puffer gets in, the gold chain skips the line. Respect comes from dancing well. Starting a fight means a ban for days.

**Bottle service:** buy a booth at The Vault or Falls After Dark, 10 pm to 3 am. Talk to the host at the rope or book ahead by phone.

| Package | Price | What you get |
|---|---|---|
| The Student Special | $500 | A tiny table by the washroom, one bottle, four straws |
| The Condo Bro | $2,500 | A proper booth, sparklers, skip the line |
| The King West | $10,000 | Front booth, sparkler parade, DJ shout-out by name |
| The Kingpin | $50,000 | The whole VIP floor, a crown-shaped ice bucket, the crowd chants "PJ" |

- Servers carry the bottles over with sparklers while the lights drop. Make it a showpiece for the glow effects. Servers are adults of any gender in smart uniforms.
- **What it gives:** Respect comes from hosting, not drinking, once per club per night. Contacts are more likely to visit the booth with jobs, and dates enjoy it more if they like clubs. Some people think it is cringe and say so.
- **Drinking stays optional and never helps:** pour for guests or ask for sparkling water with no penalty. Drinking has the normal alcohol effects, and a taxi home is always offered.
- **The bill:** 13% tax and an 18% tip land at the end as a joke. If you cannot pay, wash dishes in a short mini-game or run from the bouncers.
- **Trouble:** a rival crew may order a bigger package to outdo you. Outspend them, laugh it off, or start a fight and get banned.
- **If you own The Vault:** your booth is free and you earn from other people's bottle service.

**Dating:** three rounds of conversation. Outcomes are a Pixgram handle, a polite no, or a fake number that turns out to be the transit help line. Date spots: tower restaurant, aquarium, lookout, basketball game, late coffee. Being late or bringing police lowers the meter.

| Person | Job | Perk |
|---|---|---|
| Simran | ER nurse | Half off the Buffalo hospital bill |
| Alexis | Paralegal | Lighter penalty when busted |
| Dani | DJ at The Vault | Free VIP |
| Maya | Mechanic, Mississauga | Free repairs |

**Casino limits:** slots $10 to $500 (house edge 8%), blackjack $50 to $10,000 (1%), roulette $50 to $25,000 (2.7%), high-roller poker from $10,000 against Prince Raja and others. High-roller room needs the gold chain (or a suit). Unpaid credit after 3 days brings a call from collections. Winning too much gets you asked to leave.

**BetNorth:** winner, over/under and parlay, 5% edge. Teams: Toronto Talons (basketball), Toronto Maple Blades (hockey), Toronto Bluebirds (baseball), Toronto United (soccer). Rivals: Buffalo Herd, Montreal Moose, Montreal Saints, Ottawa Copper, Vancouver Waves. Results arrive by text, often mid-chase. Its ads are everywhere.

**Attractions:** The 6 Tower (glass floor, edge walk, rotating restaurant, base jump for 2 stars). Aquarium shark tunnel. Wonderland North coaster, drop tower and carnival prizes, closed in winter. Talons games with highlights, a half-time shooting contest and ticket scalping.

## J. Vehicles

| Bikes | Unlock |
|---|---|
| Delivery e-bike: slow, no highways, bad in snow | Mission 2 |
| Gas scooter | Act 1 |
| Dirt bike | Act 2 |
| Sport bike | Act 2, Oakville |
| Cruiser | Act 3, Niagara biker bar |
| Police bike | Any time at 3+ stars |

Bikes lean, wheelie and throw the rider in hard crashes. Helmets help.

**Boats** from Act 2: jet ski, speedboat, fishing boat, tour boat. The river pulls you toward the falls. **Aircraft** from Act 3 after flight school (6 short lessons at the island airport): prop plane, stunt plane, cargo plane, news, private, police and military helicopters. Crossing US airspace without status means stars, so fly low.

**Passenger flights to Buffalo:** short hops from Pearson and the island airport to a small new airfield in Buffalo, on the fictional airline Loonie Air.
- **Unlocks after mission 28**, so the first crossing is always the Border Run at the bridge.
- **Fast travel:** book at the desk or on the phone. Four flights a day. The flight is a 15-second scene over Lake Ontario and the falls that hides loading. Skippable.

| Ticket | Price | Extra |
|---|---|---|
| Basic | $180 | Middle seat, no bag, a $9 pretzel |
| Regular | $320 | Window seat with the falls on view |
| First class | $1,200 | It is the same seat with a curtain |

- **It crosses a border.** The airline advertises it as a "domestic" flight and every customs officer is tired of explaining that it is not. Both ends use the same border check as the bridge. Real PR passes. A fake card risks inspection. No status means no boarding pass.
- **Security:** no guns, explosives or drugs. Leave them in an airport locker for free, or lose them and get 2 stars. This keeps the bridge, boats and private planes useful for smuggling.
- **Wanted players cannot board.** Snow, fog and "crew shortages" sometimes delay flights by an hour of game time.
- **Own aircraft** can also land at the Buffalo airfield. Declared flights need status. Undeclared ones must stay low to avoid radar.
- **Side job, "Carry-On":** bring a sealed bag through for a nervous passenger, or report it for a small reward.

**Transit** stops are on the transit map. The commuter train has three stops. Riding with 2 or more stars means police at the next station. Signal delays happen. A stolen streetcar is slow and very hard to stop. An inspector chases fare jumpers.

## K. Sound detail

**Act 1 sample lines** (write the rest in this style, about 250 to 400 story lines and 100 street lines)

| Mission | Speaker | Line |
|---|---|---|
| 1 | Cousin | Oye! Welcome to Canada, bro! Where is your jacket? |
| 1 | Pankaj | This is my jacket. |
| 1 | Cousin | Rent is nine hundred. You share with seven guys. |
| 2 | Condo bro | Bro, these fries are cold. One star. |
| 2 | Pankaj | Sir, it is minus twenty-two. |
| 3 | Clerk | Advanced Excel is eight thousand dollars. No refunds. |
| 3 | Pankaj | Is there a beginner Excel? |
| 4 | Bobby | Hundred percent pass rate, beta. You don't even need to show up. |
| 4 | Examiner | ...Fine. You pass. |
| 5 | Pankaj | Hey! That's my bike! |
| 5 | Crew member | Not anymore, fam. |
| 6 | Stranger | Just move my friend's car. Easy money. |
| 6 | Pankaj | Why is there a brick on the seat? |

Line IDs look like `m02_bro_01`. Lines may mix English, Punjabi, Hindi and Toronto slang, played naturally.

**Radio tracks, all original, composed in code**

| Station | Style | Tempo | Tracks |
|---|---|---|---|
| Desi Beats 101.9 | Dhol and tumbi | 96 | Tractor on the 401, Snow in Brampton, Double-Double Dhol |
| 6ix FM | Sliding bass, fast hats | 142 | Gardiner at Night, Kipling to Kennedy, Northside |
| Bars FM | Off-beat, out of tune | 88 | Bars (Bars), Mom Thinks I Am an Accountant, 312 Followers |
| Latin Nights 98.6 | Dembow, bachata, salsa | 96 | Bachata en la Nieve, Salsa on King, Perreo en el Streetcar |

Starts when you enter a car. Each car remembers its station. Fake ads: Uncle Bobby, Sunny Dhillon Realty, the Institute of Excellence, BetNorth. Talk radio complains about rent and the 401.

## L. Movement and code rules

- Obstacle ahead under 1.3 m: vault. Under 3 m: climb. Taller: wall.
- No room to stand: say so, never trap the player.
- Crouching and crawling make you harder to see.
- Hits are instant line checks with muzzle flash, small shake, shell and hit marker.
- Trains follow fixed paths. Water bobbing is simple maths. Crowds are instanced.
- Interiors load as small separate scenes.
- Cheat typing is ignored while a text field has focus.

**Save shape**

```json
{ "version": 1, "act": 1, "mission": 1, "cash": 20, "health": 100, "respect": 0, "season": "winter",
  "outfit": "student", "wardrobe": ["student"], "equipped": {}, "armoury": [], "ammo": {},
  "garage": [], "properties": {}, "relations": { "priya": 0, "cousin": 0, "mom": 0 },
  "gangs": { "northside": 0, "flower_city": 0, "scarborough": 0 },
  "licence": "none", "pal": "none", "status": "student", "flags": {},
  "rydr": { "account": "own", "rating": 5, "rides": 0, "deliveries": 0 },
  "addiction": 0, "naloxone": 0, "collectibles": [], "usedCheats": false, "playTime": 0 }
```

## M. Arrest and death

| | BUSTED (arrested) | WASTED (health reaches 0) |
|---|---|---|
| Trigger | An officer holds you for about 1 second on foot, or pulls you from a stopped car | Any damage that empties the health bar, drowning, or an overdose without naloxone |
| On screen | Slow motion, colour fades, "BUSTED", then a fade to black | Slow motion, colour fades, "WASTED", then a fade to black |
| You wake up | Outside the nearest police station | Outside the nearest hospital, at full health |
| Cost | Bail: 10% of carried cash, at least $50, at most $5,000 | Nothing in Canada. Only the Buffalo hospital sends a bill: $2,000 |
| Weapons | Everything you are carrying is taken | You keep everything |
| Time | 6 hours pass | 8 hours pass |

- **Stars drop to zero** both times.
- **You keep** the armoury, wardrobe, garage, properties, money in the bank, licences and story progress. Carried cash never goes below zero.
- **Respawn point** is the nearest one in the same country: H and P icons on the world map. They only count if that district is unlocked.
- **During a mission:** the mission fails, and the player picks "Retry from checkpoint" (free, weapons returned) or "Give up" (normal respawn).
- **Your vehicle** is left behind. Cars saved in a garage return to it.
- **Perks:** Alexis halves bail and gets weapons back. Simran halves the Buffalo hospital bill.
- **First time only:** a short scene. At the station, his cousin pays bail and drives him home in silence. At the hospital, Mom happens to phone.
- **With no student status**, stations still release him, with a joke about the paperwork being backlogged 14 months.
- **With the `haryana` cheat**, WASTED never happens. BUSTED still can.
- Autosave runs after each respawn.

## N. Weapon wheel, minimap and full map

Same ideas as the classic open-world crime games, drawn in this game's own comic style. Do not copy another game's artwork, icons or layout.

**Weapon wheel**
- Hold **Tab** (desktop), **L1/LB** (gamepad) or press and hold the weapon button (touch). Time slows to 20% while it is open. Release to equip.
- Ten slices, one per slot: melee, pistol, SMG, shotgun, rifle, assault, sniper, heavy, throwable, gadget. Fists are always available in the melee slice.
- Point the mouse, stick or finger at a slice to choose it. Scroll or flick up and down to change weapons inside a slice.
- Each slice shows an ink-outlined drawing of the weapon. Empty slots are greyed out.
- The centre shows the name, ammo in clip and in reserve, and small bars for damage, range and speed.
- Quick keys: **1 to 0** pick a slot, mouse wheel cycles, **Q** swaps to the last weapon.
- While driving, only drive-by weapons can be chosen.
- Out in the world the wheel holds one weapon per slot. At a safehouse the same screen opens as the **armoury**, where any owned weapon can be put in its slot.
- The current weapon and ammo always show at the top right of the screen.

**Minimap (always on, bottom left; top left on phones)**
- Round, rotates with the camera, with an N marker. Option to lock north up.
- Shows roads, buildings, water, the player arrow and a yellow GPS line to the goal.
- Zooms out as you drive faster.
- Health bar and armour bar curve around the edge.
- When wanted, the rim flashes red and blue, police show as dots with view cones, and the search area is shaded. Stars sit beside the cash at the top right.
- Off-screen goals stick to the rim. An up or down arrow shows if the goal is above or below.

**Full map (M, View button, or tap the minimap)**
- Pauses the game. Drag to move, scroll or pinch to zoom from the whole region down to one street.
- Built from the map drawings in Part 3, so it always matches the real world.
- Areas not yet visited are covered in cloud. Visiting clears them, and The 6 Tower reveals all of Toronto. Locked districts show a lock and the mission that opens them.
- Click or tap anywhere to set a purple waypoint. Click it again to remove it. The GPS follows roads.
- Turf is tinted by crew, with heat shown in red for dealing areas.
- Filter list on the side: missions, jobs, shops, food, property, transit, activities, collectibles.
- Hover or tap an icon for its name, opening hours and distance. Transit stops offer fast travel.

| Icon | Meaning |
|---|---|
| Yellow ! | Story mission |
| Letter in a circle | Mission from that person: P Priya, B Bobby, R Rocky |
| Orange bag | Rydr job |
| House | Safehouse or property, green if for sale |
| Red H / black P | Hospital / police station |
| Pistol | Gun store, or a dealer once found |
| Fork | Food |
| Shirt | Clothes and malls |
| Wrench | Garage, repairs, chop shop |
| Music note | Club, night only |
| Dice | Casino |
| Train | Transit stop |
| Checkered flag | Race |
| Purple pin | Your waypoint |

Every icon has a different shape as well as colour, for colour-blind players. Build a simple minimap and full map in Milestone 1, and the weapon wheel in Milestone 2.

---

# PART 3: MAP DRAWINGS

These SVG drawings are the source of truth for layout. Render them to see the maps, and use their coordinates when placing districts, roads and points of interest. North is up.

## World map

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 900">
<style>text{font-family:Arial,Helvetica,sans-serif;fill:#2c2c2a;font-size:12px}.h{font-size:14px;font-weight:700}.w{fill:#fff;font-weight:700;font-size:11px;text-anchor:middle}.b{fill:#0c447c}.m{fill:#5f5e5a}</style>
<rect width="680" height="900" fill="#fff"/><rect width="680" height="640" fill="#e3ead2"/>
<path d="M412 476L680 470L680 596C560 606 480 602 420 616Z" fill="#dde2cc"/>
<path d="M200 300C230 285 300 300 380 302C450 304 520 290 600 270C640 262 680 262 680 262L680 470C600 480 520 470 430 475C360 478 280 470 230 440C205 425 195 330 200 300Z" fill="#8cbfdd"/>
<path d="M420 640L420 616C480 602 560 606 680 596L680 640Z" fill="#8cbfdd"/><path d="M410 616C414 580 404 540 410 472" stroke="#8cbfdd" stroke-width="10" fill="none"/>
<path d="M424 480L424 612" stroke="#c8332b" stroke-width="1.5" stroke-dasharray="5 4"/>
<rect x="70" y="50" width="130" height="95" rx="7" fill="#9fe1cb" stroke="#1d9e75"/>
<rect x="270" y="165" width="95" height="75" rx="7" fill="#9fe1cb" stroke="#1d9e75"/>
<rect x="380" y="225" width="100" height="65" rx="7" fill="#9fe1cb" stroke="#1d9e75"/>
<rect x="360" y="55" width="120" height="85" rx="7" fill="#fac775" stroke="#ba7517"/>
<rect x="500" y="95" width="150" height="150" rx="7" fill="#fac775" stroke="#ba7517"/>
<rect x="270" y="495" width="125" height="95" rx="7" fill="#f5c4b3" stroke="#d85a30"/>
<rect x="470" y="525" width="140" height="65" rx="7" fill="#f5c4b3" stroke="#d85a30"/>
<rect x="96" y="215" width="104" height="52" rx="7" fill="#eeedfe" stroke="#7f77dd"/>
<rect x="66" y="300" width="96" height="44" rx="7" fill="#eeedfe" stroke="#7f77dd"/>
<rect x="48" y="370" width="100" height="44" rx="7" fill="#eeedfe" stroke="#7f77dd"/>
<rect x="48" y="420" width="100" height="44" rx="7" fill="#eeedfe" stroke="#7f77dd"/>
<rect x="92" y="518" width="128" height="46" rx="7" fill="#eeedfe" stroke="#7f77dd"/>
<rect x="190" y="165" width="70" height="45" rx="7" fill="#d3d1c7" stroke="#888780"/>
<rect x="225" y="75" width="122" height="48" rx="7" fill="#d3d1c7" stroke="#888780"/>
<rect x="70" y="6" width="110" height="38" rx="7" fill="#d3d1c7" stroke="#888780"/>
<rect x="225" y="6" width="122" height="38" rx="7" fill="#d3d1c7" stroke="#888780"/>
<path d="M40 152L660 152" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M40 152L660 152" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M200 293C300 296 400 296 480 292" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M200 293C300 296 400 296 480 292" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M472 292C492 240 488 200 490 150L490 40" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M472 292C492 240 488 200 490 150L490 40" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M200 293C160 320 150 380 170 440C190 490 230 520 270 535" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M200 293C160 320 150 380 170 440C190 490 230 520 270 535" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M420 525C450 540 460 552 470 556" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M420 525C450 540 460 552 470 556" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M210 152L210 24" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M210 152L210 24" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M70 100L30 100L30 24L70 24" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M70 100L30 100L30 24L70 24" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M395 525L420 525" stroke="#7a7a75" stroke-width="6"/>
<text x="79" y="67" class="h">Brampton</text>
<text x="79" y="82" class="m">start, Flower City crew</text>
<text x="279" y="182" class="h">York</text>
<text x="279" y="197" class="m">first jobs</text>
<text x="389" y="242" class="h">Downtown</text>
<text x="389" y="257" class="m">kingpin goal</text>
<text x="369" y="72" class="h">North York</text>
<text x="369" y="87" class="m">Northside Crew</text>
<text x="509" y="112" class="h">Scarborough</text>
<text x="509" y="127" class="m">rival gang turf</text>
<text x="279" y="512" class="h">Niagara Falls</text>
<text x="279" y="527" class="m">casino, border</text>
<text x="479" y="542" class="h">Buffalo</text>
<text x="479" y="557" class="m">US side</text>
<text x="105" y="232" class="h">Mississauga</text>
<text x="105" y="247" class="m">chop shops</text>
<text x="75" y="317" class="h">Oakville</text>
<text x="75" y="332" class="m">luxury cars</text>
<text x="57" y="387" class="h">Burlington</text>
<text x="57" y="402" class="m">truck stop</text>
<text x="57" y="437" class="h">Hamilton</text>
<text x="57" y="452" class="m">steel docks</text>
<text x="101" y="535" class="h">St. Catharines</text>
<text x="101" y="550" class="m">wine country</text>
<text x="199" y="182" class="h">Pearson</text>
<text x="199" y="197" class="m">airport</text>
<text x="234" y="92" class="h">Vaughan</text>
<text x="234" y="107" class="m">Wonderland North</text>
<text x="79" y="23" class="h">Caledon</text>
<text x="79" y="38" class="m">Prince Raja</text>
<text x="234" y="23" class="h">CFB Northwood</text>
<text x="234" y="38" class="m">military base</text>
<text x="560" y="146" class="m">Hwy 401</text>
<text x="214" y="68" class="m">410</text>
<text x="240" y="287" class="m">Gardiner</text>
<text x="496" y="60" class="m">DVP</text>
<text x="178" y="372" class="m">QEW</text>
<text x="430" y="580" class="m">I-190</text>
<text x="430" y="515" class="">Rainbow Bridge</text>
<text x="440" y="392" class="h b">Lake Ontario</text>
<text x="560" y="630" class="b">Lake Erie</text>
<text x="30" y="612" class="h">Canada</text>
<text x="600" y="500" class="h">USA</text>
<text x="655" y="24" class="h">N</text>
<path d="M660 28L667 48L660 44L653 48Z"/>
<circle cx="85" cy="128" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="85" y="132" class="w">1</text>
<circle cx="20" cy="668" r="8" fill="#2f4f8f"/><text x="20" y="672" class="w">1</text><text x="34" y="672" class="">Basement, later the Brampton house</text>
<circle cx="110" cy="128" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="110" y="132" class="w">2</text>
<circle cx="20" cy="686" r="8" fill="#2f4f8f"/><text x="20" y="690" class="w">2</text><text x="34" y="690" class="">Rocky's garage studio</text>
<circle cx="135" cy="128" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="135" y="132" class="w">3</text>
<circle cx="20" cy="704" r="8" fill="#2f4f8f"/><text x="20" y="708" class="w">3</text><text x="34" y="708" class="">Uncle Bobby's Driving School</text>
<circle cx="160" cy="128" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="160" y="132" class="w">4</text>
<circle cx="20" cy="722" r="8" fill="#2f4f8f"/><text x="20" y="726" class="w">4</text><text x="34" y="726" class="">Northern Outfitters (guns)</text>
<circle cx="185" cy="128" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="185" y="132" class="w">5</text>
<circle cx="20" cy="740" r="8" fill="#2f4f8f"/><text x="20" y="744" class="w">5</text><text x="34" y="744" class="">Flower City Centre mall</text>
<circle cx="280" cy="226" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="280" y="230" class="w">6</text>
<circle cx="20" cy="758" r="8" fill="#2f4f8f"/><text x="20" y="762" class="w">6</text><text x="34" y="762" class="">Priya's Northern Roast</text>
<circle cx="305" cy="226" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="305" y="230" class="w">7</text>
<circle cx="20" cy="776" r="8" fill="#2f4f8f"/><text x="20" y="780" class="w">7</text><text x="34" y="780" class="">Recovery clinic</text>
<circle cx="392" cy="274" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="392" y="278" class="w">8</text>
<circle cx="20" cy="794" r="8" fill="#2f4f8f"/><text x="20" y="798" class="w">8</text><text x="34" y="798" class="">The 6 Tower and Ripplez Aquarium</text>
<circle cx="412" cy="274" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="412" y="278" class="w">9</text>
<circle cx="20" cy="812" r="8" fill="#2f4f8f"/><text x="20" y="816" class="w">9</text><text x="34" y="816" class="">Union Station and Bank Arena</text>
<circle cx="432" cy="274" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="432" y="278" class="w">10</text>
<circle cx="20" cy="830" r="8" fill="#2f4f8f"/><text x="20" y="834" class="w">10</text><text x="34" y="834" class="">The Vault club and King Street loft</text>
<circle cx="452" cy="274" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="452" y="278" class="w">11</text>
<circle cx="242" cy="668" r="8" fill="#2f4f8f"/><text x="242" y="672" class="w">11</text><text x="256" y="672" class="">Ministry of Status</text>
<circle cx="470" cy="274" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="470" y="278" class="w">12</text>
<circle cx="242" cy="686" r="8" fill="#2f4f8f"/><text x="242" y="690" class="w">12</text><text x="256" y="690" class="">Harbourfront condo, boat slip</text>
<circle cx="425" cy="316" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="425" y="320" class="w">13</text>
<circle cx="242" cy="704" r="8" fill="#2f4f8f"/><text x="242" y="708" class="w">13</text><text x="256" y="708" class="">Island airport and flight school</text>
<circle cx="375" cy="124" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="375" y="128" class="w">14</text>
<circle cx="242" cy="722" r="8" fill="#2f4f8f"/><text x="242" y="726" class="w">14</text><text x="256" y="726" class="">Northside plaza</text>
<circle cx="400" cy="124" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="400" y="128" class="w">15</text>
<circle cx="242" cy="740" r="8" fill="#2f4f8f"/><text x="242" y="744" class="w">15</text><text x="256" y="744" class="">Yorkgate mall</text>
<circle cx="425" cy="124" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="425" y="128" class="w">16</text>
<circle cx="242" cy="758" r="8" fill="#2f4f8f"/><text x="242" y="762" class="w">16</text><text x="256" y="762" class="">The Trunk Guy (night dealer)</text>
<circle cx="515" cy="226" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="515" y="230" class="w">17</text>
<circle cx="242" cy="776" r="8" fill="#2f4f8f"/><text x="242" y="780" class="w">17</text><text x="256" y="780" class="">Scarborough safehouse</text>
<circle cx="540" cy="226" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="540" y="230" class="w">18</text>
<circle cx="242" cy="794" r="8" fill="#2f4f8f"/><text x="242" y="798" class="w">18</text><text x="256" y="798" class="">Eastgate Centre mall</text>
<circle cx="565" cy="226" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="565" y="230" class="w">19</text>
<circle cx="242" cy="812" r="8" fill="#2f4f8f"/><text x="242" y="816" class="w">19</text><text x="256" y="816" class="">Van Man (moves around)</text>
<circle cx="186" cy="258" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="186" y="262" class="w">20</text>
<circle cx="242" cy="830" r="8" fill="#2f4f8f"/><text x="242" y="834" class="w">20</text><text x="256" y="834" class="">Chop shop, Plaza One mall</text>
<circle cx="152" cy="336" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="152" y="340" class="w">21</text>
<circle cx="464" cy="668" r="8" fill="#2f4f8f"/><text x="464" y="672" class="w">21</text><text x="478" y="672" class="">Car theft: driveways and golf course</text>
<circle cx="138" cy="406" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="138" y="410" class="w">22</text>
<circle cx="464" cy="686" r="8" fill="#2f4f8f"/><text x="464" y="690" class="w">22</text><text x="478" y="690" class="">Truck stop</text>
<circle cx="138" cy="456" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="138" y="460" class="w">23</text>
<circle cx="464" cy="704" r="8" fill="#2f4f8f"/><text x="464" y="708" class="w">23</text><text x="478" y="708" class="">Docks: gun dealer</text>
<circle cx="210" cy="556" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="210" y="560" class="w">24</text>
<circle cx="464" cy="722" r="8" fill="#2f4f8f"/><text x="464" y="726" class="w">24</text><text x="478" y="726" class="">Wine barns</text>
<circle cx="280" cy="578" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="280" y="582" class="w">25</text>
<circle cx="464" cy="740" r="8" fill="#2f4f8f"/><text x="464" y="744" class="w">25</text><text x="478" y="744" class="">Lucky Rapids casino</text>
<circle cx="302" cy="578" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="302" y="582" class="w">26</text>
<circle cx="464" cy="758" r="8" fill="#2f4f8f"/><text x="464" y="762" class="w">26</text><text x="478" y="762" class="">Motel, Lundy’s Lane</text>
<circle cx="324" cy="578" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="324" y="582" class="w">27</text>
<circle cx="464" cy="776" r="8" fill="#2f4f8f"/><text x="464" y="780" class="w">27</text><text x="478" y="780" class="">Falls After Dark club</text>
<circle cx="346" cy="578" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="346" y="582" class="w">28</text>
<circle cx="464" cy="794" r="8" fill="#2f4f8f"/><text x="464" y="798" class="w">28</text><text x="478" y="798" class="">Boat dock</text>
<circle cx="482" cy="580" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="482" y="584" class="w">29</text>
<circle cx="464" cy="812" r="8" fill="#2f4f8f"/><text x="464" y="816" class="w">29</text><text x="478" y="816" class="">Buffalo gun supplier</text>
<circle cx="585" cy="580" r="8.5" fill="#2f4f8f" stroke="#fff"/><text x="585" y="584" class="w">30</text>
<circle cx="464" cy="830" r="8" fill="#2f4f8f"/><text x="464" y="834" class="w">30</text><text x="478" y="834" class="">Buffalo airfield</text>
<rect x="20" y="862" width="14" height="14" rx="3" fill="#9fe1cb" stroke="#1d9e75"/><text x="40" y="874" class="">Act 1</text>
<rect x="130" y="862" width="14" height="14" rx="3" fill="#fac775" stroke="#ba7517"/><text x="150" y="874" class="">Act 2</text>
<rect x="240" y="862" width="14" height="14" rx="3" fill="#f5c4b3" stroke="#d85a30"/><text x="260" y="874" class="">Act 3</text>
<rect x="350" y="862" width="14" height="14" rx="3" fill="#eeedfe" stroke="#7f77dd"/><text x="370" y="874" class="">QEW town</text>
<rect x="460" y="862" width="14" height="14" rx="3" fill="#d3d1c7" stroke="#888780"/><text x="480" y="874" class="">Other area</text>
<rect x="82" y="94" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="90" y="106" class="w">P</text>
<rect x="104" y="94" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="112" y="106" class="w">H</text>
<rect x="322" y="218" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="330" y="230" class="w">P</text>
<rect x="462" y="228" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="470" y="240" class="w">H</text>
<rect x="462" y="247" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="470" y="259" class="w">P</text>
<rect x="442" y="116" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="450" y="128" class="w">H</text>
<rect x="582" y="218" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="590" y="230" class="w">H</text>
<rect x="607" y="218" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="615" y="230" class="w">P</text>
<rect x="364" y="570" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="372" y="582" class="w">H</text>
<rect x="364" y="548" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="372" y="560" class="w">P</text>
<rect x="502" y="572" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="510" y="584" class="w">P</text>
<rect x="527" y="572" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="535" y="584" class="w">H</text>
<rect x="20" y="881" width="16" height="16" rx="3" fill="#c8332b" stroke="#fff"/><text x="28" y="893" class="w">H</text>
<rect x="130" y="881" width="16" height="16" rx="3" fill="#111" stroke="#fff"/><text x="138" y="893" class="w">P</text>
<text x="40" y="893" class="">Hospital</text>
<text x="150" y="893" class="">Police station</text>
</svg>
```

## Niagara Falls district

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 625">
<style>text{font-family:Arial,Helvetica,sans-serif;fill:#2c2c2a;font-size:12px}.h{font-size:14px;font-weight:700}.w{fill:#fff;font-weight:700;font-size:11px;text-anchor:middle}.b{fill:#0c447c}.m{fill:#5f5e5a}</style>
<rect width="680" height="625" fill="#fff"/><rect width="680" height="580" fill="#e3ead2"/><rect x="541" width="139" height="412" fill="#dde2cc"/><rect x="640" y="410" width="40" height="170" fill="#dde2cc"/>
<path d="M440 580L640 580L640 410L562 410L562 340L545 340L545 402Q508 450 470 402L440 412Z" fill="#8cbfdd"/><path d="M480 0L540 0L545 120L538 240L542 340L545 402Q508 450 470 402L478 260L484 140Z" fill="#6aa3c8"/><path d="M468 404Q508 452 547 404M543 342L543 384" stroke="#fff" stroke-width="6" fill="none"/>
<rect x="30" y="490" width="170" height="70" fill="#b8cf8f"/><path d="M40 505H130M40 518H130M40 531H190M40 544H190" stroke="#7f9a5a" stroke-width="1.5"/><rect x="140" y="502" width="26" height="20" fill="#a6503a"/>
<path d="M465 0L465 395Q452 425 428 445L428 580" fill="none" stroke="#a9a79e" stroke-width="8"/><path d="M465 0L465 395Q452 425 428 445L428 580" fill="none" stroke="#fff" stroke-width="6"/>
<path d="M222 210H470" fill="none" stroke="#a9a79e" stroke-width="8"/><path d="M222 210H470" fill="none" stroke="#fff" stroke-width="6"/>
<path d="M224 270H465" fill="none" stroke="#a9a79e" stroke-width="8"/><path d="M224 270H465" fill="none" stroke="#fff" stroke-width="6"/>
<path d="M227 410H454" fill="none" stroke="#a9a79e" stroke-width="8"/><path d="M227 410H454" fill="none" stroke="#fff" stroke-width="6"/>
<path d="M552 210H680" fill="none" stroke="#a9a79e" stroke-width="8"/><path d="M552 210H680" fill="none" stroke="#fff" stroke-width="6"/>
<path d="M660 210V580" fill="none" stroke="#a9a79e" stroke-width="8"/><path d="M660 210V580" fill="none" stroke="#fff" stroke-width="6"/>
<path d="M0 70C120 80 200 110 220 180L240 580" fill="none" stroke="#b9a24a" stroke-width="8"/><path d="M0 70C120 80 200 110 220 180L240 580" fill="none" stroke="#e8d36a" stroke-width="5"/>
<path d="M470 210H552" stroke="#7a7a75" stroke-width="7"/><rect x="446" y="203" width="14" height="14" fill="#c8332b"/>
<rect x="300" y="278" width="18" height="14" fill="#ed93b1"/>
<rect x="325" y="278" width="18" height="14" fill="#efc04a"/>
<rect x="350" y="278" width="18" height="14" fill="#9b8fe0"/>
<rect x="375" y="278" width="18" height="14" fill="#5dcaa5"/>
<rect x="400" y="278" width="18" height="14" fill="#ed93b1"/>
<rect x="425" y="278" width="18" height="14" fill="#efc04a"/>
<rect x="275" y="318" width="110" height="50" rx="4" fill="#c8332b"/><circle cx="420" cy="345" r="9" fill="#5f7f99"/><rect x="482" y="298" width="14" height="8" fill="#8a5a34"/><rect x="240" y="396" width="178" height="72" fill="none" stroke="#c8332b" stroke-width="1.5" stroke-dasharray="5 4"/>
<rect x="250" y="418" width="26" height="14" fill="#e2d3b5" stroke="#9a8a6e"/>
<rect x="284" y="418" width="26" height="14" fill="#e2d3b5" stroke="#9a8a6e"/>
<rect x="318" y="418" width="26" height="14" fill="#e2d3b5" stroke="#9a8a6e"/>
<rect x="352" y="418" width="26" height="14" fill="#e2d3b5" stroke="#9a8a6e"/>
<rect x="386" y="418" width="26" height="14" fill="#e2d3b5" stroke="#9a8a6e"/>
<circle cx="453" cy="186" r="9" fill="#d9661a"/><text x="453" y="190" class="w">!</text>
<circle cx="489" cy="285" r="9" fill="#d9661a"/><text x="489" y="289" class="w">!</text>
<circle cx="275" cy="318" r="9" fill="#d9661a"/><text x="275" y="322" class="w">!</text>
<circle cx="178" cy="498" r="9" fill="#d9661a"/><text x="178" y="502" class="w">!</text>
<circle cx="263" cy="448" r="9" fill="#2f6fb3"/><text x="263" y="452" class="w">S</text>
<text x="40" y="150" class="h">Canada</text>
<text x="590" y="120" class="h">USA</text>
<text x="12" y="56" class="m">QEW to Toronto</text>
<text x="484" y="176" class="">Rainbow Bridge</text>
<text x="438" y="198" class="" text-anchor='end'>Border checkpoint</text>
<text x="565" y="236" class="">Niagara Falls, NY</text>
<text x="234" y="258" class="">Clifton Hill strip, Falls After Dark club</text>
<text x="458" y="309" class="" text-anchor='end'>Boat tour dock</text>
<text x="330" y="340" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:14px">Lucky Rapids</text><text x="330" y="357" text-anchor="middle" style="fill:#fff">casino</text>
<text x="420" y="372" class="" text-anchor='middle'>Tower</text>
<text x="570" y="335" class="">American Falls</text>
<text x="460" y="470" class="b">Horseshoe Falls</text>
<text x="652" y="500" class="b" text-anchor='end'>I-190 to Buffalo</text>
<text x="480" y="548" class="b">Niagara River</text>
<text x="285" y="455" class="">Lundy's Lane motels</text>
<text x="30" y="482" class="">Wine country barns</text>
<text x="655" y="24" class="h">N</text>
<path d="M660 28L667 48L660 44L653 48Z"/>
<circle cx="30" cy="603" r="8" fill="#d9661a"/>
<text x="44" y="607" class="">Story mission</text>
<circle cx="170" cy="603" r="8" fill="#2f6fb3"/>
<text x="184" y="607" class="">Safehouse (motel)</text>
<path d="M320 603h30" stroke="#c8332b" stroke-width="1.5" stroke-dasharray="5 4"/>
<text x="358" y="607" class="">Rival turf</text>
<path d="M450 603h30" stroke="#e8d36a" stroke-width="6"/>
<text x="488" y="607" class="">Highway</text>
</svg>
```

## Transit map

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 460">
<style>text{font-family:Arial,Helvetica,sans-serif;fill:#2c2c2a;font-size:12px}.h{font-size:14px;font-weight:700}.w{fill:#fff;font-weight:700;font-size:11px;text-anchor:middle}.b{fill:#0c447c}.m{fill:#5f5e5a}</style>
<rect width="680" height="460" fill="#fff"/><rect x="118" y="336" width="542" height="28" fill="#cfe4f2"/>
<text x="520" y="355" class="b">Lake Ontario</text>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M380 300H100V390H290M380 300L300 270L200 170L170 110" stroke="#1d9e75" stroke-width="5"/><path d="M360 120V285Q360 300 380 300Q400 300 400 285V100" stroke="#ef9f27" stroke-width="5"/><path d="M300 220H600" stroke="#7f77dd" stroke-width="5"/><path d="M345 268H450" stroke="#e24b4a" stroke-width="3" stroke-dasharray="6 4"/></g>
<circle cx="380" cy="300" r="9" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="170" cy="110" r="7" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="290" cy="390" r="7" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="360" cy="120" r="5" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="400" cy="150" r="5" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="400" cy="100" r="5" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="360" cy="220" r="7" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="400" cy="220" r="7" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="300" cy="220" r="5" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<circle cx="600" cy="220" r="5" fill="#fff" stroke="#2c2c2a" stroke-width="1.8"/>
<text x="380" y="326" class="h" text-anchor='middle'>Union</text>
<text x="158" y="114" class="h" text-anchor='end'>Brampton</text>
<text x="290" y="414" class="h" text-anchor='middle'>Niagara Falls</text>
<text x="350" y="124" class="" text-anchor='end'>York U</text>
<text x="410" y="154" class="">North York</text>
<text x="410" y="104" class="">Finch</text>
<text x="352" y="208" class="" text-anchor='end'>St George</text>
<text x="410" y="208" class="">Bloor-Yonge</text>
<text x="300" y="242" class="" text-anchor='middle'>Kipling</text>
<text x="600" y="206" class="" text-anchor='middle'>Scarborough</text>
<text x="458" y="272" class="">King streetcar</text>
<path d="M50 442h26" stroke="#1d9e75" stroke-width="5"/><text x="82" y="446" class="">Commuter train</text>
<path d="M205 442h26" stroke="#ef9f27" stroke-width="5"/><text x="237" y="446" class="">Subway Line 1</text>
<path d="M360 442h26" stroke="#7f77dd" stroke-width="5"/><text x="392" y="446" class="">Subway Line 2</text>
<path d="M515 442h26" stroke="#e24b4a" stroke-width="3"/><text x="547" y="446" class="">Streetcar</text>
</svg>
```

---

# PART 4: WEAPON DATA

Save this as `data/weapons.json`. The numbers are game balance only.

```json
{
  "_slots": ["melee", "pistol", "smg", "shotgun", "rifle", "assault", "sniper", "heavy", "throwable", "gadget"],

  "stick":            { "slot": "melee", "damage": 12, "speed": 0.5, "unlock": "parks_and_ravines", "price": 0, "special": "breaks_after_15_hits" },
  "cricket_bat":      { "slot": "melee", "damage": 30, "speed": 0.8, "unlock": "act1_brampton_park", "special": "six_hit" },
  "switchblade":      { "slot": "melee", "damage": 20, "speed": 0.3, "unlock": "act1_found", "silent": true },
  "hockey_stick":     { "slot": "melee", "damage": 22, "speed": 0.6, "unlock": "winter_outdoor_rinks" },
  "lathi":            { "slot": "melee", "damage": 26, "speed": 0.7, "unlock": "brampton_farm_supply", "price": 40, "special": "hits_two" },
  "belan":            { "slot": "melee", "damage": 10, "speed": 0.5, "unlock": "mom_care_package", "special": "mom_scold_sfx" },
  "snow_shovel":      { "slot": "melee", "damage": 28, "speed": 0.9, "unlock": "winter_houses", "seasonal": "winter" },
  "golf_club":        { "slot": "melee", "damage": 27, "speed": 0.7, "unlock": "oakville_golf_course" },
  "crowbar":          { "slot": "melee", "damage": 25, "speed": 0.6, "unlock": "mississauga_chop_shop", "special": "fast_car_entry" },

  "pistol_9mm":       { "slot": "pistol", "damage": 25, "fireRate": 0.3, "range": 40, "clip": 15, "price": 500, "unlock": "act2_first_gang_job" },
  "taser":            { "slot": "pistol", "damage": 0, "fireRate": 1.5, "range": 8, "clip": 1, "price": 900, "unlock": "act2", "special": "stun_4s", "nonLethal": true },

  "micro_smg":        { "slot": "smg", "damage": 12, "fireRate": 0.07, "range": 25, "clip": 32, "price": 1500, "unlock": "act2", "driveBy": true },

  "pump_shotgun":     { "slot": "shotgun", "damage": 15, "pellets": 8, "fireRate": 0.9, "range": 15, "clip": 6, "price": 2500, "unlock": "act2_late" },

  "hunting_rifle":    { "slot": "rifle", "damage": 70, "fireRate": 1.2, "range": 120, "clip": 5, "price": 1800, "unlock": "outdoor_store", "requiresLicence": true },
  "crossbow":         { "slot": "rifle", "damage": 90, "fireRate": 1.6, "range": 90, "clip": 1, "price": 3000, "unlock": "act3", "silent": true },

  "ak_rifle":         { "slot": "assault", "damage": 30, "fireRate": 0.1, "range": 60, "clip": 30, "price": 4000, "unlock": "act3" },
  "service_rifle":    { "slot": "assault", "damage": 28, "fireRate": 0.09, "range": 75, "clip": 30, "price": null, "unlock": "hamilton_docks_shipment" },

  "sniper_rifle":     { "slot": "sniper", "damage": 150, "fireRate": 1.8, "range": 250, "clip": 1, "unlock": "act3_mission_reward", "scope": true },

  "rocket_launcher":  { "slot": "heavy", "damage": 500, "fireRate": 2.5, "range": 150, "clip": 1, "price": 25000, "unlock": "act3_late", "wantedOnUse": 4 },
  "flamethrower":     { "slot": "heavy", "damage": 8, "fireRate": 0.05, "range": 10, "clip": 200, "price": 18000, "unlock": "act3", "special": "ignite" },
  "minigun":          { "slot": "heavy", "damage": 20, "fireRate": 0.03, "range": 70, "clip": 500, "price": null, "unlock": "final_mission_reward", "wantedOnUse": 3 },
  "puck_launcher":    { "slot": "heavy", "damage": 35, "fireRate": 0.4, "range": 50, "clip": 20, "price": null, "unlock": "secret_closed_arena" },
  "dhol":             { "slot": "heavy", "damage": 0, "fireRate": 2.0, "range": 20, "clip": null, "price": null, "unlock": "rocky_release_party", "special": "npcs_dance_10s", "nonLethal": true },
  "rubber_chicken":   { "slot": "melee", "damage": 1, "speed": 0.4, "price": null, "unlock": "all_50_student_ids", "special": "cops_laugh_no_arrest" },

  "chappal":          { "slot": "throwable", "damage": 2, "range": 15, "clip": 2, "price": 0, "unlock": "act1_start", "special": "stun_1s", "reusable": true },
  "diwali_rockets":   { "slot": "throwable", "damage": 15, "range": 30, "clip": 10, "price": 50, "unlock": "act3_brampton_diwali_stalls", "special": "distract_ai_8s", "seasonal": "fall" },
  "snowball":         { "slot": "throwable", "damage": 1, "range": 20, "clip": 10, "price": 0, "unlock": "winter_anywhere", "special": "stun_0.5s", "seasonal": "winter" },
  "molotov":          { "slot": "throwable", "damage": 40, "range": 25, "clip": 5, "price": 300, "unlock": "act2", "special": "fire_area" },
  "grenade":          { "slot": "throwable", "damage": 120, "range": 30, "clip": 5, "price": 800, "unlock": "act3" },
  "smoke_bomb":       { "slot": "throwable", "damage": 0, "range": 25, "clip": 3, "price": 200, "unlock": "act2", "special": "block_line_of_sight_10s" },
  "remote_car_bomb":  { "slot": "throwable", "damage": 400, "range": 2, "clip": 1, "price": 5000, "unlock": "act3", "special": "plant_and_detonate" },

  "spray_can":        { "slot": "gadget", "unlock": "act2", "special": "tag_turf" },
  "camera":           { "slot": "gadget", "unlock": "act2", "special": "mission_photos_scouting" },
  "drone":            { "slot": "gadget", "unlock": "act2_ministry_mission", "price": 2500, "special": "scout_guards" },
  "parachute":        { "slot": "gadget", "unlock": "act3_helicopters", "price": 500, "special": "skydive" },
  "night_vision":     { "slot": "gadget", "unlock": "act3", "price": 1500, "special": "see_in_dark" }
}
```
