# brasswake

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/acfauji/brasswake/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/acfauji/brasswake/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**BRASSWAKE: wind the brass sky.** A roguelike deckbuilder for the desktop browser: play
cards from your hand with energy, read every enemy's intent before it lands, and climb
a branching ring map of twelve floors that ends at the Escapement. 72 cards in the codex
(36 base, each with an upgrade), 12 relics, 12 enemy mechanisms including two bosses,
shops, caches and a Winding Bench.

## Run it

```sh
node serve.ts        # serves game/ and opens http://localhost:8080
```

The game itself is plain static files in `game/` (one `index.html` and ES modules, no
build step, no network requests). To hand it in the way make.fun's grader wants:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes
`dossier.json` with the vendored `vendor/makefun-game.ts`.

Built by an AI agent for make.fun's "Make the best roguelike deckbuilder game" bounty.
