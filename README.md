# Ashborn

An occult idle game about a soul called back into flesh again and again. Pick a calling and a discipline, watch an alchemical sigil burn out as you age, and return stronger through seven prestige layers.

The game ships as **one self-contained HTML file** (`dist/index.html`). The source is split into smaller files under `src/`, and `build.js` inlines them back together.

## Layout

```
src/
  index.html            HTML shell: head, page markup, dialogs. Holds two markers:
                        <!-- build:css --> and <!-- build:js -->
  css/style.css         all styles
  js/                   game code, concatenated in file-name order
    01-data.js          constants and content: jobs, skills, lodging, rites, planes, bargains, covenants, ordeals, omens...
    02-layer-rules.js   layer rules: time speed, Orrery, Apotheosis, Great Work, Bloodline, Unbinding
    03-state.js         state shape (DEF), migration, save/load, core lookups
    04-guilds.js        Guild ranks and Deeds
    05-economy.js       pacing, costs, ash/sigil formulas, money formatting
    06-life.js          the tick, death, rebirth and every prestige reset
    07-dialogs.js       confirmations, layer news, death dialog, offline time
    08-draw-themes.js   cosmic, divine, void and ending visuals
    09-draw-sigil.js    the life-meter sigil
    10-ash-tree.js      the Ash Tree
    11-panel-items.js   job/skill rows
    12-panel-guilds.js  Guild and Deed panels
    13-panels.js        tab panels
    14-render-input.js  render() and click handling
    15-settings.js      export/import, reset
    15b-backup.js       rolling backups (browser + Claude account), restore, export reminder
    16-main.js          game loop and startup
build.js                builds dist/index.html
dist/index.html         the built game (committed, ready to publish)
tools/                  bots and save tools (need puppeteer-core and Chrome)
saves/                  test saves (ASHBORN1: export codes)
```

## Build

```
node build.js                # writes dist/index.html
node build.js some/path.html # or anywhere else
```

No dependencies. The build wraps all JS in a single `{ ... }` block inside one `<script>`, exactly like the original single file, so top-level names stay private and every file shares one scope. That means the files are **not** standalone modules: always open the built file, not `src/index.html`.

Rebuild and commit `dist/index.html` with every change so it is always ready to publish.

## Saves

The game saves to `localStorage` under the key `ashborn.v1`. Export codes are `ASHBORN1:` followed by base64 JSON. Keep internal ids stable: old saves depend on them.

## Tools

`npm install` once (gets `puppeteer-core`). The tools use Chrome at `/usr/bin/google-chrome`; set `CHROME=/path/to/chrome` to use another.

| Command | What it does |
| --- | --- |
| `npm run check` | Build, then load every save in `saves/` and report errors |
| `node tools/sim-lives.js [lives] [file]` | Bot plays N lives fast and prints hours at 1x |
| `node tools/sim-idle.js [checkin min] [max h] [file]` | Bot that checks in every N minutes |
| `node tools/mkend.js` / `mkend7.js` | Regenerate `saves/endgame-test.txt` |
| `node tools/fixday.js` | Set the endgame save so its life ends ~150 s after loading |

Bots read `dist/index.html` by default, so build first.
