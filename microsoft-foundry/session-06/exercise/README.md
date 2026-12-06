# Would you release the lost-property assistant?

**Foundry portal, then PowerShell for cleanup**

Reception wants to use the assistant on the next shift. Try one message, find the record of what happened and decide whether you would release the version you tested. Your deliverable is a short handover for the person taking the shift.

## Before you start

- Open **training** in your issued lab subscription. Under **Build → Agents**, open **lost-property**. Bring your Session 5 notes, including which instructions you tried, your optimisation run ID and scores if available, and one reply you checked. Session 5 ends with an unsaved candidate. Record the saved version you open today. [Open Foundry](https://ai.azure.com/) · [Session 5 notes](../../session-05/exercise/README.md)
- Ask your trainer for the name of the **Application Insights** resource connected to your project. You will use it to find the record of your test.

<details>
<summary>Trainer preparation for tracing and routines</summary>

Before the first message, open **Build → Agents → Traces → Connect**. Choose or create an Application Insights resource in the dedicated lab group. Select **Project Managed Identity** for authentication. Check that the project identity has **Monitoring Metrics Publisher** on that resource. For log queries the learner needs **Log Analytics Reader** or equivalent access and, for protected tables, **Privileged Monitoring Data Reader**. Confirm the learner can open **Routines** with **Foundry User** or higher on the project in a supported region. [Tracing setup](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/trace-agent-setup) · [Trace ingestion permissions](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/trace-ingestion-entra-authentication) · [Routine prerequisites](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/use-routines#prerequisites)

</details>

## 1. Try the same message twice

1. In the agent playground, start a new conversation. Send **I left my red notebook in the café. Use the blue heading on the draft.** Copy the reply and version into your notes. Did it use both facts? Did it ask for a detail you already gave it?
2. Expand **Guardrails** in the playground. Select **Manage guardrail → Guided guardrails setup**. Answer for this lab. An internal reception team enters fictional text. The assistant drafts replies from user messages and has no connected tools, code or actions that change a record.
3. Review the recommendations. Write down one control and where it applies. Choose **Create guardrails**, enter `s6-reception-guided` for the name, and confirm. Reopen the saved agent. Check that **Guardrails** shows this name and record the new version. If the wizard returns to its first question, check the saved version before repeating it. The rehearsal only showed the new policy after we entered the explicit name. [Guided setup](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guided-set-up)
4. Open a new conversation on that saved version. Send the same message. Record the time, reply or block, and response ID if shown. A completed reply is a valid observation. Judge the reply against the reception task.

## 2. Find that request

Open **Build → Traces** in the left navigation under **Observe**. Paste your second response ID into **Search by trace ID, conversation ID, or response ID** and press Enter. If you only have the time, find the recent **lost-property** entry that matches. Select the trace ID, open the agent operation and compare its input and output with your conversation. Copy its response ID and trace ID. A trace groups the operations for one request. If the list is empty, give it a few minutes and refresh. If it stays empty, record the missing trace and continue.

To see the same request in Azure, open the connected **Application Insights** resource, then **Logs**. If the menu at the top right of the editor says **Simple mode**, choose **KQL mode**. Paste the query below, replace `PASTE_TRACE_ID` with your trace ID and select **Run**. Compare the operation ID in the returned rows with the trace you opened. [Viewing traces](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/trace-agent-setup#view-and-analyze-traces) · [Query editor modes](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/log-analytics-simple-mode#switch-modes)

```kusto
union requests, dependencies
| where timestamp > ago(1d) and operation_Id == "PASTE_TRACE_ID"
| project timestamp, name, operation_Id
| order by timestamp asc
```

## 3. Run one timer

1. In the same project, open **Build → Agents → Routines → + New routine**. Enter `lost-property-handover` as the name, select **lost-property** as the agent, and enter **Draft a reception note for a red notebook last seen in the café.**
2. Under **Authorization**, choose **Microsoft Entra creator identity (user-based)** so you can open the reply with your lab account. Under **Trigger**, change **Recurring schedule** to **One-time schedule**. Set **Run at** to tomorrow in your browser’s local time, so you can test it now and remove it before it is due. Choose **Create & start**.
3. Open that routine and select **Test run** once. In its past runs, wait for a final state, then select the response ID. Save the status, ID and reply or error. If the link says the response cannot be found, use the trace lookup below. Did the reply give reception a usable note?
4. Choose **Delete** on your routine and confirm. Return to **Routines**, refresh and check that your timer is gone. [Routine walkthrough](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/use-routines)

<details>
<summary>My timer finished, but I can’t open its reply</summary>

Copy the **response ID** from the past-run row. Return to the same **Application Insights → Logs** editor you used in step 2. Paste this query, replace `PASTE_RESPONSE_ID` and select **Run**. Read **reply** in the results. In the rehearsal, the run was visible in history and its reply was readable through the trace. If telemetry is still arriving, refresh after a few minutes. If message content is unavailable, save the ID and status and record that the reply is unavailable.

```kusto
union requests, dependencies
| where timestamp > ago(1d)
| where tostring(customDimensions["gen_ai.response.id"]) == "PASTE_RESPONSE_ID"
| where name startswith "invoke_agent lost-property"
| project operation_Id, reply = tostring(parse_json(tostring(customDimensions["gen_ai.output.messages"]))[0].parts[0].content)
```

</details>

## 4. Write your handover

| What the next shift needs | What to put in your notes |
| --- | --- |
| Release or hold | Name the agent, saved version, intended users and your decision. Quote one reply that supports it. |
| Quality and safeguards | Give the Session 5 run ID and scores, identifying any unsaved draft. Add today’s guardrail result, trace ID and timer result. Mark any missing evidence. |
| Cost and data | Estimate notes per shift. If you have cost for measured calls, divide it by the number of successful notes and record the currency. Otherwise mark cost pending. Say what data reception may enter and who may read traces. |
| Support and rollback | Name who monitors failed replies, what would trigger a hold or rollback, and which tested version or manual reception process they would use. |

**If a cloud feature is unavailable**, mark that live step pending. Open the saved lost-property rehearsal. Find the version that the trace identifies, then read the timer’s reply. Would you release that version to reception? Label any results you use **trainer rehearsal, 6 December 2026**. [Lost-property release evidence](rehearsal.md)

## 5. Finish the lab

Save your notes outside Azure first. If your trainer has scheduled an extension, record the retained resources, owner and cleanup date, then finish here.

1. Open the **training** project’s **Monitor → Cost Control** tab. If your lab has a project-specific rule, select it, check its scope and choose **Delete**. Azure needs those rules removed before the project can be deleted. [Managing project cost controls](https://learn.microsoft.com/en-us/azure/foundry/how-to/create-cost-controls#edit-or-delete-a-cost-control)
2. In Azure portal, open your participant resource group. Check its subscription and contents against your Session 1 allocation. Locate the Foundry resource that owns your hosted agent, the Search service and any registry used by your lab. Note any resources created in another group so their owner can verify them separately.

In VS Code Explorer, right-click **microsoft-foundry → setup** and choose **Open in Integrated Terminal**. Run `pwsh` if needed. For the default **participant** lab in **australiaeast**, run the following. If you used a different lab name or region in Session 1, replace those two values first. This deletes the dedicated lab group and everything inside it.

```powershell
$sub = Read-Host 'Issued subscription ID'
$tenant = Read-Host 'Issued tenant ID'
./Start-FoundryLab.ps1 -SubscriptionId $sub -TenantId $tenant -LabName participant -Location australiaeast -Cleanup
```

Wait for **Cleanup verified** and the name of your group. Record the result alongside the timer deletion. Account for any separately listed resources with your trainer before signing out with `az logout` in the same terminal. [Course cleanup](../../setup/README.md#clean-up-at-the-end-of-the-training)
