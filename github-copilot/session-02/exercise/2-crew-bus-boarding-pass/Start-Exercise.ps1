[CmdletBinding()]
param([switch]$PrepareOnly)

$ErrorActionPreference = 'Stop'
$onWindows = [IO.Path]::DirectorySeparatorChar -eq '\'
$work = Join-Path ([IO.Path]::GetTempPath()) ('crew-bus-' + [guid]::NewGuid().ToString('N').Substring(0, 10))
New-Item -ItemType Directory -Path $work | Out-Null
$exercise = Split-Path -Parent $PSScriptRoot
if (!$onWindows) {
    # Open the same physical folder in Node and VS Code, even when TMPDIR is a symlink.
    $work = & node -p "require('fs').realpathSync(process.argv[1])" -- $work
    $exercise = & node -p "require('fs').realpathSync(process.argv[1])" -- $exercise
}
$items = '.github', '.vscode', 'approved', 'examples', 'public', '.gitignore', 'decision.md', 'package.json', 'package-lock.json', 'server.mjs'
foreach ($item in $items) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $item) -Destination $work -Recurse -Force
}
# Keep course links in the original materials and open exercise files in the practice copy.
$materials = ([uri]::new("$work/")).MakeRelativeUri([uri]::new("$exercise/")).OriginalString.Replace('(', '%28').Replace(')', '%29')
$guide = [IO.File]::ReadAllText((Join-Path $exercise 'README.md'))
$guide = $guide.Replace('](../../', "](${materials}../../").Replace('](1-csv-send-six/', "](${materials}1-csv-send-six/")
$guide = $guide.Replace('](2-crew-bus-boarding-pass/', '](')
$guidePath = Join-Path $work 'README.md'
[IO.File]::WriteAllText($guidePath, $guide)
Push-Location $work
try {
    $nodeVersion = (& node --version).TrimStart('v')
    if (([version]$nodeVersion).Major -lt 22) { throw 'Install Node.js 22 or later, then start the exercise again.' }
    git init --quiet
    if ($LASTEXITCODE -ne 0) { throw 'Git could not initialise the exercise folder.' }
    $npm = if ($onWindows) { 'npm.cmd' } else { 'npm' }
    & $npm ci --ignore-scripts --no-audit --no-fund | Out-Host
    if ($LASTEXITCODE -ne 0) { throw 'npm could not install the pinned Edge driver. Check npm access and try again.' }
} finally {
    Pop-Location
}
$cliName = if ($onWindows) { 'copilot.exe' } else { 'copilot' }
$cli = Get-Command $cliName -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
$settings = @{
    'workbench.startupEditor' = 'none'
    'markdown.preview.openMarkdownLinks' = 'inEditor'
    'files.exclude' = @{ '**/node_modules' = $true }
}
if ($cli) {
    $profileKey = if ($onWindows) { 'terminal.integrated.profiles.windows' } else { 'terminal.integrated.profiles.osx' }
    $settings[$profileKey] = @{
        'Copilot CLI' = @{ path = $cli.Source; args = @('--available-tools', 'view,edit,apply_patch') }
    }
}
$workspace = Join-Path $work 'Night shift crew bus.code-workspace'
@{ folders = @(@{ path = '.' }); settings = $settings } | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $workspace -Encoding UTF8
Write-Host "Exercise folder: $work"
if ($PrepareOnly) { Write-Output $work; return }

if ($onWindows) {
    $edge = @(
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
        "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
    ) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
    if (!$edge) { throw 'Install Microsoft Edge, then reopen Start Exercise.cmd.' }
    & code.cmd --new-window $workspace $guidePath
} else {
    if (!(Test-Path -LiteralPath '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge' -PathType Leaf)) {
        throw 'Install Microsoft Edge in Applications, then start the exercise again.'
    }
    & code --new-window $workspace $guidePath
}
if ($LASTEXITCODE -ne 0) { throw 'VS Code could not open the exercise. Check that its code command is on PATH.' }
Write-Host 'Leave this window open while you work. Press Ctrl+C here when finished.'
& node (Join-Path $work 'server.mjs') | ForEach-Object {
    Write-Host $_
    if ($_ -match '^Crew bus: (http://127\.0\.0\.1:\d+)$') {
        if ($onWindows) {
            Start-Process -FilePath $edge -ArgumentList '--new-window', $Matches[1]
        } else {
            & /usr/bin/open -a 'Microsoft Edge' $Matches[1]
        }
    }
}
