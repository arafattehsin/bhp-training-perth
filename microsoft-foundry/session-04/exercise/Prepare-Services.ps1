#Requires -Version 7.2
# Run once per issued project after creating its collection-orders connection.
param([Parameter(Mandatory)][guid]$SubscriptionId,
      [Parameter(Mandatory)][uri]$OrderService,
      [string]$EmbeddingDeployment='room-embedding',
      [ValidatePattern('^[a-z0-9][a-z0-9-]{0,23}$')][string]$LabName='participant')
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
if ($OrderService.Scheme -ne 'https' -or $OrderService.AbsolutePath -ne '/mcp') { throw 'Supply the HTTPS order service URL ending in /mcp.' }
$profilePath = Join-Path $HOME ".azure-bhp-$SubscriptionId"
if (Test-Path -LiteralPath $profilePath -PathType Container) {
    $env:AZURE_CONFIG_DIR = $profilePath
    $env:AZURE_CORE_ENABLE_BROKER_ON_WINDOWS = 'false'
}
$active = az account show --query id -o tsv
if ($active -ne "$SubscriptionId") { throw 'Select the issued lab subscription before preparing its project.' }
$outputs = az deployment group show --subscription "$SubscriptionId" -g "rg-bhp-foundry-$LabName" -n first-response --query properties.outputs -o json | ConvertFrom-Json
$endpoint = $outputs.projectEndpoint.value.TrimEnd('/')
$projectId = $outputs.projectId.value
if (!$projectId.StartsWith("/subscriptions/$SubscriptionId/", [StringComparison]::OrdinalIgnoreCase) -or !$projectId.EndsWith('/projects/training')) { throw 'Unexpected Session 1 project.' }
$headers = @{Authorization='Bearer ' + (az account get-access-token --resource https://ai.azure.com --query accessToken -o tsv)}
function Read-Optional([string]$Url) {
    $reply = Invoke-WebRequest -Uri $Url -Headers $headers -SkipHttpErrorCheck
    if ($reply.StatusCode -eq 404) { return $null }
    if ($reply.StatusCode -ne 200) { throw "Could not read lab resource (HTTP $($reply.StatusCode))." }
    return ($reply.Content | ConvertFrom-Json)
}
$store = 'collection_preferences'
$memoryApi = '2025-11-15-preview'
if (!(Read-Optional "$endpoint/memory_stores/${store}?api-version=$memoryApi")) {
    $definition = @{kind='default'; chat_model='chat'; embedding_model=$EmbeddingDeployment; options=@{user_profile_enabled=$true; chat_summary_enabled=$false; procedural_memory_enabled=$false; default_ttl_seconds=86400}}
    $null = Invoke-RestMethod -Method Post -Uri "$endpoint/memory_stores?api-version=$memoryApi" -Headers $headers -ContentType 'application/json' -Body (@{name=$store; definition=$definition} | ConvertTo-Json -Depth 8)
}
$versions = "$endpoint/toolboxes/collection-service/versions"
$version = Read-Optional "$versions/1?api-version=v1"
if (!$version) {
    $tools = foreach ($pair in @(@('lookup_order','never','orders_read'),@('change_collection_desk','always','orders_move'))) {
        @{type='mcp'; server_label=$pair[2]; server_url=$OrderService.AbsoluteUri; project_connection_id='collection-orders'; allowed_tools=@($pair[0]); require_approval=$pair[1]}
    }
    $version = Invoke-RestMethod -Method Post -Headers $headers -Uri "${versions}?api-version=v1" -ContentType 'application/json' -Body (@{description='Look up an order and approve a collection change'; tools=@($tools)} | ConvertTo-Json -Depth 8)
}
$number = $version.version
if (!$number) { throw 'The Toolbox version is missing. Check collection-service in Foundry.' }
azd ai toolbox publish collection-service "$number" --project-endpoint $endpoint --no-prompt
if ($LASTEXITCODE -ne 0) { throw 'The Toolbox exists but its default version could not be published. Check azd sign-in and retry.' }
Write-Host "Prepared $store and collection-service version $number in $endpoint"
Write-Host "$endpoint/toolboxes/collection-service/versions/$number/mcp?api-version=v1"
