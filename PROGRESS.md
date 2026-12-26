# Progress

## Milestone 1: vertical slice

Status: finished, waiting for feedback. Next up is Milestone 2.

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
- Milestone 2: police, fighting, weapons and the weapon wheel, hospital and jail, shops, radio, Missions 3 to 6.
- Later: the other districts, properties, dating, casino, boats, aircraft, cheats.

### Where things are
- `data/`: missions, dialogue, people, cars, food, places and settings
- `js/game.js`: the main loop. `js/missions.js` runs the steps written in `data/missions.json`.
- `reference/` is ignored by git on purpose: the repo is public and that game is private.

## Next: Milestone 2
See section 10 of `docs/game-brief.md`.
