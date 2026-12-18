# best-card-game-makefun

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kazeokhairan-cyber/best-card-game-makefun/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kazeokhairan-cyber/best-card-game-makefun/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**EMBERFALL DUEL** — a 1v1 elemental card duel in the browser. Four elements
(Ember, Wave, Thorn, Star — each with its own colour and shape), a hand of
big readable cards, and a rival whose next move is always telegraphed:
*"TIDE REVENANT will strike for 9 — shield or stun to counter!"*

- **Combos:** play two cards of one element in a turn for a combo (Ember
  burns, Wave draws + shields, Thorn heals + thorns, Star surges energy).
  Opposite pairs fuse into named reactions: Ember+Wave = STEAM BURST,
  Thorn+Star = BLOOM NOVA, Ember+Thorn = WILDFIRE, Wave+Star = MOON TIDE.
- **Counterplay:** shield is a one-turn answer to the telegraph; Frost Lock
  stuns the rival's move away entirely; thorns punish every hit.
- **The ladder:** beat the Cinder Whelp, the Tide Revenant and the Thorn
  Sovereign back to back (healing +8 between duels) to take the Ember Crown.
- **Relic draft:** after each win, draft 1 of 3 relics (Ember Heart, Tide
  Charm, Thorn Crown, Star Lens, Phoenix Feather, Sun Sigil) that bend the
  rules for the rest of the run — build your way up the ladder.
- **Enrage:** from turn 7 the rival's strikes grow +2 every turn, with the
  countdown on the table — stall and the telegraph outgrows your shield.
- **Rarity:** rare cards wear a bright silver frame, epics a glowing gold
  one; every card carries a painted scene of its element.
- Cards slide, flip and fly; damage numbers burst; combos banner across the
  table; synthesised WebAudio snaps, hits, chimes and a quiet duel loop.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and press START THE DUEL. Click a card (or
press 1–7) to play it, Enter/Space or the big round button ends your turn,
R restarts, M mutes. No install, no network — plain static files under
`game/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
