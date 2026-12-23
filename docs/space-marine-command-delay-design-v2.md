# Space Marine Squad Tactics – Command Delay Core v2

Status: superseded on 2026-12-23, kept for history only
Use: Do not implement from this file. The current rules are in `02-combat-spec.md`.

---

## 1. Core Vision

A squad tactics game where the player does not control individual unit actions directly, but issues intent-based commands that are delayed, distorted, and sometimes fail.

The core fun is not executing perfectly.

The core fun is adapting when battlefield pressure bends the plan.

---

## 2. Core Loop

```text
Observe → Issue Intent → Queue Command → Delay → Execute → Drift/Failure → Update State → Adapt
```

Detailed loop:

1. Observe battlefield state
2. Issue squad intent
3. Command enters queue with calculated delay
4. Time advances
5. Eligible commands execute
6. Drift and failure are resolved
7. Morale, suppression, position, and combat state update
8. Player adapts with new commands

---

## 3. Core Entities

### Squad

```text
morale: 0–100
cohesion: 0–100
command_delay_modifier: integer
```

### Unit

```text
id
hp
position: x, y
role: rifle | heavy | scout | sniper
suppression: 0–100
status: normal | suppressed | panicked
```

### Command

```text
id
intent_type: HOLD | PUSH | SUPPRESS
target_position
issued_turn
execute_turn
confidence: 0.0–1.0
delay_breakdown
```

### Battlefield

```text
grid
obstacles
cover_tiles
visibility_map
threat_map
```

---

## 4. Command Delay System

### Base delay

```text
base_delay = 1 turn
```

### Formula

```text
delay =
  base_delay
+ floor(distance / 5)
+ suppression_modifier
+ morale_modifier
+ comms_modifier
```

### Suppression modifier

```text
suppression > 80 → +2
suppression > 50 → +1
otherwise        → +0
```

### Morale modifier

```text
morale < 20 → +2
morale < 40 → +1
otherwise   → +0
```

### Communication modifier

```text
normal    → +0
disrupted → +2
```

### Execution turn

```text
execute_turn = issued_turn + delay
```

---

## 5. Intent System

The MVP uses intent-level commands, not direct low-level action scripting.

### HOLD

Meaning:
- maintain current position
- preserve formation
- fire if enemy is visible and in range
- prefer survival and cover over aggression

Fallback:
- if no valid attack exists, remain in position

### PUSH

Meaning:
- move toward target
- maintain forward pressure
- engage visible enemy if possible
- accept moderate risk to gain ground

Fallback:
- if path is blocked, degrade to HOLD

### SUPPRESS

Meaning:
- prioritize firing over movement
- increase enemy suppression
- reduce enemy effectiveness
- hold or slow enemy movement

MVP note:
- SUPPRESS can be Phase 2 if HOLD and PUSH are not yet stable.

---

## 6. Drift System

Drift is bounded deviation caused by battlefield pressure.

It must never feel like arbitrary chaos.

### Drift trigger

A command may drift if:

```text
suppression > 40
or
morale < 50
```

### Drift chance

```text
drift_chance =
  0.1
+ (suppression / 100) * 0.3
+ (1 - morale / 100) * 0.3
```

### Drift effects

Possible bounded effects:

- position offset by one adjacent valid tile
- command delayed by +1 turn
- intent degraded under panic state

### Drift constraints

- drift must be logged
- drift reason must be explainable
- drift must not teleport units
- drift must not create impossible state
- drift must not bypass deterministic mode in tests

---

## 7. Failure System

Failure is stronger than drift and should be rare in the first slice.

### Low morale

```text
morale < 20 → command ignore chance active
```

MVP value:

```text
30% chance to ignore command
```

### High suppression

```text
suppression > 80 → action delay chance active
```

MVP value:

```text
40% chance to delay action by +1 turn
```

### Rule

Failure must be readable.

Every failed command must log:

- command id
- unit or squad affected
- failure type
- cause
- previous morale/suppression
- resulting state

---

## 8. Turn Execution Model

### Turn flow

1. Player issues commands
2. Commands enter queue
3. System calculates execute_turn
4. Current turn advances
5. Commands with execute_turn <= current_turn execute
6. Movement resolves
7. Collision resolves
8. Combat resolves
9. Drift/failure resolves
10. Morale and suppression update
11. Logs are emitted

### Resolution priority

```text
movement → collision → combat → drift/failure → state update → logs
```

Implementation note:
- domain logic must be testable without engine UI.

---

## 9. Morale System

### Morale decreases

```text
ally death       → -20
under heavy fire → -10
failed command   → -5
```

### Morale increases

```text
enemy kill        → +5
objective success → +10
```

### Morale states

```text
morale < 50 → unstable
morale < 20 → panic
```

---

## 10. Suppression System

Suppression represents the squad or unit being pinned, pressured, or psychologically disrupted by incoming fire.

Initial MVP behavior:

- suppression increases when under fire
- suppression decays slowly each turn if not under fire
- suppression affects delay
- high suppression activates drift/failure checks

Suggested MVP values:

```text
under fire      → +20 suppression
heavy fire      → +35 suppression
end turn decay  → -10 suppression
min             → 0
max             → 100
```

---

## 11. First Mission Shape

The first mission must be designed to expose command delay.

Suggested scenario:

- map: 8x8
- squad: 3 units
- enemy: 2 shooters + 1 suppressor
- objective: hold or clear chokepoint
- expected drama:
  1. player orders PUSH
  2. front unit is suppressed
  3. command delay increases
  4. second unit moves before formation is ready
  5. squad becomes desynced
  6. player adapts with HOLD or reposition

If this scenario is not fun on paper, coding it will not save it.

---

## 12. Success Criteria

The system succeeds if:

- player can explain why a command was delayed
- delayed command creates tactical decision, not irritation
- same plan can produce bounded variation
- replay changes planning behavior
- player thinks at squad-intent level

The system fails if:

- delay feels like input lag
- drift feels like random punishment
- logs do not explain outcomes
- direct unit micromanagement becomes the only viable strategy

---

## 13. Implementation Priority

### Phase 1

- grid system
- command queue
- delay calculation
- HOLD
- PUSH
- deterministic tests

### Phase 2

- suppression
- morale
- drift
- explainability logs

### Phase 3

- SUPPRESS intent
- failure system
- first mission harness

### Phase 4

- UI readability
- player-facing delay breakdown
- playtest instrumentation

---

## 14. Core Rule

Do not add content before the command-delay loop is proven.

This project lives or dies on:

```text
delay feels tense, not slow
```
