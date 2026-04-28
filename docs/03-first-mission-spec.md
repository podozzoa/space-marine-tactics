# First Mission Specification

## Purpose
Validate command delay loop in isolation.

---

## Map

- size: 8x8 grid
- terrain:
  - cover tiles
  - open tiles
- 1 chokepoint

---

## Player Squad

- size: 3 units
- roles:
  - rifle
  - heavy
  - scout

---

## Enemy

- 2 types:
  - basic shooter
  - suppressor

---

## Objective

- clear enemy OR
- hold position for 5 turns

---

## Core Scenario

Initial plan:
- player orders PUSH toward chokepoint

Expected breakdown:
- front unit suppressed
- delay increases
- second unit moves early
- formation breaks

Outcome:
- player adapts with HOLD or reposition

---

## Success Condition

Player experiences:
- plan → break → adapt loop

---

## Failure Condition

- player feels loss was unavoidable
- delay feels like lag