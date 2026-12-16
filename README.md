# NEARLY! — a spot-the-difference gallery

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jhw1106/spot-the-difference-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jhw1106/spot-the-difference-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Six scenes, each hung twice. One of them is lying.

**NEARLY!** is a complete, original spot-the-difference game that plays
offline in a desktop browser from static files — no build step, no network
requests, no image assets. Every scene is painted twice in canvas code, side
by side: the original and its twin, which hides a set of small changes.
Click a difference in **either** picture and gold rings mark it on both,
while the counter at the top keeps score of how many remain.

## The gallery

1. **Farmers' Market Morning** — 5 differences: a sunk sun, a cat in a bow
2. **The Clockmaker's Bench** — 6: a clock an hour out, a striped mug
3. **Winter Train Platform** — 7: a sign missing a letter, a green signal
4. **The Aquarium Tunnel** — 8: a starred turtle, a chest sprung open
5. **Rooftop Observatory** — 9: a blinking owl, a telescope swung over
6. **The Toy Workshop** — 10: a jack-in-the-box awake, a block re-lettered

Scenes unlock in order and grow trickier as the differences multiply and
shrink.

## How it plays

- **Click either picture** — mouse or touch. Found differences ring gold on
  both panels with a tick badge; the big `FOUND n / N` counter and its pips
  track what is still hiding.
- **Against the clock** — each scene has its own time limit and timer bar.
  Wrong clicks cost 75 points and 5 seconds; finds in a row build a streak
  worth up to +250 bonus points each.
- **Three hints per scene** (−150 each): the curator coughs, and a dashed
  halo pulses around one hiding difference on both panels.
- **Flicker comparator** (two charges per scene): the twin strobes over the
  original for a moment, so changed details appear to jump.
- **Stars and bonuses** — accuracy and time bonuses on completion, 1–3 stars
  per scene, a curator grade seal (S/A/B/C), best scores and unlocks kept in
  `localStorage`.
- **Zen mode** — toggle on the scene-select screen for a clock-free hunt with
  no time penalties.
- **Scene select** with painted thumbnails, grades and your star collection;
  pause, restart and a how-to-play card are always one click away.
- **Synthesised sound** (WebAudio, no files): find-chimes climb a pentatonic
  ladder with your streak, wooden knocks for misses, a soft gallery pad
  underneath. `M` mutes.
- **Keyboard**: `H` hint, `F` flicker, arrow keys aim a reticle (`Tab` swaps
  picture, `Enter` guesses), `P`/`Esc` pause, `R` restart, `1`–`6` pick a scene.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html`.

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and `js/`
  (`brush.js` painting kit, `scenes-a/b/c.js` the six scene painters,
  `sound.js` WebAudio synth, `game.js` the gallery engine).
- `main.ts` — the make.fun entry program: copies `game/` + `screenshots/`
  to the output directory and writes `dossier.json` with the vendored
  library in `vendor/makefun-game.ts` (from the competition kit, unchanged).
- `screenshots/` — four real renders of the game (1280×720), taken from its
  deterministic `?shot=cover|play|select|complete` poses.
- `serve.ts` — a tiny standard-library static server for local play.

## License

MIT — see `LICENSE`.
