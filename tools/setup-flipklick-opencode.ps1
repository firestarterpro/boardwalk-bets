param(
  [string]$ConfigDir = (Join-Path $env:USERPROFILE '.config\opencode')
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$srcCmd = Join-Path $repoRoot '.opencode\commands\flipklick-launch.md'
$srcSkill = Join-Path $repoRoot '.opencode\skills\flipklick-launch\SKILL.md'

if (-not (Test-Path $srcCmd) -or -not (Test-Path $srcSkill)) {
  throw "Expected .opencode command and skill files under $repoRoot"
}

$cmdDir = Join-Path $ConfigDir 'commands'
$skillDir = Join-Path $ConfigDir 'skills\flipklick-launch'
New-Item -ItemType Directory -Path $cmdDir -Force | Out-Null
New-Item -ItemType Directory -Path $skillDir -Force | Out-Null

Copy-Item -Path $srcCmd -Destination (Join-Path $cmdDir 'flipklick-launch.md') -Force
Copy-Item -Path $srcSkill -Destination (Join-Path $skillDir 'SKILL.md') -Force

$marker = '<!-- boardwalk-bets:flipklick-launch v1 -->'
$agentsPath = Join-Path $ConfigDir 'AGENTS.md'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$block = @'

<!-- boardwalk-bets:flipklick-launch v1 -->
## Start Protocol Flipklick Launch
When the user says `Start Protocol Flipklick Launch` (or runs `/flipklick-launch`):
1. Load the `flipklick-launch` skill (`~/.config/opencode/skills/flipklick-launch/SKILL.md`).
2. Locate the Desktop `"Boardwalk bets"` checkout of `firestarterpro/boardwalk-bets` (or guide safe cloning without overwriting files).
3. Run `node tools/flipklick-launch.mjs` inside the repo (or from a freshly cloned copy), verify `flipklick` GitHub auth and branch, preserve all uncommitted edits, read `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/MASTER_PLAN.md`, and `docs/CABINET_CATALOG.md`, and present choices A-F.
4. Never trigger GitHub Actions, merge to `main`, deploy, publish, or change permissions without owner approval.
'@

if (Test-Path $agentsPath) {
  $existing = [System.IO.File]::ReadAllText($agentsPath)
  if ($existing -notmatch [regex]::Escape($marker)) {
    [System.IO.File]::WriteAllText($agentsPath, ($existing.TrimEnd() + "`n" + $block.TrimStart() + "`n"), $utf8NoBom)
  }
} else {
  [System.IO.File]::WriteAllText($agentsPath, ($block.TrimStart() + "`n"), $utf8NoBom)
}

Write-Output "INSTALLED: $cmdDir\flipklick-launch.md"
Write-Output "INSTALLED: $skillDir\SKILL.md"
Write-Output "UPDATED  : $agentsPath"
Write-Output "Open a fresh OpenCode session anywhere on this PC and type: Start Protocol Flipklick Launch (or /flipklick-launch)."
