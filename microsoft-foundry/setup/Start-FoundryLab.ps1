#Requires -Version 7.2
[CmdletBinding()]
param(
    [Parameter(Mandatory)][guid]$SubscriptionId,
    [Parameter(Mandatory)][guid]$TenantId,
    [ValidatePattern('^[a-z0-9][a-z0-9-]{0,23}$')][string]$LabName = 'participant',
    [ValidatePattern('^[a-z][a-z0-9]+$')][string]$Location = 'australiaeast',
    [switch]$UseDeviceCode,
    [switch]$Cleanup,
    [switch]$PassThru
)

$clock = [Diagnostics.Stopwatch]::StartNew()
$ErrorActionPreference = 'Stop'
$group = "rg-bhp-foundry-$LabName"
$purpose = 'bhp-foundry-participant'

function Write-Step([string]$Message) {
    Write-Host ('[{0:mm\:ss}] {1}' -f $clock.Elapsed, $Message)
}

function Invoke-AzCli([string[]]$Arguments) {
    $result = & az @Arguments --only-show-errors
    if ($LASTEXITCODE -ne 0) {
        throw "Azure CLI failed at 'az $($Arguments[0]) $($Arguments[1])'. Read the Azure error above and see README.md."
    }
    return $result
}

Write-Step "Started at $([DateTimeOffset]::UtcNow.ToString('u'))"
Get-Command az -ErrorAction Stop | Out-Null
# Keep the lab identity available to subsequent exercises in this terminal.
$env:AZURE_CONFIG_DIR = Join-Path $HOME ".azure-bhp-$SubscriptionId"
$env:AZURE_CORE_ENABLE_BROKER_ON_WINDOWS = 'false'
$env:AZURE_CORE_LOGIN_EXPERIENCE_V2 = 'off'
$accounts = Invoke-AzCli @('account', 'list', '--all', '-o', 'json') | ConvertFrom-Json
if (-not ($accounts | Where-Object { $_.id -eq $SubscriptionId -and $_.tenantId -eq $TenantId })) {
    Write-Step 'Sign in with the Azure identity issued for your lab.'
    $loginArgs = @('login', '--tenant', "$TenantId", '--output', 'none')
    if ($UseDeviceCode) { $loginArgs += '--use-device-code' }
    # Stream Azure's interactive prompt directly to the participant.
    & az @loginArgs | Out-Host
    if ($LASTEXITCODE -ne 0) { throw 'Azure sign-in did not complete. See the sign-in help in README.md.' }
}
Invoke-AzCli @('account', 'set', '--subscription', "$SubscriptionId")
$account = Invoke-AzCli @('account', 'show', '-o', 'json') | ConvertFrom-Json
if ($account.id -ne $SubscriptionId -or $account.tenantId -ne $TenantId -or $account.state -ne 'Enabled') {
    throw 'The active tenant and enabled subscription must match your lab allocation.'
}
Write-Step "Signed in to $($account.name) ($SubscriptionId)."
$exists = (Invoke-AzCli @('group', 'exists', '-n', $group, '--subscription', "$SubscriptionId", '-o', 'tsv')) -eq 'true'
if ($exists) {
    $existing = Invoke-AzCli @('group', 'show', '-n', $group, '--subscription', "$SubscriptionId", '-o', 'json') | ConvertFrom-Json
    if ($existing.tags.purpose -ne $purpose -or $existing.location -ne $Location) {
        throw "Group $group already exists outside this setup. Verify the lab name with your trainer."
    }
}
if ($Cleanup) {
    if ($exists) {
        Write-Step "Deleting $group and its lab resources."
        Invoke-AzCli @('group', 'delete', '-n', $group, '--subscription', "$SubscriptionId", '--yes')
    }
    if ((Invoke-AzCli @('group', 'exists', '-n', $group, '--subscription', "$SubscriptionId", '-o', 'tsv')) -ne 'false') {
        throw "Azure still reports that $group exists."
    }
    Write-Step "Cleanup verified. $group is absent."
    return
}

$participantId = Invoke-AzCli @('ad', 'signed-in-user', 'show', '--query', 'id', '-o', 'tsv')
$registration = Invoke-AzCli @('provider', 'show', '-n', 'Microsoft.CognitiveServices', '--subscription', "$SubscriptionId", '--query', 'registrationState', '-o', 'tsv')
if ($registration -ne 'Registered') {
    Write-Step 'Registering the Azure provider for Foundry.'
    Invoke-AzCli @('provider', 'register', '-n', 'Microsoft.CognitiveServices', '--subscription', "$SubscriptionId", '--wait', '-o', 'none')
}
if (-not $exists) {
    Write-Step "Creating $group in $Location."
    Invoke-AzCli @('group', 'create', '-n', $group, '-l', $Location, '--subscription', "$SubscriptionId", '--tags', "purpose=$purpose", '-o', 'none')
} else {
    Write-Step "Resuming setup in $group."
}
$existingAccounts = @(Invoke-AzCli @('cognitiveservices', 'account', 'list', '-g', $group,
    '--subscription', "$SubscriptionId", '--query', '[].name', '-o', 'tsv')) -join ','
