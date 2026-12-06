# Prepare the click-and-collect exercise

**Live rehearsal, 6 December 2026.** On the issued Australia East subscription, the participant launcher deployed version 1, followed by role assignment and browser startup. In Edge, the hosted agent remembered West Desk in a fresh conversation, read East Desk from order 1042, left it at East Desk after denial, and moved it once after approval. The optional forget step cleared the preference in another fresh conversation. [Participant guide](README.md)

## Prepare the order service once for the class

Use a dedicated Linux App Service in the allocated test environment. It serves a synthetic register through MCP. Each learner's project connection has its own key and order. The trainer baggage service has different tools and records.

1. In Azure portal, create a **Web App** in the dedicated lab resource group. Choose **Publish → Code**, **Python 3.13**, **Linux** and **HTTPS only**. For a one-person rehearsal, select the **Free F1** plan if it is available. The class needs one running instance and persistent home storage for the register. In **Settings → Environment variables**, add **SCM_DO_BUILD_DURING_DEPLOYMENT** = `true` and **COLLECTION_DB** = `/home/data/collection.sqlite`. Apply the changes.
2. From PowerShell in the exercise folder, package the three files below at the root of a zip and deploy to that app. Set the Python startup command so Azure runs the MCP service. Azure builds the Python dependencies from the supplied requirements.

   ```powershell
   $sub = Read-Host 'Testing subscription ID'
   $group = Read-Host 'Order service resource group'
   $site = Read-Host 'Order service web app name'
   $zip = Join-Path ([IO.Path]::GetTempPath()) "collection-orders-$([guid]::NewGuid()).zip"
   Compress-Archive -Path ./orders/register.py,./orders/server.py,./orders/requirements.txt -DestinationPath $zip
   az webapp config set --subscription $sub -g $group -n $site --startup-file 'python -m uvicorn server:app --host 0.0.0.0 --port 8000' -o none
   az webapp deploy --subscription $sub -g $group -n $site --src-path $zip --type zip -o none
   az webapp show --subscription $sub -g $group -n $site --query defaultHostName -o tsv
   ```

3. After deployment, visit `https://<your-app-host>/mcp`. An HTTP **401** with **A class project connection is required** means the app is ready for its private key. On a cold start, wait for it to finish loading before opening the shell.
4. In the running web app, open **Development Tools → SSH → Go**. Run `cd "${APP_PATH:-/home/site/wwwroot}"`, then `python register.py issue learner01`. Use a unique label for each learner. Copy the generated key directly into that learner's project connection in the next section. Run `python register.py show learner01` to check **East Desk** and **0** changes. Privately retain the label-to-project mapping for resets. [App Service shell instructions](https://learn.microsoft.com/en-us/azure/app-service/configure-linux-open-ssh-session)

## Prepare each learner project

Before class, run `azd version`, `azd ai agent version` and `azd ai toolbox version` on the learner's machine. The live rehearsal used **azd 1.40.1**, **Agents 1.3.0** and **Toolboxes 1.1.1**. If the Foundry bundle is missing, update azd to the supported version and run `azd ext install microsoft.foundry`. For an older installed bundle, run `azd ext update microsoft.foundry` after updating azd. Repeat the version checks. [Install or update azd](https://learn.microsoft.com/en-us/azure/developer/azure-developer-cli/install-azd) · [Foundry extension versions](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/install-cli-foundry-extensions)

