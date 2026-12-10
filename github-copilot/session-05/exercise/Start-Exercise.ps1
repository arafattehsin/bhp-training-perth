$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'monthly-spending'
$folder = Join-Path ([System.IO.Path]::GetTempPath()) ('monthly-spending-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
Get-Command git -ErrorAction Stop | Out-Null
New-Item -ItemType Directory -Path $folder | Out-Null
Get-ChildItem -LiteralPath $source -Force | Copy-Item -Destination $folder -Recurse -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'README.md') -Destination $folder
# The app can open a new worktree. Include the extension and the notes in its starting commit.
git -C $folder init --quiet
if ($LASTEXITCODE -ne 0) { throw 'Git could not prepare the practice folder.' }
git -C $folder -c core.autocrlf=false add --all
if ($LASTEXITCODE -ne 0) { throw 'Git could not add the exercise files.' }
git -C $folder -c user.name='Workshop' -c user.email='workshop@example.invalid' -c commit.gpgSign=false commit --quiet -m 'Start the monthly spending exercise'
if ($LASTEXITCODE -ne 0) { throw 'Git could not save the starting point.' }
Write-Host "In GitHub Copilot, choose Add local folder or repository and select:"
Write-Host $folder
try { Set-Clipboard -Value $folder; Write-Host 'The folder path is also on your clipboard.' } catch { Write-Host 'Copy the path above.' }
