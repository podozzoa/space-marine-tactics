# First Mission Specification

## Purpose
Validate the command timeline in isolation. Rules and numbers are in `02-combat-spec.md`.

---

## Mission

- 8x8 generated map, 8 turns
- 3 squads: Assault, Artillery, Signals
- 3 enemy types: biter, spitter, brute
- Objective: keep at least 3 of 5 shelters standing

---

## Core Scenario

Initial plan:
- the player sees an attack announced for a later turn
- the player schedules squads to stop or delay it

Expected breakdown:
- a squad is hit and its later orders slip by 1 turn
- or a new enemy arrives and changes the picture
- nearby turns are already locked

Outcome:
- the player reschedules what is still open
- or delays the enemy so that its attack misses or hits another enemy

---

## Comparison Mode

A mode without command delay uses the same squads and actions. It has fewer enemies, because they attack in the turn they announce. Compare feelings about delay, not win rates.

---

## Success Condition

Player experiences:
- plan → break → adapt loop

---

## Failure Condition

- player feels loss was unavoidable
- delay feels like lag
