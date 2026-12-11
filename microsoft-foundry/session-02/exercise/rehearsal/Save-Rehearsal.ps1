#Requires -Version 7.2
[CmdletBinding()]
param([Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$Source)
$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:5187'
$config = Invoke-RestMethod "$base/api/exercise"
if (!$config.live) { throw 'Capture needs a live station. Start the prepared participant station first.' }
$revised = "$($config.instruction) $($config.addition)"
$runs = [Collections.Generic.List[object]]::new()
$clock = [Diagnostics.Stopwatch]::StartNew()
function Save-Run($Email, [string]$Path, [string]$Instruction) {
    $body = @{ instruction = $Instruction } | ConvertTo-Json -Compress
    $result = Invoke-RestMethod "$base/api/review/$($Email.id)/$Path" -Method Post -ContentType 'application/json' -Body $body
    $runs.Add([ordered]@{ emailId = $Email.id; emailBody = $Email.body; instruction = $Instruction; result = $result })
    Write-Host "$($Email.supplier) / $Path / $($result.model) / $($result.status) / $($result.elapsedMs) ms"
}
$first = $config.emails | Where-Object id -eq 'coast'
Save-Run $first 'fixed' $config.instruction
foreach ($email in @($first) + @($config.emails | Where-Object id -ne 'coast')) {
    foreach ($path in 'fixed','router','decision') {
        $instruction = if ($path -eq 'decision') { $config.question } else { $revised }
        Save-Run $email $path $instruction
    }
}
$summary = foreach ($group in ($runs | Group-Object { "$($_.result.path) / $($_.result.model)" })) {
    $items = @($group.Group | ForEach-Object result)
    [ordered]@{ pathAndModel = $group.Name; calls = $items.Count;
        inputTokens = ($items | Measure-Object inputTokens -Sum).Sum; outputTokens = ($items | Measure-Object outputTokens -Sum).Sum
        callsWithoutUsage = @($items | Where-Object { $null -eq $_.inputTokens -or $null -eq $_.outputTokens }).Count }
}
$report = [ordered]@{ recordedAt = [DateTimeOffset]::UtcNow.ToString('o'); source = $Source
    apiDurationSeconds = [math]::Round($clock.Elapsed.TotalSeconds,1); usage = @($summary); runs = $runs }
$file = Join-Path $PSScriptRoot 'recorded-runs.json'
$temp = Join-Path $PSScriptRoot ("recorded-runs." + [guid]::NewGuid() + ".tmp")
try {
    [IO.File]::WriteAllText($temp, ($report | ConvertTo-Json -Depth 12))
    [IO.File]::Move($temp, $file, $true)
} finally { if ([IO.File]::Exists($temp)) { [IO.File]::Delete($temp) } }
Write-Host "Saved all ten live responses to $file. Reload the browser to make them available for playback."
