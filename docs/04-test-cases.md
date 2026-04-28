# Test Cases – Command System

---

## Test 1: Base Delay

Input:
- distance = 0
- morale = 100
- suppression = 0

Expected:
delay = 1

---

## Test 2: Distance Delay

distance = 10

Expected:
delay = 1 + 2

---

## Test 3: Suppression Delay

suppression = 60

Expected:
+1 delay

---

## Test 4: Morale Delay

morale = 30

Expected:
+1 delay

---

## Test 5: Command Execution

issued_turn = 1
delay = 2

Expected:
execute_turn = 3

---

## Test 6: Drift Trigger

suppression = 70

Expected:
drift possible

---

## Test 7: Failure Condition

morale = 10

Expected:
command ignored chance active

---

## Test 8: Determinism

Same input:
→ same output (without drift)

---

## Test 9: Drift Variance

Same input + drift:
→ bounded variation only

---

## Test 10: Explainability

Log must include:
- delay reason
- drift reason