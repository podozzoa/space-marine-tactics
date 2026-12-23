# Combat Specification

Status: provisional. Chosen on 2026-12-23, to be reviewed once playtest results exist.
Reference implementation: `prototypes/three-turns-ahead/engine.js`. If this file and the engine disagree, treat it as a bug and fix one of them.

This replaces the earlier rules based on distance, suppression, morale and random drift.

---

## Goal

Orders are scheduled on a visible timeline. The player wins by planning ahead and by pushing the enemy's timeline back.

Player orders never fail or drift by chance.

---

## Battle

- 8x8 grid, 8 turns
- 5 shelters with 2 HP each
- 4 rocks (block movement and spitter shots), 3 pits
- Loss: 3 shelters destroyed, or all squads down
- Win: turn 8 ends without a loss

### Map fairness

A generated map is used only if, when the player gives no orders:

- the shelters lose 1 or 2 HP in total by the end of turn 3
- the battle is lost, but not before turn 7

At most 2 shelters may stand in the top 4 rows, on the enemy side. If 400 attempts find no such map, the next valid map is used.

---

## Squads

Each squad has 3 HP. One order is an optional move followed by an optional action.

| Squad | Lead | Move | Action |
|---|---|---|---|
| Assault (돌격조) | 1 | 4 | Charge: dash up to 3 tiles in a line, deal 1 damage to the unit it meets and push it 1 tile |
| Artillery (포격조) | 2 | 2 | Shell: range 2-5, 2 damage on the target tile, 1 damage to units on the 4 adjacent tiles |
| Signals (통신조) | 1 | 3 | Jam: range 1-3, delay an enemy's announced attack by 2 turns |

Squad actions can also damage friendly squads. Shells and pushes can damage shelters.

---

## Command Delay

An order can be set or changed only for turns where:

```text
turn >= current_turn + lead
turn <= 8
```

Nearer turns are locked. Lead is fixed per squad and always shown.

---

## Timeline Slip

| Cause | Effect |
|---|---|
| Squad takes damage | All its orders after the current turn move 1 turn later |
| Enemy with an announced attack takes damage | The attack moves 1 turn later |
| Enemy with an announced attack is jammed | The attack moves 2 turns later |

- Each cause applies at most once per unit per turn. Damage and jamming can both apply.
- Orders that move past turn 8 are lost.
- A squad that goes down loses all its orders.

---

## Enemies

An enemy without a pending attack moves at the start of a turn, then announces an attack if it has a worthwhile target.

| Enemy | HP | Move | Lead | Attack |
|---|---|---|---|---|
| Biter (물어뜯는 놈) | 2 | 3 | 1 | 1 damage, adjacent tile |
| Spitter (뱉는 놈) | 2 | 2 | 2 | 1 damage, first obstacle in a line |
| Brute (부수는 놈) | 4 | 2 | 2 | 2 damage, two tiles in a line |

- The direction and turn of an attack are visible.
- The direction is fixed. If the enemy is pushed, the attack comes from its new tile.
- Enemies can damage each other.

### Arrivals

The battle starts with 1 biter and 1 spitter. Landing tiles are shown at the start of the turn, and enemies land at its end.

| Turn | Arrivals |
|---|---|
| 1 | biter |
| 2 | brute, biter |
| 3 | biter, biter |
| 4 | spitter, brute |
| 5 | biter, biter, biter |
| 6 | biter, biter, biter |

A unit standing on a landing tile takes 1 damage and blocks that arrival.

---

## Push

- Into a free tile: the unit moves.
- Into a pit: the unit is destroyed.
- Into anything else: the pushed unit takes 1 damage, and so does a unit or shelter it hits.

---

## Turn Order

1. Squad orders for this turn: Assault, Artillery, Signals
2. Enemy attacks due this turn, in order of arrival. Each enemy carries a label (가, 나, 다 ...) that shows this order
3. Arrivals
4. Loss and win check
5. Next turn begins: enemies without a pending attack move and announce, new landing tiles appear

The screen lists these steps in order for the selected turn, and highlights the current step during playback.

If an order's destination is unreachable, the squad moves to the closest reachable tile. If a target is out of range, the action does nothing. Both are logged.

---

## Determinism

- The same map seed and the same plan always give the same result.
- Seeded randomness is used only for the map, enemy decisions and arrival tiles.
- The preview uses only what the player can already see. It excludes future enemy decisions and arrivals.

---

## Open Questions for Playtesting

- Does the fixed delay feel tense or slow?
- Is it too easy for careful players? Careful bots still win over 90% of games, although fewer shelters survive.
- Is pressure missing? If so, test a visible, non-random suppression rule next.