Write-Step 'Provisioning the Foundry resource, role, project and chat deployment. Azure may take several minutes.'
$outputs = Invoke-AzCli @(
    'deployment', 'group', 'create', '--name', 'first-response', '-g', $group, '--subscription', "$SubscriptionId",
    '--template-file', (Join-Path $PSScriptRoot 'first-response.arm.json'),
    '--parameters', "participantId=$participantId", "existingAccounts=$existingAccounts", '--query', 'properties.outputs', '-o', 'json'
) | ConvertFrom-Json
$projectId = $outputs.projectId.value
$endpoint = $outputs.projectEndpoint.value
if ($projectId -notlike "/subscriptions/$SubscriptionId/resourceGroups/$group/providers/Microsoft.CognitiveServices/accounts/*/projects/training" -or -not $endpoint) {
    throw 'The deployment did not return a project in the allocated subscription and lab group.'
}
Write-Host "Project resource ID: $projectId"
Write-Step "Project ready at $endpoint"
$rawToken = Invoke-AzCli @('account', 'get-access-token', '--subscription', "$SubscriptionId", '--resource', 'https://ai.azure.com', '--query', 'accessToken', '-o', 'tsv')
$token = ConvertTo-SecureString $rawToken -AsPlainText -Force
Remove-Variable rawToken
$deploymentName = 'chat'
$body = @{
    model = $deploymentName
    input = 'Reply with exactly the single word READY.'
    reasoning = @{ effort = 'minimal' }
    max_output_tokens = 128
    store = $false
} | ConvertTo-Json
$deadline = $clock.Elapsed.Add([TimeSpan]::FromMinutes(10))
$attempt = 0
do {
    $attempt++
    Write-Step "Calling the model (attempt $attempt)."
    $http = Invoke-WebRequest -Method Post -Uri "$endpoint/openai/v1/responses" -Authentication Bearer -Token $token `
        -ContentType 'application/json' -Body $body -TimeoutSec 60 -SkipHttpErrorCheck
    $reply = $http.Content | ConvertFrom-Json
    if ($http.StatusCode -eq 200) {
        $responseTime = $clock.Elapsed
        $answer = ($reply.output | Where-Object type -eq 'message' |
            ForEach-Object { $_.content } | Where-Object type -eq 'output_text' |
            ForEach-Object { $_.text }) -join ''
        if ($reply.status -ne 'completed' -or [string]::IsNullOrWhiteSpace($answer)) {
            throw "The endpoint returned HTTP 200 but no completed text response. Response ID: $($reply.id)"
        }
        Write-Host "Model response: $answer"
        Write-Host "Response ID: $($reply.id)"
        Write-Host "Tokens: $($reply.usage.input_tokens) input, $($reply.usage.output_tokens) output"
        Write-Host ('Time to first model response: {0:mm\:ss\.fff}' -f $responseTime)
        Write-Host "Project endpoint: $endpoint"
        Write-Host "Model deployment: $deploymentName"
        if ($PassThru) {
            [pscustomobject]@{
                ProjectId = $projectId
                ProjectEndpoint = $endpoint
                ModelDeployment = $deploymentName
            }
        }
        return
    }
    $reason = "HTTP $($http.StatusCode) $($reply.error.code): $($reply.error.message)"
    if ($http.Headers['x-ms-budget-cause'] -contains 'budget_exceeded') {
        throw "The Foundry cost control blocked this request. Check the remaining training budget. $reason"
    }
    if ($http.StatusCode -notin 401, 403, 404, 408, 409, 429, 500, 502, 503, 504) { throw $reason }
    $delay = 15
    $retryAfter = $http.Headers['Retry-After'] | Select-Object -First 1
    if ($retryAfter -match '^\d+$') { $delay = [Math]::Max($delay, [int]$retryAfter) }
    if ($clock.Elapsed.Add([TimeSpan]::FromSeconds($delay)) -ge $deadline) {
        throw "The model did not become ready within the retry window. Last error: $reason"
    }
    Write-Step "$reason Retrying in $delay seconds."
    Start-Sleep -Seconds $delay
} while ($true)
