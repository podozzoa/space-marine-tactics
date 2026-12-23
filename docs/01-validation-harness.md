# Validation Harness – Command Delay System

## Objective
Validate whether command delay creates tactical tension instead of frustration.

---

## Hypotheses

### H1: Command delay creates tension
Players feel pressure from delayed execution, not input lag.

### H2: Delay is explainable
Players can identify why a command was delayed.

### H3: Timeline slips feel fair
Players see why orders or attacks moved, and do not blame luck.

### H4: Squad-level thinking emerges
Players think about how squads combine across turns, not one squad at a time.

---

## Success Criteria

- Player can explain failure cause in 80% of cases
- "This felt unfair" < 30% feedback
- At least 1 replay due to different outcomes
- Player describes system using words like:
  - "timing"
  - "delay"
  - "coordination"

---

## Failure Criteria

- Player reports "controls feel slow"
- Player cannot explain delay cause
- Outcomes feel random
- Player plans only the nearest open turn

---

## Metrics to Log

- mode (with delay / without delay)
- map seed
- result, turns survived, shelters standing
- order edits
- turns of enemy delay caused
- enemies hit by other enemies
- squads lost

---

## Experiment Setup

- seeded 8x8 maps
- 3 squads
- 3 enemy types
- 5 playthroughs per tester

---

## Evaluation

After each run:
- "What went wrong?"
- "Did delay feel fair?"
- "Would you change your plan?"

---

## Decision Rule

If ≥2 hypotheses fail:
→ redesign command system before expanding scope