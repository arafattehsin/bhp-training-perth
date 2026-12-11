#Requires -Version 7.2
[CmdletBinding()]
param(
    [string]$Location = 'australiaeast',
    [string]$LabName = 'participant'
)

$ErrorActionPreference = 'Stop'
$backend = Join-Path $PSScriptRoot 'backend'
$frontend = Join-Path $PSScriptRoot 'frontend'
$setup = Join-Path $PSScriptRoot '../../setup/Start-FoundryLab.ps1'
$apiUrl = 'http://127.0.0.1:5085'
$webUrl = 'http://127.0.0.1:5185'

function Read-LabId([string]$Label) {
    $id = [guid]::Empty
    do {
        $inputId = Read-Host "Paste your allocated Azure $Label ID"
        if ([guid]::TryParse($inputId.Trim(), [ref]$id) -and $id -ne [guid]::Empty) { return $id }
        Write-Host "Copy the $Label ID from your lab handover and try again."
    } while ($true)
}

Write-Host 'Checking the local tools for Stores Pickup.'
$npm = if ($IsWindows) { 'npm.cmd' } else { 'npm' }
foreach ($tool in @('az', 'dotnet', 'node', $npm)) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "Missing $tool. Open First-time setup in the exercise README and follow the instructions for your operating system."
    }
}
if (-not ((& dotnet --list-sdks) -match '^10\.')) { throw 'Install the .NET 10 SDK, then reopen this terminal.' }
$nodeVersion = [version](& node -p 'process.versions.node')
if ($nodeVersion.Major -ne 22 -or $nodeVersion.Minor -lt 12) {
    throw 'Select Node.js 22.12 or later in the 22.x line, then reopen this terminal.'
}
if (-not (Test-Path -LiteralPath $setup -PathType Leaf)) { throw 'Open the exercise inside the full BHP training checkout.' }
foreach ($port in @(5085, 5185)) {
    $probe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $port)
    try {
        $probe.Server.ExclusiveAddressUse = $true
        $probe.Start()
    } catch [Net.Sockets.SocketException] {
        throw "Cannot open local port $port. Close the earlier exercise or the app using that port and rerun."
    } finally { $probe.Stop() }
}

Write-Host 'Preparing the supplied app. The first run downloads its locked dependencies.'
Push-Location -LiteralPath $frontend
try {
    & $npm ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'npm could not prepare the frontend. Check the package feed error above and rerun.' }
} finally { Pop-Location }
Push-Location -LiteralPath $backend
try {
    & dotnet build StoresPickup.csproj --nologo
    if ($LASTEXITCODE -ne 0) { throw 'The backend build stopped. Check the .NET error above and rerun.' }
} finally { Pop-Location }

$subscriptionId = Read-LabId 'subscription'
$tenantId = Read-LabId 'tenant'
Write-Host "Starting Azure lab setup for subscription $subscriptionId in tenant $tenantId."
$lab = & $setup -SubscriptionId $subscriptionId -TenantId $tenantId -Location $Location -LabName $LabName -UseDeviceCode -PassThru

# The jobs inherit the isolated Azure CLI profile selected by the course setup.
$api = $null
$web = $null
try {
    $api = Start-Job -WorkingDirectory $backend -ScriptBlock {
        param($projectEndpoint, $deployment, $url)
        $env:FOUNDRY_PROJECT_ENDPOINT = $projectEndpoint
        $env:FOUNDRY_MODEL_DEPLOYMENT = $deployment
        & dotnet ./bin/Debug/net10.0/StoresPickup.dll --urls $url
        if ($LASTEXITCODE -ne 0) { throw "The API exited with code $LASTEXITCODE." }
    } -ArgumentList $lab.ProjectEndpoint, $lab.ModelDeployment, $apiUrl

    $deadline = [datetime]::UtcNow.AddSeconds(30)
    while ($true) {
        Receive-Job $api -ErrorAction Continue
        if ($api.State -ne 'Running') { throw 'The API stopped during startup. Check its output above.' }
        try {
            $null = Invoke-WebRequest "$apiUrl/health" -NoProxy -TimeoutSec 2 -ErrorAction Stop
            break
        } catch {
            if ([datetime]::UtcNow -ge $deadline) { throw "The local API did not start at $apiUrl. Check the terminal output and rerun." }
            Start-Sleep -Milliseconds 300
        }
    }

    $web = Start-Job -WorkingDirectory $frontend -ScriptBlock {
        & node ./node_modules/vite/bin/vite.js --open --clearScreen false
        if ($LASTEXITCODE -ne 0) { throw "The website exited with code $LASTEXITCODE." }
    }
    Write-Host "Stores Pickup will open at $webUrl. Agent Inspector uses $apiUrl/invocations."
    Write-Host 'Keep this terminal open for Foundry response IDs and token counts. Press Ctrl+C here to stop both local servers.'
    while ($api.State -eq 'Running' -and $web.State -eq 'Running') {
        Receive-Job $api, $web -ErrorAction Continue
        Start-Sleep -Milliseconds 350
    }
    Receive-Job $api, $web -ErrorAction Continue
    throw 'A local server stopped. Read its last message above, then rerun the same launcher.'
} finally {
    foreach ($job in @($web, $api)) {
        if ($null -ne $job) { Remove-Job -Job $job -Force }
    }
}
