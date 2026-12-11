# Exercise — Stores Pickup

## First-time setup — prepare your laptop

This is your first Microsoft Foundry exercise. Before class, complete **Before your subscription arrives** in the course setup guide. Choose the Windows or macOS instructions, run the tool checks, then return here. You can do this before you receive Azure credentials. [Open the first-time setup guide](../../setup/README.md#before-your-subscription-arrives)

## 1. Set up Azure and open Stores Pickup

At handover, have your lab sign-in, **subscription ID** and **tenant ID** ready. Check Owner access, credit, currency, expiry and budget alerts with your trainer. The $20 allowance covers the full course. The exercise launcher runs Azure setup for you.

In VS Code Explorer, expand **microsoft-foundry → session-01**. Right-click **exercise** on Windows or Control-click it on Mac, then choose **Open in Integrated Terminal**. If the terminal opens in Windows PowerShell 5.1, Command Prompt or zsh, type `pwsh` and press Enter or Return. In PowerShell 7, run the same command on either platform.

```powershell
./Start-Exercise.ps1
```

1. Let PowerShell prepare the supplied app. When prompted, paste your **subscription ID** first and your **tenant ID** second. Each is a set of letters and numbers separated by hyphens. The tenant ID appears under **Microsoft Entra ID → Overview**. If Azure asks you to sign in, open the address it prints, enter the device code and choose the issued lab account. When Microsoft confirms sign-in, return to the terminal and leave it running.
2. Watch the terminal for your subscription, the project resource ID ending in `/projects/training`, the project endpoint, **Model response** (usually `READY`) and **Model deployment: chat**. The launcher creates or resumes your dedicated lab group, sets up the Foundry resource, project, roles and deployment, then sends a short model request. The backend uses that same sign-in.
3. The browser opens **Stores pickup**. Look for reservation **RS-1042**, **Replacement pump seal** and **Collection enquiry**. Keep the PowerShell terminal open. If the browser stays closed, open the [local exercise app](http://127.0.0.1:5185).

If you ran course setup at handover, use the same IDs. The default group is `rg-bhp-foundry-participant` in Australia East. If your trainer gave you a different region or lab name, add `-Location` or `-LabName` with the same value you used at handover. Reruns use the same resources and send a fresh readiness request.

## 2. Ask about the reservation

Your crew has reserved one replacement pump seal at West Stores. Someone is about to leave the workshop to collect it. Can you tell them whether it is ready? You’ll ask the stores assistant, update the reservation when the part reaches the counter, and check what the crew can now rely on.

1. In VS Code, open the [stores note for RS-1042](backend/reservations/RS-1042.txt). Read the opening line.

   ```text
   Picking in progress. Next stores update at 10 am Perth time. Collection time awaiting confirmation.
   ```

2. In the browser, click **Is my part ready to collect?** What could you tell the crew member before they leave the workshop?
3. In the message box, type **What time?** and click **Send**. Read which event the assistant attaches to 10 am. The opening note gives a time for the next stores update. Pickup is still unconfirmed.

## 3. Change the note and ask again

1. The part has reached the counter. Replace the entire line in the same stores note with the following and save it with **Ctrl+S** on Windows or **Command+S** on Mac.

   ```text
   Ready for collection at the West Stores counter from 10:30 am Perth time.
   ```

2. In the **same browser tab**, click **Is my part ready to collect?** again. Compare the two answers to that question. The second answer should give the West Stores counter and the collection time. The C# handler reads the file each time you ask. [Open the handler](backend/Program.cs)
3. Ask **How long will stores hold it for me?** Look for an answer that acknowledges the missing hold period. An invented deadline is a failed case worth recording.

## 4. Keep your results

Copy this table into your notes. Record what your app actually said, including any differences from what you expected.

| Case | Question | What the note supports | Your observed answer |
| --- | --- | --- | --- |
| Ambiguous, opening note | What time? | The next stores update is at 10 am Perth time. Collection time is unconfirmed. | |
| Normal, updated note | Is my part ready to collect? | Pickup at the West Stores counter from 10:30 am Perth time. | |
| Missing information, updated note | How long will stores hold it for me? | The hold period is unknown. | |

In VS Code, open **Foundry Toolkit → My Resources → Set Foundry Project → Switch project**. Choose your issued subscription and the **training** project. Under **Models → Deployments → Serverless**, find **chat**. Compare the subscription and deployment with the launcher output. Record the model and hosting type you see. The course template requests `gpt-5-mini` with **Global Standard**, which allows processing outside the resource’s region. [Course setup details](../../setup/README.md#launch-the-lab-and-sign-in)

If you cannot find **chat** in VS Code, open **training** in your lab browser and choose **Build → Models → Deployments**. Find the **chat** row and read its model and deployment type there. [Open Foundry](https://ai.azure.com/)

Return to the exercise terminal. Find a **Foundry chat** line printed after one of your browser questions. Save that line with the question it answered. It contains the deployment, response ID, elapsed milliseconds and input/output token counts. The earlier readiness request has its own response ID.

## If you finish early

Open the VS Code Command Palette with **Ctrl+Shift+P** on Windows or **Command+Shift+P** on Mac. Run **Foundry Toolkit: Open Agent Inspector**. In **Playground**, choose **Invocations Protocol**, click the pencil beside the local endpoint, enter **5085** and press Enter. When you see **Connected**, paste this JSON in the request box and click **Send**.

```json
{"reservationId":"RS-1042","message":"Is my part ready to collect?"}
```

Compare the response with the current note and find its new **Foundry chat** line in the terminal. The website and Inspector both use the same C# handler.

## If you get stuck

| What you see | What to do |
| --- | --- |
| Setup stops at sign-in, role assignment or quota | Keep the Azure error and the failed step. Check the two issued IDs with your trainer, resolve the access or quota issue, then run the same launcher again. [Course setup troubleshooting](../../setup/README.md#if-you-get-stuck) |
| The launcher says it cannot open a local port | Look for the terminal already running Stores Pickup. Use its browser tab, or press **Ctrl+C** in that terminal before restarting the exercise. |
| The app still gives the earlier answer | Save the note inside this exercise’s **backend/reservations** folder. Send the question again. Earlier messages remain visible as a record of the answers at the time. |
| The app says the stores note is empty or unavailable | Restore one of the two lines above in `RS-1042.txt`, save it, then click **Retry** on the failed question. |
| Your subscription still cannot invoke the model | Record the blocker and the live check you still need. You can discuss the expected answers from the two notes while your trainer checks the allocation. |

## Finish

Keep your results for the debrief. To reset the local exercise, restore the opening note from step 2 and refresh the browser. Press **Control+C** in the exercise terminal on either platform to stop the two local servers. Keep the Azure project and deployment for the next session.
