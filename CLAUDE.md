# STATUS: A Toronto Story

An open-world browser game. The full design is in `docs/game-brief.md`. Read Part 1 before any work, then the Part 2 sections, maps and weapon data that the current milestone needs.

## Folders
- `docs/`: the brief, the maps, and `protagonist.png` (the look to match)
- `data/`: game content as JSON. `weapons.json` is ready to use.
- `reference/yhellio/`: my earlier game, whose engine and style we reuse. **Read only.** Copy from it, never edit it. Two story pictures are left out, so its bus scene and ending show a missing image.
- The new game goes in the project root: `index.html`, `css/`, `js/`, `vendor/`

## Rules
- Build one milestone at a time, in the order given in section 10 of the brief. Then stop for my feedback.
- Plain JavaScript in separate files with the bundled three.js. No build step and no frameworks. It must work on any static web host.
- Game content belongs in `data/`, not in code.
- Every character is clearly an adult. All brands are fictional.
- Commit after each working step, with a short message. Never commit a broken game.
- Keep `PROGRESS.md` up to date: what works, known bugs, what is next.

## Running and testing
- Run with `python3 -m http.server 8000`, then open http://localhost:8000
- Before calling a milestone done, play it in a real browser from a fresh save, at desktop and phone size. Take screenshots and look at them. The console must have no errors.
- Tell me plainly what does not work.
