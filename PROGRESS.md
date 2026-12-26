# Progress

## Milestone 2: trouble

Status: finished, waiting for feedback. Next up is Milestone 3 (Act 2 systems, Mission 7 onwards).

### What is new
- **Missions 3 to 6:** Tuition Due, Guaranteed Pass (buy a fake licence or drive the real test), Bike Gone, Borrowed Not Stolen. All of them have checkpoints, and you can replay them from the phone.
- **New places:** the York plaza and Oakville, with gates that open at Missions 5 and 6. Corner stores, gas stations, the college, DriveCheck, the farm store.
- **Fighting:** fists, kicks, blocks, thrown and swung things, guns with aim help, knockdowns with no blood. Weapon wheel, a chest at home for the rest.
- **Police:** one to five stars, witnesses, patrols, foot and car chases, hiding places, masks, traffic stops, a helicopter at five stars. BUSTED goes to the police station, WASTED goes to the hospital. In a mission you can retry or give up.
- **Shops and food:** restaurants, drive-thru, Northern Outfitters coats, real gun licence test, stores you can walk into and rob.
- **People:** Priya (a good delivery zone once a day), Uncle Bobby (boxes to deliver, fake gun licence), Mom's parcel at home after Mission 3 (a belan and three jars of achaar that heal you).
- **Radio:** four stations of original music. The hosts, ads and news are text on screen only.
- **Snowstorms** are thicker, and food cools faster in them.

### Extra keys
Left click or F: hit, fire, throw. Right click or V: block, aim. Hold Tab: weapon wheel. Q: last weapon. R: reload. T: radio. Z: mask. X: achaar. On a phone there are buttons for each.

### Milestone codes
Open **Codes** on the title screen or in the pause menu and type one. It starts in an empty save slot, or asks which one to replace.

| Code | Starts at |
|---|---|
| `milestone1` | A new game, from the airport |
| `milestone2` | Mission 3, with Missions 1 and 2 done and $556 |
| `milestone3` | Missions 1 to 6 done, $1,864 and a real licence. Mission 7 is not built yet, so roam or replay |

The codes live in `data/codes.json`. When a milestone is finished, add the next code there and raise `built`. The eight cheats in the brief (`brampton`, `dosa` and the rest) are not built yet; this box is where phones will enter them.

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

## Next: Milestone 3
See section 10 of `docs/game-brief.md`.
