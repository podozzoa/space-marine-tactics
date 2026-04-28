# Product Hypothesis – Space Marine Squad Tactics

Status: MVP hypothesis
Project stage: Harness engineering / combat slice validation

---

## 1. One-Line Pitch

A small-unit sci-fi tactics game where the player does not directly control every soldier action, but issues intent-based squad commands that are delayed, distorted, and sometimes broken under battlefield pressure.

---

## 2. Core Fantasy

The player is not a fast-clicking operator.

The player is a field commander trying to keep a squad coordinated while suppression, morale, distance, and battlefield uncertainty distort the plan.

The emotional loop is:

```text
Plan → Issue Command → Delay → Plan Breaks → Adapt → Recover
```

---

## 3. Product Hypothesis

Hardcore tactics players who enjoy XCOM, Into the Breach, Darkest Dungeon, and real-time tactics games may want a game that sits between:

- deterministic puzzle tactics
- high-APM real-time control
- RNG-heavy squad survival

The opportunity is not “make a harder tactics game.”

The opportunity is:

> Make command friction itself the tactical object.

---

## 4. Target Player

Primary target:

- hardcore tactics player
- enjoys planning and consequences
- dislikes pure optimization once a perfect move is found
- dislikes frantic RTS micromanagement
- enjoys recovering from imperfect execution
- accepts friction if the reason is readable and fair

Non-target for MVP:

- players looking for cinematic campaign depth first
- players expecting full Warhammer-style army scale
- players who want direct unit micromanagement as the primary fantasy

---

## 5. Problem Statement

Most squad tactics games tend to fall into one of these modes:

1. Perfect-information puzzle solving
   - Once the optimal line is found, tension drops.

2. Pure calculation
   - The battlefield feels too clean and controlled.

3. High-APM real-time control
   - Planning gets buried under execution speed.

This project targets the gap:

> The player made a good plan, the squad tried to execute it, the battlefield bent the plan, and the player had to adapt.

---

## 6. Differentiation

This project is not differentiated by lore, art style, or being “space marines.”

It is differentiated by the command system.

Core differentiators:

- commands execute after delay
- delay has visible causes
- squad morale and suppression affect command reliability
- drift creates bounded deviation
- player adapts to command breakdown instead of directly controlling every action

---

## 7. MVP Promise

The first playable slice must prove one thing:

> Command delay creates tension, not annoyance.

The MVP is successful only if players describe failures as:

- “My timing was wrong.”
- “The squad got suppressed and the plan desynced.”
- “I should have held before pushing.”
- “I want to try that mission again.”

The MVP fails if players describe failures as:

- “The controls are slow.”
- “The game ignored me.”
- “This felt random.”
- “I could not tell why I lost.”

---

## 8. Scope Boundary

### Include in first slice

- one squad
- one small map
- one mission objective
- HOLD and PUSH intents first
- command queue
- command delay calculation
- morale
- suppression
- bounded drift
- explainable logs

### Exclude from first slice

- campaign
- progression
- equipment loot
- large class system
- cinematic story
- faction lore
- procedural generation
- multiplayer
- decorative UI polish

---

## 9. Design Principle

The game is not about executing commands perfectly.

It is about what happens when commands break under pressure.

Every system must support:

```text
Readable friction > random frustration
```

---

## 10. Harness Priority

Do not expand the game until the first combat slice proves:

1. players understand command delay
2. players can explain failures
3. delay changes planning behavior
4. the plan-break-adapt loop is replayable

If these fail, redesign the command system before adding content.
