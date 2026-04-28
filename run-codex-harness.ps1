param(
    [int]$MaxIterations = 10,
    [string]$TestCommand = "dotnet test",
    [string]$CodexModel = "",
    [switch]$AllowDirtyStart,
    [switch]$SkipGitRepoCheck
)

$ErrorActionPreference = "Stop"

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "============================================================"
    Write-Host $Title
    Write-Host "============================================================"
}

function Assert-CommandExists {
    param([string]$CommandName)

    $cmd = Get-Command $CommandName -ErrorAction SilentlyContinue
    if (-not $cmd) {
        throw "Required command not found: $CommandName"
    }
}

function Get-GitStatusShort {
    try {
        return git status --short
    } catch {
        return ""
    }
}

function Save-Text {
    param(
        [string]$Path,
        [string]$Text
    )
    $parent = Split-Path -Parent $Path
    if ($parent -and -not (Test-Path $parent)) {
        New-Item -ItemType Directory -Force -Path $parent | Out-Null
    }
    Set-Content -Path $Path -Value $Text -Encoding UTF8
}

function Invoke-LoggedCommand {
    param(
        [string]$Command,
        [string]$LogPath
    )

    Write-Host "Running: $Command"
    cmd /c "$Command" *> $LogPath
    return $LASTEXITCODE
}

function Build-CodexPrompt {
    param(
        [int]$Iteration,
        [string]$TestCommand,
        [string]$TestLogPath
    )

@"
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

Current automation iteration: $Iteration

The test command failed:
$TestCommand

The test output is in:
$TestLogPath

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
"@
}

Write-Section "Codex Harness Loop"

Assert-CommandExists "git"
Assert-CommandExists "codex"

$repoCheckArgs = ""
if ($SkipGitRepoCheck) {
    $repoCheckArgs = "--skip-git-repo-check"
}

$root = (Get-Location).Path
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$runDir = Join-Path $root ".harness-runs\$timestamp"
New-Item -ItemType Directory -Force -Path $runDir | Out-Null

Write-Host "Project: $root"
Write-Host "Run logs: $runDir"
Write-Host "Test command: $TestCommand"
Write-Host "Max iterations: $MaxIterations"

if (-not $AllowDirtyStart) {
    $dirty = Get-GitStatusShort
    if ($dirty) {
        Write-Host ""
        Write-Host "Git working tree is not clean:"
        Write-Host $dirty
        throw "Refusing to start with dirty working tree. Commit/stash changes first, or pass -AllowDirtyStart."
    }
}

$summaryPath = Join-Path $runDir "summary.md"
Save-Text $summaryPath "# Codex Harness Run`n`nStarted: $(Get-Date -Format o)`n`n"

for ($i = 1; $i -le $MaxIterations; $i++) {
    Write-Section "Iteration $i / $MaxIterations"

    $testLog = Join-Path $runDir ("iteration-{0:D2}-test.log" -f $i)
    $codexPromptPath = Join-Path $runDir ("iteration-{0:D2}-prompt.md" -f $i)
    $codexLog = Join-Path $runDir ("iteration-{0:D2}-codex.log" -f $i)

    $testExit = Invoke-LoggedCommand -Command $TestCommand -LogPath $testLog

    if ($testExit -eq 0) {
        Write-Host "Tests passed."
        Add-Content -Path $summaryPath -Encoding UTF8 -Value "## Iteration $i`n`n✅ Tests passed.`n"
        exit 0
    }

    Write-Host "Tests failed. Exit code: $testExit"
    Add-Content -Path $summaryPath -Encoding UTF8 -Value "## Iteration $i`n`n❌ Tests failed. Codex repair attempt started.`n`nTest log: `$testLog`n"

    $prompt = Build-CodexPrompt -Iteration $i -TestCommand $TestCommand -TestLogPath $testLog
    Save-Text -Path $codexPromptPath -Text $prompt

    $modelArg = ""
    if ($CodexModel -and $CodexModel.Trim().Length -gt 0) {
        $modelArg = "-m `"$CodexModel`""
    }

    $codexCommand = "codex exec $repoCheckArgs $modelArg -- `"$prompt`""
    Write-Host "Running Codex repair..."
    cmd /c "$codexCommand" *> $codexLog
    $codexExit = $LASTEXITCODE

    if ($codexExit -ne 0) {
        Write-Host "Codex exited with non-zero code: $codexExit"
        Add-Content -Path $summaryPath -Encoding UTF8 -Value "Codex failed. Exit code: $codexExit`n`nCodex log: `$codexLog`n"
        throw "Codex failed during iteration $i. See log: $codexLog"
    }

    $status = Get-GitStatusShort
    Add-Content -Path $summaryPath -Encoding UTF8 -Value "Codex completed.`n`nChanged files:`n```text`n$status`n```n"

    if (-not $status) {
        Write-Host "Codex made no file changes."
        Add-Content -Path $summaryPath -Encoding UTF8 -Value "`n⚠️ Codex made no changes. Stopping to avoid useless loop.`n"
        throw "Codex made no changes. See logs in $runDir"
    }
}

Write-Section "Max iterations reached"

$finalTestLog = Join-Path $runDir "final-test.log"
$finalExit = Invoke-LoggedCommand -Command $TestCommand -LogPath $finalTestLog

if ($finalExit -eq 0) {
    Write-Host "Tests passed after max-iteration loop."
    Add-Content -Path $summaryPath -Encoding UTF8 -Value "`n✅ Final tests passed.`n"
    exit 0
}

Add-Content -Path $summaryPath -Encoding UTF8 -Value "`n❌ Max iterations reached and tests still fail.`nFinal test log: `$finalTestLog`n"
throw "Max iterations reached and tests still fail. See: $summaryPath"
