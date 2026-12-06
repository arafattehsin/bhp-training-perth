#Requires -Version 7.2
[CmdletBinding()]
param([guid]$SubscriptionId, [switch]$OpenExisting,
      [ValidatePattern('^[a-z0-9][a-z0-9-]{0,23}$')][string]$LabName='participant')
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
if (!$PSBoundParameters.ContainsKey('SubscriptionId')) {
    $SubscriptionId = [guid](Read-Host 'Issued lab subscription ID')
}
$env:AZURE_CONFIG_DIR = Join-Path $HOME ".azure-bhp-$SubscriptionId"
$env:AZURE_CORE_ENABLE_BROKER_ON_WINDOWS = 'false'
$group = "rg-bhp-foundry-$LabName"
$active = az account show -o json | ConvertFrom-Json
if ($active.id -ne "$SubscriptionId") { throw 'Use the issued lab sign-in from Session 1.' }
$outputs = az deployment group show -g $group -n first-response --subscription "$SubscriptionId" --query properties.outputs -o json | ConvertFrom-Json
$project = $outputs.projectId.value
$prefix = "/subscriptions/$SubscriptionId/resourceGroups/$group/providers/Microsoft.CognitiveServices/accounts/"
if (!$project.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase) -or !$project.EndsWith('/projects/training')) {
    throw 'The Session 1 deployment must identify the training project in your allocated group.'
}
$accountId = $project -replace '/projects/training$',''
$account = ($accountId -split '/')[-1]
$endpoint = $outputs.projectEndpoint.value.TrimEnd('/')
if ($endpoint -ne "https://$account.services.ai.azure.com/api/projects/training") { throw 'Check the Session 1 project endpoint.' }
$region = az resource show --ids $accountId --query location -o tsv
Write-Host "Project: $project"
$envName = "collection-$($SubscriptionId.ToString().Substring(0,8))"
if ($LabName -ne 'participant') { $envName += "-$LabName" }
Push-Location -LiteralPath $PSScriptRoot
try {
    if (!$OpenExisting) {
        Write-Host 'Open your training project in Foundry Toolkit. Under Tools > Toolboxes, inspect collection-service and copy its endpoint.'
        $toolbox = (Read-Host 'Paste your collection-service Toolbox endpoint').Trim()
        $expected = [regex]::Escape("$endpoint/toolboxes/collection-service")
        if ($toolbox -cnotmatch "^$expected(/versions/[0-9]+)?/mcp(\?api-version=v1)?$") {
            throw 'Copy the collection-service endpoint from the training project shown above.'
        }
        if (!$toolbox.Contains('?')) { $toolbox += '?api-version=v1' }
        if (!(Test-Path ".azure/$envName/.env")) {
            azd env new $envName --subscription "$SubscriptionId" --location $region --no-prompt
            if ($LASTEXITCODE -ne 0) { throw 'Could not create the learner azd environment.' }
        }
        $values = @{
            AZURE_SUBSCRIPTION_ID="$SubscriptionId"; AZURE_TENANT_ID=$active.tenantId; AZURE_RESOURCE_GROUP=$group
            AZURE_LOCATION=$region; AZURE_AI_PROJECT_ID=$project; AZURE_AI_PROJECT_ENDPOINT=$endpoint
            FOUNDRY_PROJECT_ENDPOINT=$endpoint; AZURE_AI_MODEL_DEPLOYMENT_NAME='chat'
            COLLECTION_TOOLBOX_ENDPOINT=$toolbox; COLLECTION_SPEECH_ID=$accountId; COLLECTION_SPEECH_REGION=$region
        }
        foreach ($entry in $values.GetEnumerator()) {
            azd env set $entry.Key $entry.Value -e $envName
            if ($LASTEXITCODE -ne 0) { throw "Could not bind $($entry.Key) to the lab environment." }
        }
        azd deploy collection-assistant -e $envName --no-prompt
        if ($LASTEXITCODE -ne 0) { throw 'The hosted deployment failed. Check the azd output before continuing.' }
    }
    $agent = az rest --resource https://ai.azure.com --url "$endpoint/agents/collection-assistant?api-version=v1" -o json | ConvertFrom-Json
    $latest = $agent.versions.latest
    $principal = $latest.instance_identity.principal_id
    if (!$principal -or !$latest.version) { throw 'Wait for the hosted deployment to finish, then rerun with -OpenExisting.' }
    # The agent identity first exists after deployment. Owner is available on issued participant subscriptions.
    $grants = @(
        @{role='53ca6127-db72-4b80-b1b0-d745d6d5456d'; scope=$project},
        @{role='Cognitive Services OpenAI User'; scope=$accountId},
        @{role='Cognitive Services Speech User'; scope=$accountId}
    )
    foreach ($grant in $grants) {
        $role = $grant.role
        $existing = az role assignment list --scope $grant.scope --subscription "$SubscriptionId" --query "[?principalId=='$principal']" -o json | ConvertFrom-Json
        if (!($existing | Where-Object { $_.roleDefinitionName -eq $role -or $_.roleDefinitionId.EndsWith("/$role") })) {
            az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --scope $grant.scope --role $role --subscription "$SubscriptionId" -o none
            if ($LASTEXITCODE -ne 0) { throw "Could not assign $role. Check the lab owner's access and use -OpenExisting to retry." }
        }
    }
    $env:COLLECTION_PROJECT = $endpoint
    $env:COLLECTION_VERSION = [string]$latest.version
    node ./desk/server.mjs
} finally { Pop-Location }
