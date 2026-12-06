$ErrorActionPreference = 'Stop'
$starter = Join-Path $PSScriptRoot 'inspection-photo'
$work = Join-Path ([IO.Path]::GetTempPath()) ('inspection-photo-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
Copy-Item -LiteralPath $starter -Destination $work -Recurse -Force
# Keep course links in the original materials and open exercise files in the practice copy.
$exercise = $PSScriptRoot
if ([IO.Path]::DirectorySeparatorChar -eq '/') {
    $work = & node -p "require('fs').realpathSync(process.argv[1])" -- $work
    $exercise = & node -p "require('fs').realpathSync(process.argv[1])" -- $exercise
}
$materials = ([uri]::new("$work/")).MakeRelativeUri([uri]::new("$exercise/")).OriginalString.Replace('(', '%28').Replace(')', '%29')
$guide = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'README.md'))
$guide = $guide.Replace('](../../', "](${materials}../../").Replace('](inspection-photo/', '](')
$guidePath = Join-Path $work 'README.md'
[IO.File]::WriteAllText($guidePath, $guide)
Write-Host "Your exercise folder is $work"
code -n $work $guidePath
if ($LASTEXITCODE -ne 0) { throw "Open $work in VS Code to begin." }
