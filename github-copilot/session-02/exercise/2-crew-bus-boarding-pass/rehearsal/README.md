# Crew bus exercise rehearsal

On 24 November 2026 the Windows launcher opened the learner README and crew bus together in VS Code 1.147 and Edge 157.

| Check | Observed result |
| --- | --- |
| Navigate the guide | The locked README preview stayed open while its skill link opened the Markdown source in an editor. The guide and skill links were also checked against a clean practice copy. |
| Run the skill | In VS Code Copilot Chat with terminal sandboxing enabled, `/capture-boarding-pass` invoked the built-in `runTask` tool. At **Allow task run?**, the operator selected **Allow Once**. Copilot read the task output and the generated evidence, then reported **MATCH → MISMATCH → MATCH** with links to the JSON and screenshot. [Before](before.png) |
| Review the fault | In a fresh chat, **Boarding Pass Reviewer** found the latest completed capture on its own, compared it with the approved pickup and returned **Hold**. It reported that the passenger saw **Board at Admin Gate** instead of **Workshop Gate** and cited `boardingPass` using `trip.scheduledStop`. |
| Trace the hook | The VS Code terminal profile launched the Copilot CLI with its configured file-edit tools. In a fresh CLI prompt-mode session, a real `apply_patch` call was denied. The approved JSON had the same SHA-256 before the attempt and after the repair. [Tool result](../examples/hook-denial.txt) |
| Repair and recapture | VS Code Copilot Agent read the scoped guidance and changed one app file. The pass used `activeStop(trip)` and displayed the scheduled gate on its previous-stop line. Refresh preserved the moved trip. The updated skill was also tested in a clean copy with the prepared repair: Copilot ran the workspace task, read the new evidence and all three states matched. [After](after.png) |
| Check Memory | The supplied fresh-session excerpt and the rail source were checked against the original Port Hedland rehearsal. The bus's local fallback is in `public/trip.mjs`. |
| Decide independently | Reset restored **Board at Admin Gate** and removed the previous-stop line. A second move produced **Board at Stores Gate** and **Previously Admin Gate** in Edge. [Second destination](stores-gate.png) |
| Recover and restart | The supplied repair checkpoint passed all three capture states in a separate copy. A fresh launch prepared the original faulty pass with an empty evidence history. |

The workshop task is [Capture boarding pass](../.vscode/tasks.json). It starts the fixed Node capture script in VS Code. If task execution is disabled by classroom policy, Copilot reports that the live check is unavailable. The trainer can use the labelled rehearsal images for discussion.
