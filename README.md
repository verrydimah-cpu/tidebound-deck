# tidebound-deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/verrydimah-cpu/tidebound-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/verrydimah-cpu/tidebound-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Tidebound — The Drowned Deck** is a complete roguelike deckbuilder set in a
flooded, sunken library. You are the tide-witch archivist, descending thirteen
floors of drowned stacks with a deck of tide-ink cards. Every room is a choice
on a branching chart — battles, elites, rest nooks, Madame Moth's shop,
mystery events, sunken strongboxes — and at the bottom waits the Leviathan
Librarian, a three-phase boss in spectacles and a crown of keys.

## The game

- **Branching descent** — a 13-floor chart of battles, elites, rests, shops,
  events and treasure, ending in a boss fight. Paths are drawn; glowing rooms
  are reachable; a depth meter tracks your fathoms.
- **28 original cards** across attacks, skills and Chant powers, in three
  rarities, all upgradeable. Build around **Brine** poison, Block walls,
  Strength scaling, Vulnerable combos, card draw and Energy engines — including
  an X-cost finisher, *Tide of Teeth*.
- **Keywords with tide flavour** — *Sink* (removed after use), *Foam*
  (dissolves if unplayed), *Anchored* (starts in hand), *Chant* (lasting
  powers). Every card has procedural parchment-and-ink art.
- **13 hand-drawn vector creatures** — Ink Jellies, a Lantern Angler, Crab
  Knights in plumed helms, Moth Librarians with spectacles, a Barnacle Golem,
  Shelf Wraiths, two elites and the Leviathan Librarian. Enemy **intents** are
  shown above every guardian, so every turn is a real decision.
- **12 relics, 5 potions, a shop** (buy cards/relics/potions, pay to forget a
  card), **rest sites** (heal or upgrade), **four story events** with choices,
  treasure, gold, and full win/lose run summaries with score.
- **Feel** — god rays, rising bubbles, glowing plankton, silhouetted shelves,
  floating damage numbers, screen shake, particles, a fanned hand with hover
  lift, and fully synthesized WebAudio (card whooshes, hits, coins, a deep
  ambient drone) — no audio or image files at all.
- **Seeded runs** — pass `?seed=123` for a deterministic descent.

## Controls

- **Mouse** — click rooms, cards, targets, buttons. Hover cards to lift them;
  hover relics and potions for tooltips; click a potion in combat to drink it.
- **Keys** — `1`–`9` play cards, `E` / `Space` end turn, `D` deck viewer,
  `H` help, `M` mute, `Esc` closes panels and cancels targeting.

## Run it

```sh
node serve.ts # open http://localhost:8080
```

Pure vanilla JavaScript and canvas 2D, ES modules, no libraries and no network
requests — it plays fully offline from static files.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
