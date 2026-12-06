# Get your first Foundry model response

Use the individual Azure lab subscription issued by your trainer. Create your Foundry project and send one request to its `chat` deployment. Keep this project for the later exercises. The $20 budget covers the full course.

## Before your subscription arrives

Start here before your first Microsoft Foundry exercise, even if you already completed the GitHub Copilot training. This part prepares your computer and needs no Azure sign-in. If your organisation distributes software through a company portal, use its approved installers.

1. Clone this repository or download and extract it using **Code → Download ZIP** on GitHub. In VS Code, choose **File → Open Folder** and select the repository folder containing `PREREQUISITES.md` and `microsoft-foundry`. [VS Code downloads](https://code.visualstudio.com/download)
2. Install any missing tools for your laptop. Install VS Code before the Foundry Dev Pack so it can add Foundry Toolkit to the editor.

   | Tool | Windows | macOS |
   | --- | --- | --- |
   | PowerShell 7.2 or later | Install PowerShell 7. The built-in Windows PowerShell 5.1 is too old for the launcher. [Windows installer](https://learn.microsoft.com/en-us/powershell/scripting/install/install-powershell-on-windows) | Install PowerShell 7 for your Mac. Where an installer asks for an architecture, choose Arm64 for Apple silicon or x64 for Intel. [macOS installer](https://learn.microsoft.com/en-us/powershell/scripting/install/install-powershell-on-macos) |
   | .NET 10 SDK and Node.js | Choose the Windows **SDK** and a Node.js **22.x** release at or above 22.12, with npm. [.NET 10 downloads](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) · [Node.js downloads](https://nodejs.org/en/download) | Choose the macOS **SDK** and a Node.js **22.x** release at or above 22.12, with npm. [.NET 10 downloads](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) · [Node.js downloads](https://nodejs.org/en/download) |
   | Foundry Dev Pack | In PowerShell, run `winget install Microsoft.FoundryDevPack`. | In Terminal with Homebrew, run `brew install --cask microsoft/foundry/devpack && foundry-devpack install`. |
   | Azure CLI | If `az` is missing after installation, follow the [Windows Azure CLI guide](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli-windows). | If `az` is missing after installation, follow the [macOS Azure CLI guide](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli-macos). |

   Microsoft also provides the Dev Pack installation steps for each platform. [Foundry development environment guide](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/install-cli-sdk)

3. Reopen VS Code after installing tools and select **Terminal → New Terminal**. On Windows, type `pwsh` and press **Enter**. On Mac, type `pwsh` and press **Return**. Run these checks in that PowerShell terminal.

   ![VS Code on Windows with the training folder open and New Terminal highlighted in the Terminal menu](../../docs/images/windows/new-terminal.png)

   ```powershell
   $PSVersionTable.PSVersion
   az version
   dotnet --list-sdks
   node --version
   if ($IsWindows) { npm.cmd --version } else { npm --version }
   ```

   Look for PowerShell **7.2+**, an Azure CLI version, a **10.x** entry in the SDK list, Node **v22.12 or later in the 22.x line**, and an npm version. In VS Code, open **Foundry Toolkit** from the Activity Bar and look for **My Resources**. Use your course GitHub account for Copilot when asked. The app will need access to the NuGet and npm package feeds on exercise day.

   This Windows example has PowerShell 7, the .NET 10 SDK and Node.js 22. Your patch versions may differ.

   ![Windows PowerShell 7 terminal showing the installed Azure CLI, .NET SDKs, Node.js and npm versions](../../docs/images/windows/foundry-tool-checks.png)

**When these checks pass, your laptop is ready.** Once your trainer issues your lab subscription, continue below.

## Launch the lab and sign in

At handover, confirm Owner access, available credit, currency, expiry and budget alerts with your trainer. In a PowerShell 7 terminal at the root of this repository, run `Set-Location ./microsoft-foundry/setup`.

1. Find the issued tenant ID, subscription ID, lab sign-in, credit and expiry. If the provider uses CloudLabs, select **Launch Lab** when the trainer opens the lab and use **Environment Details**. [CloudLabs lab guide](https://learner-docs.cloudlabs.ai/Learner/NavigateLab/)
2. Enter the IDs below. Use the region your trainer rehearsed, keeping that value for reruns and cleanup. At the device sign-in page, use the issued Azure identity.

```powershell
$lab = @{
    SubscriptionId = Read-Host 'Allocated Azure subscription ID'
    TenantId       = Read-Host 'Allocated Azure tenant ID'
    Location       = 'australiaeast'  # Replace if your trainer specifies a different region.
}
./Start-FoundryLab.ps1 @lab -UseDeviceCode
```

On Windows, the first prompt waits for the **subscription ID**. Paste it and press **Enter**, then paste the **tenant ID** at the next prompt.

![PowerShell in the Foundry setup folder waiting for the allocated Azure subscription ID](../../docs/images/windows/foundry-subscription-prompt.png)

3. Compare the printed subscription ID with your allocation. Setup creates the dedicated `rg-bhp-foundry-participant` group and grants **Foundry User** on the resource to you and the project’s managed identity. It deploys `gpt-5-mini` as `chat`, with Global Standard pay-per-token billing and 100,000 tokens per minute of requested capacity. Global Standard can process requests outside the selected region. Use the supplied synthetic material. [Foundry roles](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry) · [Deployment types](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types)
4. Save the **project resource ID**, **project endpoint**, deployment name and response ID. A completed model response proves your lab identity can use the deployment. The script also prints elapsed time and token counts.

Continue in this PowerShell terminal. The script selects a separate Azure CLI profile for this subscription so the later labs can use your lab sign-in. To restore it in a new PowerShell terminal, run this block and paste your subscription ID when prompted.

```powershell
$issuedSubscription = Read-Host 'Paste your lab subscription ID'
$env:AZURE_CONFIG_DIR = Join-Path $HOME ".azure-bhp-$issuedSubscription"
$env:AZURE_CORE_ENABLE_BROKER_ON_WINDOWS = 'false'
az account show --query '{subscription:id,tenant:tenantId}' -o table
```

## Before GitHub Copilot creates a resource

The Foundry website has its own sign-in. Open a separate browser profile or private window and sign in with the issued lab account. In **All resources**, find the row named **training**. Check its **Subscription** and **Region** against your setup output, then click **training**. At **Home**, compare the **Project endpoint** with the one in your terminal. If another project opens automatically, use the project picker to return to **All resources**. [Open Foundry](https://ai.azure.com/)

In the VS Code Azure view, select your lab account and tenant. In **Foundry Toolkit → My Resources → Set Foundry Project → Switch project**, select your issued subscription and the existing `training` project. When Foundry MCP prompts for Azure sign-in, use the same lab identity. [Toolkit project selection](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/set-up-foundry-project-visual-studio-code) · [MCP sign-in](https://learn.microsoft.com/en-us/azure/foundry/mcp/get-started)

In **My Resources**, expand **training** and select **Models**. Under **Deployments**, look for **chat** with a successful status. The region beside the project name should match your lab allocation.

![Foundry Toolkit on Windows showing training in Australia East and a successful chat deployment of gpt-5-mini](../../docs/images/windows/foundry-project.png)

For the hosted-agent exercise, check that `azd version` reports 1.37 or later and that `azd ai agent version` works. If the extension is missing, install it with `azd ext install microsoft.foundry`. [Foundry CLI extensions](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/install-cli-foundry-extensions)

When you open the hosted-agent starter, sign in to `azd` with your lab identity and select or create its lab environment. From the starter directory, bind its active environment to your allocation. Use the endpoint printed by setup and the group name you used. [Azure Developer CLI environments](https://learn.microsoft.com/en-us/azure/developer/azure-developer-cli/work-with-environments)

```powershell
$issuedSubscription = az account show --query id -o tsv
azd env set AZURE_SUBSCRIPTION_ID $issuedSubscription
azd env set AZURE_RESOURCE_GROUP 'rg-bhp-foundry-participant'
azd env set AZURE_LOCATION (Read-Host 'Lab region from setup, for example australiaeast')
azd env set FOUNDRY_PROJECT_ENDPOINT (Read-Host 'Project endpoint from setup')
azd env get-value AZURE_SUBSCRIPTION_ID
azd env get-value FOUNDRY_PROJECT_ENDPOINT
```

Ask Copilot in that workspace to **use a read-only lookup to show the Azure project resource ID and endpoint it would use for the exercise**. Compare both with your setup output, including the ID after `/subscriptions/`. If either differs, switch the selected account, project or environment and repeat the lookup before creating anything.

## If you get stuck

| What you see | What to do |
| --- | --- |
| You want the browser to open automatically | Omit `-UseDeviceCode` to use the default browser on your computer. If no window appears, press Ctrl+C and rerun the command above to get a sign-in link and code. |
| You selected the wrong account | In the same terminal run `az logout`, then rerun the script and select the CloudLabs account. |
| The subscription is missing or disabled | Compare both IDs with Environment Details and check the CloudLabs timer. Ask the trainer to check access if the subscription is enabled but still missing. |
| Azure rejects a role assignment or reports insufficient quota | Give the trainer the Azure error code and the name of the failed step. The lab identity needs permission to assign roles, and the selected model region needs 100,000 available Global Standard TPM for `gpt-5-mini`. |
| The project is ready but the first call reports 403, 404 or 429 | Leave the script running. It retries while permissions and the model endpoint become active. If a Foundry cost control blocked the request, check the budget before retrying. If it stops, give the trainer the last error and elapsed time. Rerun the same setup command after the cause is resolved. |
| The terminal closed during provisioning | Open PowerShell in this folder, re-enter the same two IDs and rerun the setup. It resumes in the same tagged group. |

## Clean up at the end of the training

After the final exercise, save the results you want to keep. If the trainer asks you to retain the lab, leave the group in place. Otherwise, remove any project-level Foundry cost control and delete the lab routine. The cleanup command deletes the dedicated group and verifies it is gone. In a new terminal, first open the setup folder and recreate the `$lab` values from [Launch the lab and sign in](#launch-the-lab-and-sign-in) using your original IDs and region. Include the same `-LabName` on the cleanup command if you supplied a custom name.

```powershell
./Start-FoundryLab.ps1 @lab -Cleanup
az logout
```

If you're restarting after a completed cleanup in the **same** subscription, Azure may retain the previous Foundry account name during soft deletion. Use a new lab name on both commands, for example `./Start-FoundryLab.ps1 @lab -LabName second` and later `./Start-FoundryLab.ps1 @lab -LabName second -Cleanup`.
