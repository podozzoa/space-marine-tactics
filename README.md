# Space Marine Squad Tactics – Command Delay Prototype

A harness-engineered tactical game prototype focused on validating one core mechanic:

> Command delay should create tactical tension, not frustration.

This project is not yet a full game. It is a combat-slice experiment.

---

## 1. Project Goal

Build a small sci-fi squad tactics prototype where the player issues intent-based commands instead of directly controlling every unit action.

The first playable slice must validate:

```text
Plan → Command Delay → Plan Breaks → Adapt
```

The prototype should prove whether command friction can be fun, readable, and replayable.

---

## 2. Current Design Pillars

### Intent-based control

The player gives squad-level intentions such as:

- HOLD
- PUSH
- SUPPRESS

### Command delay

Commands do not execute instantly. Delay is calculated from readable battlefield causes such as:

- distance
- suppression
- morale
- communication state

### Bounded drift

Plans may distort under pressure, but not randomly or unfairly.

### Explainable failure

When a command is delayed, degraded, or ignored, the system must log why.

---

## 3. Repository Structure

Recommended structure:

```text
project-root/
  docs/
    00-product-hypothesis.md
    01-validation-harness.md
    02-combat-spec.md
    03-first-mission-spec.md
    04-test-cases.md
    space-marine-command-delay-design-v2.md

  src/ or game/
    domain/
    application/
    infrastructure/
    presentation/

  tests/
    domain/
    application/

  AGENTS.md
  README.md
  run-codex-harness.ps1
```

Engine-specific folders may differ, but domain logic must remain testable without UI or engine scene dependencies.

---

## 4. Documentation Order

Before implementing, read these documents in order:

1. `docs/00-product-hypothesis.md`
2. `docs/01-validation-harness.md`
3. `docs/02-combat-spec.md`
4. `docs/03-first-mission-spec.md`
5. `docs/04-test-cases.md`
6. `docs/space-marine-command-delay-design-v2.md`

The docs define the harness. Implementation must serve the harness, not expand beyond it.

---

## 5. MVP Scope

### Include

- one small combat map
- one squad
- two or three enemy types
- command queue
- command delay calculation
- morale
- suppression
- drift
- tests for core rules
- explainability logs

### Exclude

- campaign
- progression
- inventory
- loot
- cinematic story
- large class system
- multiplayer
- procedural generation
- decorative UI polish

---

## 6. First Engineering Target

The first engineering target is not visuals.

The first target is a deterministic, testable domain model for:

- command creation
- delay calculation
- command scheduling
- command execution eligibility
- morale modifiers
- suppression modifiers
- drift/failure boundaries
- explainability logs

---

## 7. Running the Harness Loop

Place `run-codex-harness.ps1` in the project root.

Example:

```powershell
.\run-codex-harness.ps1 -TestCommand "dotnet test" -MaxIterations 5
```

If the project is not .NET, replace `TestCommand` with the correct engine/test command.

Examples:

```powershell
.\run-codex-harness.ps1 -TestCommand "godot --headless --run-tests" -MaxIterations 5
```

```powershell
.\run-codex-harness.ps1 -TestCommand "npm test" -MaxIterations 5
```

---

## 8. Development Rule

Do not ask Codex to “make the game.”

Ask Codex to implement one harness-bounded unit at a time.

Good:

```text
Implement command delay calculation and tests based on docs/02-combat-spec.md.
Do not add UI.
```

Bad:

```text
Make an XCOM-like game.
```

---

## 9. Definition of Done for Early Work

A change is acceptable only if:

- tests pass
- behavior maps to a documented hypothesis/spec
- new behavior is covered by tests
- failure reasons are logged when relevant
- implementation does not add out-of-scope systems

---

## 10. Core Principle

This project is not about adding more tactical content.

It is about proving that command breakdown under pressure is fun.

If command delay feels like input lag, stop expanding and redesign.
