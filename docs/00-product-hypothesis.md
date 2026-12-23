# Product Hypothesis – Space Marine Squad Tactics

Status: MVP hypothesis
Project stage: Harness engineering / combat slice validation

---

## 1. One-Line Pitch

A small-unit sci-fi tactics game where the player schedules squad orders turns ahead on a visible timeline, and wins by pushing the enemy's timeline back.

---

## 2. Core Fantasy

The player is not a fast-clicking operator.

The player is a field commander who must commit to orders early, then keep the plan together as hits and new enemies shift the schedule.

The emotional loop is:

```text
Read Enemy Timeline → Schedule Orders → Get Hit or Surprised → Orders Slip → Reschedule → Recover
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

- orders are scheduled 1 or 2 turns ahead, and nearer turns are locked
- enemy attacks are visible on the same timeline
- hits push scheduled orders and attacks back
- delaying an enemy can make it hit another enemy
- player orders never fail by chance

---

## 7. MVP Promise

The first playable slice must prove one thing:

> Command delay creates tension, not annoyance.

The MVP is successful only if players describe failures as:

- “My timing was wrong.”
- “The squad got hit and its orders slipped a turn.”
- “I should have delayed that attack first.”
- “I want to try that mission again.”

The MVP fails if players describe failures as:

- “The controls are slow.”
- “The game ignored me.”
- “This felt random.”
- “I could not tell why I lost.”

---

## 8. Scope Boundary

### Include in first slice

- three squads
- one small map size
- one mission objective
- order timeline with fixed delay per squad
- visible enemy attacks
- timeline slip on damage and jamming
- explainable logs

### Exclude from first slice

- campaign
- progression
- equipment loot
- large class system
- cinematic story
- faction lore
- procedural generation beyond simple seeded maps
- multiplayer
- decorative UI polish

---

## 9. Design Principle

The game is about committing early and adapting when the schedule shifts.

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
