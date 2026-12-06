# Prepare the Friday delivery station

Set up the station before the exercise. Learners open one local browser tab. The React page and ASP.NET Core API share one loopback address. The backend uses the Session 1 lab sign-in to call Foundry.

## Prepare each participant station

1. Complete the Session 1 setup on the allocated subscription and keep its `training` project and `chat` deployment. The station uses the same PowerShell 7.2+, Azure CLI, .NET 10 SDK, Node 22.12+ in the 22.x line and npm prerequisites on Windows and macOS. [Course setup](../../setup/README.md)
2. Open this exercise folder in PowerShell 7. Run the commands below with the participant’s issued IDs. Use the same `-LabName` value as Session 1 if it differs from `participant`. The script reads the Session 1 deployment outputs from that subscription, checks the model behind `chat`, and uses the participant’s isolated CLI profile.

   ```powershell
   $lab = @{
       SubscriptionId = Read-Host 'Allocated subscription ID'
       TenantId = Read-Host 'Issued tenant ID'
   }
   ./Start-Exercise.ps1 @lab -PrepareDecision
   ```

3. The first run builds the local app and requests `Microsoft-Decision-1.1` version 1 under the deployment name `delivery-decision` if it is missing. The course preset is Data Zone Standard, capacity 50, in the existing Australia East lab. Offer and quota determine availability. To reuse an existing Decision-1.1 deployment, pass `-DecisionDeployment 'its-name'`. Model Router Auto uses the resource's Responses endpoint. It needs no separate router deployment. [Decision deployment](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/use-foundry-models-microsoft-decision) · [Model Router Auto](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/model-router)
4. When the terminal prints **Now listening**, open the station, leave the terminal running, and hand the browser tab to the learner. For subsequent launches use `./Start-Exercise.ps1 @lab`. Stop the station with **Ctrl+C**. Reopen the address in a fresh browser session for a new learner. [Local station](http://127.0.0.1:5187)
5. If the CLI reports an expired access pass, obtain a current lab allocation and refresh that participant’s Session 1 CLI sign-in. If Azure is unavailable, start the station with `./Start-Exercise.ps1 -PracticeOnly`. It can use the written examples immediately after a prediction and genuine recordings once captured. The first local build needs access to the npm and NuGet package feeds.

## Rehearse before delivery

On 6 December 2026, Auto initially reported that Azure was preparing instant inference quota on a fresh Australia East subscription. A later retry succeeded. The station captured all ten requests with the default fixed, Auto and Decision paths. For Coast, the first fixed answer treated Friday dispatch as confirmation of arrival. After the instruction changed, the same model correctly returned **Arrival unconfirmed**. All seven quoted passages appeared exactly in the emails. Auto routed Coast and Redgum to **gpt-5.6-luna** and Northline to **gpt-4.1-nano**. [Dated station recordings and token counts](rehearsal/recorded-runs.json)

The named deployment fallback also completed all ten requests while Auto was unavailable. In Edge, the learner flow preserved both fixed answers, retried only the failed Northline router call and downloaded the predictions, quotes, judgment, routing details and final choice. Practice mode replayed dated answers without making model calls. Check the actual bill when usage is posted.

### If Auto is still preparing quota

Retry Auto once after the other models have answered. If you need a live router for class while Auto is unavailable, deploy **model-router** in the existing lab Foundry resource. On the tested Australia East offer, version **2025-11-18**, **Data Zone Standard**, capacity **10**, succeeded. Select an available pay-per-token deployment within the lab allowance and name it **delivery-router**. In the terminal running the station, press **Ctrl+C** and run the following command from this exercise folder. Keep the same `$lab` values used above. [Microsoft’s Model Router deployment guide](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/model-router)

```powershell
./Start-Exercise.ps1 @lab -RouterDeployment 'delivery-router'
```

Reload the page. Check that the button shows **Ask Model Router (delivery-router)**. The card and downloaded notes identify this deployment and the actual model returned. The class can also use the dated recordings in **Practice mode** if the allocated offer has no suitable live router.

### Verify the learner flow

- On a live participant station, follow the [learner guide](README.md) through the downloaded notes, including the first and revised fixed-model answers. Check the router requested, returned model name, one quote judgment and the learner’s explanation in the download.
- To rehearse retry without spending an extra call on an artificial failure, use the browser’s Network request blocking for the URL pattern `*/api/review/northline/router` before clicking **Compare all three** for Northline. Confirm the fixed and Decision answers remain visible. Remove the block and click **Retry** under the router. Confirm that only its request runs again and the other two results remain.
- Capture playback examples from the prepared live station in a second PowerShell terminal. Run the following command from this exercise folder, identifying the subscription type and region in the source label. Use a descriptive label without personal details.

  ```powershell
  ./rehearsal/Save-Rehearsal.ps1 -Source 'Participant subscription, Australia East'
  ```

  The capture sends ten **additional** requests: the original fixed answer on Coast Cartons and all three paths on all three emails with the revised chat instruction. It writes `rehearsal/recorded-runs.json` only after the full set succeeds. Each record keeps the email, instruction or Decision question, returned model, status, quote where requested, latency, token counts and response ID when reported. Copy the resulting file with the exercise. Reload open tabs to pick it up. In practice mode, repeat the original and revised prompts and verify the displayed source and capture date. Keep any learner-facing notes about a trainer capture labelled as trainer results.
- Use the capture’s `usage` section to record successful calls and tokens by returned model and path. The standard learner sequence also makes ten calls. Record reruns, capture traffic and failed attempts separately. For an estimate, multiply each model’s input and output volumes by the applicable offer’s token rates, then add Auto’s routing charge on its three requests. Note the currency, effective date and any missing usage. Compare the result with the learner’s **$20 full-course allocation** and reconcile against posted Cost Management usage on the participant subscription when it arrives. [Azure pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/openai-service/) · [Router pricing](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router#pricing)
