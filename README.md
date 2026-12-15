# Double Take — Spot the Difference

Two pictures. Seven sneaky changes. A complete spot-the-difference game that runs
entirely offline in a desktop browser: no build step, no libraries, no network requests,
no external assets — every scene is hand-drawn inline SVG.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` directly in Chrome.

## The pictures

| Picture | Difficulty | The scene |
| --- | --- | --- |
| Harbor Lighthouse | Easy | A sleepy port, a sailboat, and one proud lighthouse |
| Autumn Farm | Medium | Harvest time: barn, windmill, tractor, and an innocent cow |
| Rooftop Garden | Hard | Dusk over the city, string lights, a cat, and a telescope |

Each picture hides exactly **7 differences** — colour swaps, vanished objects, extra
visitors, things that moved. Click a difference on **either** panel to mark it.

## Features

- Level select with live scene previews, difficulty badges, and saved best scores/stars
- Found counter with progress dots and bar, timer, mistake counter, live score
- Three hints per picture (a pulsing ring), wrong-click feedback with shake + ✕
- Score from finds, speed, mistakes, and hints; 1–3 star rating
- Confetti win screen listing all seven differences, next / replay / levels
- Best scores in `localStorage`, optional WebAudio blips with a mute toggle
- Animated scenes: drifting clouds, bobbing boat and buoy, spinning windmill,
  twinkling stars, flickering string lights, swaying flowers
- Keyboard: `H` for a hint, `Esc` back to levels

## Layout

```
main.ts            hand-in program: copies game/ + screenshots/, writes dossier.json
serve.ts           tiny static server for local play
vendor/            vendored make.fun dossier library (unchanged)
game/index.html    page shell
game/styles.css    all styling
game/scenes.js     the three SVG scenes + difference catalogue
game/game.js       game logic
screenshots/       4 real gameplay captures (first by name is the cover)
```

Screenshot states are reproducible with URL presets, e.g.
`?level=1&found=4&time=83&hint=1` or `?level=2&screen=win&time=132`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
