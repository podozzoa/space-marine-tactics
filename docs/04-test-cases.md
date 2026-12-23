# Test Cases – Command Timeline

Rules are in `02-combat-spec.md`. Automated tests are in `prototypes/three-turns-ahead/engine.test.js`.

---

## Covered by automated tests

| # | Case | Expected |
|---|---|---|
| 1 | Same map and same plan | Same result |
| 2 | Turn 1, order for Assault | Turn 1 locked, turn 2 open |
| 3 | Turn 1, order for Artillery | Turn 2 locked, turn 3 open |
| 4 | No-delay mode, turn 1 | Turn 1 open |
| 5 | Enemy with an announced attack is hit | Attack moves 1 turn later |
| 6 | Enemy with an announced attack is jammed | Attack moves 2 turns later |
| 7 | Squad is hit | Its future orders move 1 turn later |
| 8 | Enemy attack lands on another enemy | That enemy takes damage |
| 9 | Enemy is pushed into a pit | Enemy is destroyed |

---

## Not yet automated

| # | Case | Expected |
|---|---|---|
| 10 | Squad is hit twice in one turn | Orders move only 1 turn |
| 11 | Enemy is hit and jammed in one turn | Attack moves 3 turns later |
| 12 | Order slips past turn 8 | Order never runs |
| 13 | Unit stands on a landing tile | Unit takes 1 damage, arrival is blocked |
| 14 | Third shelter falls on turn 8 | Loss, not win |
| 15 | Squad orders slip | Log states the reason |
