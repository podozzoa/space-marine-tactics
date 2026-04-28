You are working inside a local game project.

This project must follow harness engineering discipline.

Read these documents first if they exist:
- docs/00-product-hypothesis.md
- docs/01-validation-harness.md
- docs/02-combat-spec.md
- docs/03-first-mission-spec.md
- docs/04-test-cases.md
- docs/space-marine-command-delay-design-v2.md
- AGENTS.md
- README.md

Current automation iteration: 1

The test command failed:
dotnet test

The test output is in:
D:\RYKIM\1.Solution\Test\Game\.harness-runs\20260428-103927\iteration-01-test.log

Task:
1. Inspect the failing tests/build output.
2. Make the smallest safe change that moves the project toward the harness goal.
3. Prioritize domain logic, deterministic tests, and clean architecture boundaries.
4. Do not add campaign, progression, story, equipment systems, or decorative UI.
5. Preserve or improve existing tests.
6. If a spec is missing, create the smallest necessary spec file before implementing.
7. If the task is impossible because project setup is absent, create only the minimal scaffold needed to run tests.

Definition of done:
- The test command should pass, or there should be a clearly documented blocker.
- Any new behavior must be covered by tests.
- Logs or comments should explain command delay reasons when relevant.
- Avoid broad rewrites.

After making changes, summarize:
- what changed
- why it changed
- which harness hypothesis it supports
- what remains
