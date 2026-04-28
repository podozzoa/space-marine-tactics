# Validation Harness – Command Delay System

## Objective
Validate whether command delay creates tactical tension instead of frustration.

---

## Hypotheses

### H1: Command delay creates tension
Players feel pressure from delayed execution, not input lag.

### H2: Delay is explainable
Players can identify why a command was delayed.

### H3: Drift feels fair
Players perceive outcomes as influenced, not random.

### H4: Squad-level thinking emerges
Players think in terms of intent, not unit actions.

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
- Player focuses only on unit micromanagement

---

## Metrics to Log

- issued_turn
- execute_turn
- delay_total
- delay_breakdown (morale/suppression/comms)
- command_success / ignored / delayed
- drift_triggered (bool)
- morale_before / after
- suppression_before / after

---

## Experiment Setup

- 1 map
- 3 units
- 2 enemy types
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