1. Complete Session 1 setup in the allocated subscription. Verify the **training** project, hosted code deployment support in its region, the **chat** deployment, Speech recognition and synthesis for the parent Foundry resource, and a compatible embedding deployment such as **room-embedding** from Session 3. The memory store uses both models. Select a region supporting the full exercise during rehearsal. [Course setup](../../setup/README.md) · [Foundry memory setup](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/memory-usage) · [Speech authentication](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-configure-azure-ad-auth)
2. In Foundry, select the learner's **training** project. In **Build → Tools**, add a **Custom** MCP server connection named **collection-orders**. Enter `https://<order-service-host>/mcp`, choose **Key-based** authentication with custom header **x-collection-key**, and paste their individual key as its value. Save the project connection. The hosted source and browser need no copy of that key. [MCP project connections](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/model-context-protocol)
3. Sign in to Azure CLI and `azd` with the identity preparing that project. Select its subscription. From PowerShell in this folder run the command below. It creates the dedicated **collection_preferences** memory store and a **collection-service** Toolbox with two named entries. The read tool uses **never** for approval and the move tool uses **always**. Tool Search is off so learners can inspect both directly. Keep the printed versioned Toolbox URL for handover.

   ```powershell
   ./Prepare-Services.ps1 -SubscriptionId (Read-Host 'Issued subscription ID') -OrderService (Read-Host 'HTTPS MCP URL ending in /mcp')
   ```

   The script reuses the Session 1 CLI profile when it exists. If you used a custom Session 1 lab name, include the same `-LabName` in the preparation and launch commands. If the embedding deployment has another name, supply `-EmbeddingDeployment 'your-deployment-name'`. In Foundry Toolkit verify that the Toolbox is visible in the learner’s project. For a rerun, use the original order service, connection and store. Inspect the saved version before reusing it.

4. Give the learner the **exercise** folder, their subscription ID and the participant guide. The launcher validates the Session 1 project, accepts only that project’s collection Toolbox, deploys the Python starter and binds its newly created identity to the project and model/Speech resources. The lab owner can create these assignments. Give new assignments time to propagate. If deployment has completed but permissions or the page need a retry, run `pwsh -File ./Start-Exercise.ps1 -OpenExisting`. That route rechecks access and opens the existing version.

## What to inspect during rehearsal

For an offline check, run `python checks/test_collection.py` from this folder (on macOS, `python3 checks/test_collection.py`). All four checks passed on 6 December. The live Windows browser rehearsal used a synthetic recording as the microphone input. Azure Speech transcribed order 1042, and Edge loaded the 7.632-second spoken reply. Check the physical microphone and speakers on a classroom laptop before delivery. The trainer used the prepared versioned endpoint for the live run.

| Check | Evidence to retain |
| --- | --- |
| Deployment and voice | Record the version, build time and first successful request. From the same page, send text and speak order 1042. Save the recognised words and verify audible playback. Record Windows and macOS results separately. |
| Memory | Save West Desk, start a fresh hosted session and omit West Desk from the question. The answer recalls it. A second lab account in its own prepared project starts with no preference. Forget it and check again in a new session. |
| Order and approval | Inspect the actual lookup arguments and result. Deny a move, read East Desk and zero changes. Approve a fresh proposal, read West Desk and one change. Replay the same approval and verify one change. The second learner still sees East Desk and zero changes. |
| Cost | Record model, memory, speech, hosted compute and shared App Service usage. Check the participant portion against the $20 full-course target. If voice is unavailable, rehearse typing and mark the voice check pending. |

The agent uses Foundry's verified caller ID to scope memory. Its per-session decision record binds the learner's decision to the exact order, desk and revision. The hosted runtime enforces the Toolbox approval metadata before calling the write. The register rejects stale revisions and recognises repeat requests. Typed and recorded requests use the same hosted Invocations endpoint. For voice, the hosted code calls Azure Speech to transcribe the short recording and synthesise the reply. [Hosted runtime contract](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/hosted-agent-contract) · [Toolbox runtime approval](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/use-toolbox-hosted-agent)

## Reset for another learner run

In the page, ask **“Forget my preferred collection desk.”** Open **New conversation** and ask for the preferred desk to verify it is empty. Close old exercise tabs. In the order service SSH session run `python register.py reset learner01`, then `python register.py show learner01` using the learner's actual label. Check for **East Desk** and **0**. Resetting gives the order a new revision so an old proposal cannot move the fresh order. Keep the participant hosted agent for the next session. Stop or remove the dedicated class service after all learners have finished and account for its hosting costs.
