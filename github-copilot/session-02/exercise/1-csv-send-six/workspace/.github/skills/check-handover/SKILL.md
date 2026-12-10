---
name: check-handover
description: Verify a Fieldwork handover change before review. Use when checking a shift brief or CSV against the visible maintenance queue.
---

1. Read the active project instructions, the changed handover module and its caller. Identify where the UI obtains the rows passed to the handover.
2. Run `node --test "tests/*.test.mjs"` at the workspace root when terminal access is available. Report the observed pass/fail counts or mark the run as pending.
3. Check Open + High and Closed + Low. Compare the visible IDs with the actual brief or downloaded file. For a browser you cannot drive, give the operator the actions and leave those results pending.
4. Return a short evidence table with columns **Claim**, **Evidence** and **Still to check**. Distinguish a source citation, an executed test and a browser observation.
