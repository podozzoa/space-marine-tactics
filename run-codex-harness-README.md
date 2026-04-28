# Codex Harness Loop Script

## Purpose

This PowerShell script repeatedly runs:

1. test command
2. Codex repair pass
3. test command again

It stops when tests pass, when Codex makes no changes, when Codex fails, or when the maximum iteration count is reached.

## Basic usage

```powershell
.\run-codex-harness.ps1 -TestCommand "dotnet test" -MaxIterations 10
```

## Godot example

```powershell
.\run-codex-harness.ps1 -TestCommand "godot --headless --run-tests" -MaxIterations 10
```

## Unity example

```powershell
.\run-codex-harness.ps1 -TestCommand "Unity.exe -batchmode -projectPath . -runTests -testPlatform EditMode -quit" -MaxIterations 5
```

## Dirty working tree

By default, the script refuses to start if Git has uncommitted changes.

To allow starting with uncommitted changes:

```powershell
.\run-codex-harness.ps1 -AllowDirtyStart -TestCommand "dotnet test"
```

## Notes

- Run from the project root.
- Commit or stash important work before running.
- Keep task documents under `/docs`.
- This is not a guarantee of completion. It is an automation harness with guardrails.
