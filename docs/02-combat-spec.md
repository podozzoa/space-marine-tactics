# Combat Simulation Specification

## Goal
Define deterministic + controlled stochastic combat behavior.

---

## Command Delay

base_delay = 1

delay =
  base_delay
+ floor(distance / 5)
+ suppression_modifier
+ morale_modifier

---

## Modifiers

### Suppression
> 50 → +1  
> 80 → +2  

### Morale
< 40 → +1  
< 20 → +2  

---

## Execution

execute_turn = issued_turn + delay

---

## Intents

### HOLD
- no movement
- attack if enemy visible

### PUSH
- move toward target
- engage enemy
- fallback: HOLD if blocked

---

## Drift

Trigger:
- suppression > 40
- morale < 50

Chance:
0.1 + suppression*0.003 + (1 - morale/100)*0.3

---

## Drift Effects

- position offset ±1 tile
- +1 delay (20%)
- downgrade intent (panic state)

---

## Failure

morale < 20 → 30% ignore  
suppression > 80 → 40% delay  

---

## Turn Order

1. Issue commands
2. Queue
3. Execute eligible commands
4. Movement
5. Combat
6. Drift/failure
7. State update

---

## Resolution Priority

movement → collision → combat → state update