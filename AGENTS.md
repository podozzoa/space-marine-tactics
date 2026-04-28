# AGENTS.md – Codex Operating Guide

This file defines how AI coding agents must work inside this repository.

The project follows harness engineering. Do not optimize for feature volume. Optimize for testable validation of the command-delay combat loop.

---

## 1. Mission

Build a minimal tactical combat prototype that validates this core hypothesis:

> Command delay creates tactical tension, not frustration.

Everything in this repository must serve that validation.

---

## 2. Required Reading Order

Before making code changes, read:

1. `docs/00-product-hypothesis.md`
2. `docs/01-validation-harness.md`
3. `docs/02-combat-spec.md`
4. `docs/03-first-mission-spec.md`
5. `docs/04-test-cases.md`
6. `docs/space-marine-command-delay-design-v2.md`

If a referenced document is missing, create the smallest useful version before implementing gameplay systems.

---

## 3. Scope Discipline

### Allowed in current phase

- grid/domain model
- command queue
- delay calculation
- HOLD intent
- PUSH intent
- morale
- suppression
- bounded drift
- deterministic tests
- explainability logs
- first mission test harness

### Not allowed unless explicitly requested

- campaign
- progression
- inventory
- equipment rarity
- skill trees
- cinematic story
- large lore systems
- procedural generation
- multiplayer
- decorative UI polish
- broad engine-specific rewrites

---

## 4. Architecture Rules

Use clean architecture boundaries where practical.

Recommended layers:

```text
domain/
  entities
  value objects
  combat rules
  command delay rules
  drift/failure rules

application/
  use cases
  turn orchestration
  command scheduling

infrastructure/
  persistence
  engine adapters
  random providers
  logging adapters

presentation/
  UI
  scene/view logic
  input adapters
```

Domain logic must not depend on UI, scenes, rendering, or engine-only objects.

---

## 5. Determinism Rules

Core tests must be deterministic.

If randomness is required:

- inject a random provider
- allow fixed seed
- expose deterministic mode for tests
- keep drift bounded
- log drift reason and outcome

Do not hide randomness inside domain entities.

---

## 6. Explainability Rules

Any command delay, drift, degradation, or failure must produce explainability data.

Minimum log fields:

```text
command_id
intent_type
issued_turn
execute_turn
delay_total
delay_breakdown
morale_before
suppression_before
drift_triggered
failure_triggered
reason
```

If the player cannot understand the failure, the system fails the harness.

---

## 7. Testing Requirements

Every gameplay rule added must include tests.

Prioritize tests for:

- base delay
- distance delay
- morale delay
- suppression delay
- execute turn calculation
- command queue eligibility
- drift trigger boundaries
- failure trigger boundaries
- explainability log presence

Do not add mechanics without tests unless explicitly creating a throwaway spike.

---

## 8. Codex Task Style

Use small tasks.

Good task:

```text
Implement command delay calculation from docs/02-combat-spec.md.
Add unit tests for base, distance, morale, and suppression modifiers.
Do not touch UI.
```

Bad task:

```text
Create the whole tactical game.
```

---

## 9. Change Policy

Make the smallest safe change.

Avoid broad rewrites.

Before changing architecture, explain:

- what is wrong with the current structure
- what the new boundary is
- which harness hypothesis it supports

---

## 10. Completion Criteria

A task is complete only when:

- tests pass
- implementation follows docs
- out-of-scope systems were not added
- new behavior is tested
- logs explain delay/drift/failure
- remaining blockers are documented

---

## 11. Core Warning

The enemy is scope creep.

If tempted to add content, ask:

> Does this help prove that command delay feels tense instead of slow?

If the answer is no, do not add it.
