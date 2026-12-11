#Requires -Version 7.2
[CmdletBinding(DefaultParameterSetName='Live')]
param(
    [Parameter(Mandatory,ParameterSetName='Live')][guid]$SubscriptionId,
    [Parameter(Mandatory,ParameterSetName='Live')][guid]$TenantId,
    [Parameter(ParameterSetName='Live')][ValidatePattern('^[a-z0-9][a-z0-9-]{0,23}$')][string]$LabName = 'participant',
    [Parameter(ParameterSetName='Live')][switch]$PrepareDecision,
    [Parameter(ParameterSetName='Live')][string]$DecisionDeployment = 'delivery-decision',
    [Parameter(ParameterSetName='Live')][ValidateNotNullOrEmpty()][string]$RouterDeployment = 'auto',
    [Parameter(Mandatory,ParameterSetName='Practice')][switch]$PracticeOnly
)
$ErrorActionPreference = 'Stop'
function Read-Azure([string[]]$Arguments) {
    $value = & az @Arguments --subscription "$SubscriptionId" --only-show-errors -o json
    if ($LASTEXITCODE -ne 0) { throw 'Azure lookup failed. Check the lab sign-in and Session 1 setup in the preparation guide.' }
    return ($value | ConvertFrom-Json)
}
$url = 'http://127.0.0.1:5187'
$probe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 5187)
try {
    $probe.Server.ExclusiveAddressUse = $true
    $probe.Start()
} catch [Net.Sockets.SocketException] {
    throw "Cannot open local port 5187. Check the existing station at $url or stop its server before restarting."
} finally { $probe.Stop() }

# Set the identity only in this launch process. Practice mode makes no Azure calls.
if ($PracticeOnly) {
    $env:FOUNDRY_PROJECT_ENDPOINT = ''
} else {
    $env:AZURE_CONFIG_DIR = Join-Path $HOME ".azure-bhp-$SubscriptionId"
    $active = Read-Azure @('account','show')
    if ($active.id -ne "$SubscriptionId" -or $active.tenantId -ne "$TenantId" -or $active.state -ne 'Enabled') {
        throw 'The active Session 1 lab identity must match the issued tenant and subscription.'
    }
    # AzureCliCredential uses the profile's default subscription when it obtains its inference token.
    & az account set --subscription "$SubscriptionId"
    if ($LASTEXITCODE -ne 0) { throw 'Could not select the participant subscription.' }
    $group = "rg-bhp-foundry-$LabName"
    $deployment = Read-Azure @('deployment','group','show','-g',$group,'-n','first-response')
    $outputs = $deployment.properties.outputs
    $projectId = $outputs.projectId.value
    $prefix = "/subscriptions/$SubscriptionId/resourceGroups/$group/providers/Microsoft.CognitiveServices/accounts/"
    if (!$projectId -or !$projectId.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase) -or !$projectId.EndsWith('/projects/training')) {
        throw 'The Session 1 deployment did not return the training project in the allocated group.'
    }
    $account = $projectId.Substring($prefix.Length).Split('/')[0]
    $env:FOUNDRY_PROJECT_ENDPOINT = $outputs.projectEndpoint.value
    $env:FOUNDRY_MODEL_DEPLOYMENT = 'chat'
    $env:FOUNDRY_DECISION_DEPLOYMENT = $DecisionDeployment
    $env:FOUNDRY_ROUTER_DEPLOYMENT = $RouterDeployment
    $models = @(Read-Azure @('cognitiveservices','account','deployment','list','-g',$group,'-n',$account))
    if ($RouterDeployment -ne 'auto') {
        $router = $models | Where-Object name -eq $RouterDeployment
        if ($router.properties.model.name -ne 'model-router' -or $router.properties.provisioningState -ne 'Succeeded') {
            throw "Select a ready model-router deployment for -RouterDeployment. See PREPARATION.md."
        }
    }
    $chat = $models | Where-Object name -eq 'chat'
    if ($chat.properties.model.name -ne 'gpt-5-mini' -or $chat.properties.provisioningState -ne 'Succeeded') {
        throw 'Complete Session 1 setup so the chat deployment serves GPT-5 mini.'
    }
    $decision = $models | Where-Object name -eq $DecisionDeployment
    if ($decision -and $decision.properties.model.name -ne 'Microsoft-Decision-1.1') {
        throw "The name $DecisionDeployment is already used by another model. Supply a different -DecisionDeployment."
    }
    if (!$decision -and $PrepareDecision) {
        Write-Host "Preparing Microsoft-Decision-1.1 in $group for the exercise."
        & az cognitiveservices account deployment create --subscription "$SubscriptionId" -g $group -n $account --deployment-name $DecisionDeployment --model-format Microsoft --model-name Microsoft-Decision-1.1 --model-version 1 --sku-name DataZoneStandard --sku-capacity 50 --only-show-errors -o none
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Decision provisioning failed. Fixed and Auto can still run. Use the recorded Decision answer when available.' }
        else { $decision = Read-Azure @('cognitiveservices','account','deployment','show','-g',$group,'-n',$account,'--deployment-name',$DecisionDeployment) }
    }
    if ($decision.properties.provisioningState -ne 'Succeeded') { Write-Warning 'Decision is unavailable. Prepare it before class or load a captured rehearsal after the failed call.' }
    Write-Host "Training project: $projectId"
}

$frontend = Join-Path $PSScriptRoot 'frontend'
$backend = Join-Path $PSScriptRoot 'backend'
$npm = if ($IsWindows) { 'npm.cmd' } else { 'npm' }
Push-Location -LiteralPath $frontend
try {
    & $npm ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency installation failed.' }
    & $npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
} finally { Pop-Location }
Push-Location -LiteralPath $backend
try {
    Write-Host "When the server says Now listening, open $url. Keep this terminal open until class ends."
    & dotnet run --project FridayDelivery.csproj --no-launch-profile -- --urls $url
    if ($LASTEXITCODE -ne 0) { throw 'Exercise server stopped with an error.' }
} finally { Pop-Location }
