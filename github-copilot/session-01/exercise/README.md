# Exercise - Hand the maintenance queue to the next shift

## Business problem

At 18:00 the maintenance coordinator filters the board to open, high-priority jobs. One job needs attention. The coordinator sends the link to the next shift, but the person who opens it sees all six jobs. They have to ask which one to work on.

Your team looks after the board. Make it possible for the coordinator to share the filtered list and for a colleague to reopen it later. You’ll check the handover from both sides, including what the next shift sees when there are no matching jobs.

## 1. Reproduce the handover

If you are setting up for the first time, follow the [participant prerequisites](../../../PREREQUISITES.md). Copy the Session 1 **exercise** folder to a location where you can edit it. In VS Code, choose **File → Open Folder** and open your copy. Choose **Terminal → New Terminal** and run these two commands. Leave the server running.

If you are in a pair, one person drives Copilot and the other checks the link. On your own, use a private browser window for the receiving shift. Both windows use the server on your computer.

```powershell
node --test "app/*.test.mjs"
node app/server.mjs 4311
```

The 20 starter tests pass. Open the [incoming handover](http://127.0.0.1:4311/?status=open&priority=high). Record the selected controls, count and first job. Compare the board with the [same query at the API](http://127.0.0.1:4311/maintenance-requests?status=open&priority=high). Which layer lost the coordinator’s intent?

## 2. Set an acceptance test and steer Copilot

In VS Code, choose **Terminal → New Terminal** again. In this second terminal, run `node --test handover.test.mjs`. This supplied case should **fail** on the starter. Read the job IDs in its output. It checks what the controls request. You’ll need a second browser window to prove what a colleague sees.

Open **Copilot Chat** in VS Code and choose an available Fusion effort or approved model. Share the board and API results you observed, then send this prompt.

```text
Trace the incoming link from the page through the controls to the API. Why do the
board and API disagree? Propose the smallest frontend change that lets another
person open my filtered view. Wait for me to review.
```

Ask where the two selections should live so a colleague can reproduce them. Agree what **All priorities** should preserve and what **Clear filters** should remove. Record one decision you made and why. If VS Code Chat needs sign-in, an approved, signed-in Copilot CLI can run the same prompts in the terminal.

## 3. Build the handover

Tell Copilot what you decided, then send this prompt in the same chat.

```text
Add a labelled Priority selector (All priorities, High, Medium, Low) and Clear
filters beside Status. Keep the page URL in sync with both selections, omit defaults
and restore the controls and rows from the URL on first load. Use the existing
queueQuery and queue loader. Preserve keyboard use, the API and the sample data. Add
a regression test for reopening a handover. Show the changed files.
```

Inspect the diff. Follow one selection from the URL to the controls and into the request. Run `node --test "app/*.test.mjs" handover.test.mjs` yourself. Identify what the supplied test would still miss if every test passed.

## 4. Swap shifts and accept the change

| Driver                                                           | Receiving shift’s evidence                                                                                                                                                   |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Select High first, then Open. Copy the address from the browser. | Paste it into a fresh private window. **Open** and **High** are selected, the count is **1**, and the row is **MR-101**, the workshop label printer. Reload and check again. |
| Keep Open and choose All priorities.                             | Three open jobs appear: **MR-101, MR-102, MR-105**. The address keeps only the status filter.                                                                                |
| Select Closed and Low.                                           | The board shows **0 requests** and **No matching requests**. Focus **Clear filters** and press Enter. All six return and the filter parameters disappear.                    |

**You’re finished when** a colleague can reopen the link and you can show the three results in the table. Bring the link, one test result and one decision you made with Copilot to the debrief.

**If your suite is green but the board disagrees:** in one rehearsal, 25 tests passed and Clear filters still returned only the two closed jobs. Tell Copilot the exact controls, keypress, expected IDs and actual result. Inspect what the test used in place of a real radio group, then rerun the browser check after the fix.

## Optional practice

Finish the core checks first. If they pass, swap roles. An old bookmark points to [Open with an obsolete priority](http://127.0.0.1:4311/?status=open&priority=urgent). Predict what will happen, then open it. A colleague must still see the **three open jobs**. The Priority control should return to **All priorities** and the address should contain only `?status=open`.

Give Copilot the observed behaviour and ask it to test that rule. Try the reverse case, [unknown status with a valid priority](http://127.0.0.1:4311/?status=retired&priority=high). Which selection should survive? Prove it with the count, IDs and cleaned address. If your implementation already handles both, find the test that protects each case, or add the missing one.

For a Fusion comparison instead, repeat the core brief in a fresh starter at a second effort and compare one concrete difference in the diff or tests.

When you finish, stop the server with **Ctrl+C** in its terminal.
