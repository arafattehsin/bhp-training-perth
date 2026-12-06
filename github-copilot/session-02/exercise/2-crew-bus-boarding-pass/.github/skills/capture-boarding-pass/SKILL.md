---
name: capture-boarding-pass
description: Capture the crew departure board and passenger pass in Edge and compare their visible pickup information with the approved trip.
disable-model-invocation: true
---

1. Use VS Code’s built-in `runTask` tool to start the existing **Capture boarding pass** workspace task once. Find `runTask` in the tool catalog if needed. The [task](../../../.vscode/tasks.json) runs the [capture script](scripts/capture.mjs) in Edge. Use the task tool directly so VS Code can show its normal approval.
2. Wait for the task to finish. Use `getTaskOutput` if needed. Open the exact `evidence.json` printed on this run’s `Evidence:` line and read the scheduled, reassigned and reset records. A mismatch is a completed check.
3. Report the three MATCH or MISMATCH results and what the board and pass showed after reassignment. Give two clickable workspace-relative links named **evidence.json** and **reassigned.png**, both from this run.

If the task is unavailable, denied or fails, report the reason and stop. Never substitute a shell command, an earlier capture, or a question asking the learner for a file or path.
