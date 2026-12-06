# Exercise - Repair the shift handover CSV

## Business problem

The maintenance coordinator filters the board to the one open, high-priority job and downloads a CSV to send to the next shift. The board shows one job, but the file lists all six. Someone who only receives the file cannot tell which jobs the coordinator selected.

Make the download match the board, in the same order, with each handover note intact. The next shift needs to be able to check the exported file for themselves, including a download made when there are no matching jobs.

## Open one working copy

For first-time setup, follow the [participant prerequisites](../../../../PREREQUISITES.md). In a pair, one person drives VS Code and the other checks the board and downloads. On your own, use a fresh terminal for the final check.

1. Open the **1-csv-send-six** folder that contains this README. On Windows, open PowerShell there. On Mac, open Terminal in that folder, type `pwsh` and press **Return**. Run the block to open a fresh workshop copy in VS Code.

   ```powershell
   $work = Join-Path ([IO.Path]::GetTempPath()) ("fieldwork-export-" + [guid]::NewGuid())
   Copy-Item -LiteralPath ./workspace -Destination $work -Recurse -Force
   git -C $work init -q
   New-Item -ItemType Directory -Path (Join-Path $work 'proof') | Out-Null
   code -n $work
   ```

2. Leave that setup PowerShell open. In the **new VS Code window**, open **Chat** and select **New Chat (+)**. Set **Session Target** to **Copilot** and the **Agent** picker to **Agent**.
3. In VS Code, choose **Terminal → New Terminal**. Run the test command and check for **25 passing tests**, then run the server command. Copy the full `http://127.0.0.1:…` address printed by the server into Edge’s address bar and press **Enter**. Keep this terminal running.

   ```powershell
   node --test "tests/*.test.mjs"
   node server.mjs 0
   ```

4. In the same VS Code window, open a **second terminal** with the **PowerShell** profile. On Mac, you can also open a regular terminal there and run `pwsh`. Paste the helper below **once** in this terminal. Use it whenever the guide asks you to run `Save-BoardDownload`. It copies your Edge download into **proof** under the filename you give it.

   ```powershell
   function Save-BoardDownload([string]$name) {
       $source = (Read-Host 'Paste the full path of the newest Edge download').Trim('"')
       Copy-Item -LiteralPath $source -Destination (Join-Path 'proof' $name) -ErrorAction Stop
       Get-Item -LiteralPath (Join-Path 'proof' $name) | Select-Object Name, Length
   }
   ```

## 1. Reproduce the problem

1. **In Edge**, click **Open**, set the **Priority** dropdown to **High**, and wait for **1 request**. Read the ID in the table: **MR-101**. Below the table, under **Shift handover**, click **Download CSV**.
2. **In the second VS Code terminal**, run `Save-BoardDownload 'before.csv'`. Leave the terminal waiting for a path.

### Save an Edge download

1. In Edge, open **Downloads** with **Ctrl+J** on Windows or **Command+Option+L** on Mac. Find the newest download whose name starts with **shift-handover**. Click its **Show in folder** icon.
2. On Windows, right-click the selected CSV in File Explorer and choose **Copy as path**. On Mac, select the CSV in Finder and press **Option+Command+C** to copy its pathname.
3. In the waiting VS Code terminal, paste the path and press **Enter**. Check that the terminal prints the filename you requested, such as **before.csv**.

### Compare the screen and the download

1. In the second VS Code terminal, run `Import-Csv -LiteralPath proof/before.csv | Select-Object -ExpandProperty id`. You should see **MR-101 through MR-106**. Keep `proof/before.csv` as evidence of the original fault.
2. **Paste in VS Code Chat.**

   ```text
   Open + High shows only MR-101. My saved proof/before.csv has six jobs. Trace the
   table and the download to their row sources. Cite the two functions I should open.
   Read only.
   ```

3. **Check the answer yourself.** Open `public/queue.mjs` and find `loadQueue`. It receives the filtered rows. In `public/handover.mjs`, find the **Download CSV** click handler inside `displayHandover`. It fetches `/maintenance-requests` again without the filters, which explains the six jobs.

## 2. Teach Copilot the rule and fix the export

**Paste at the bottom of `.github/copilot-instructions.md`** in your working copy and save. You can use your own wording if you keep these acceptance criteria:

```text
Download exactly the visible jobs in screen order. Keep the five columns id,
summary, status, priority, handoverNote. Preserve commas, quotation marks and line
breaks inside fields. An empty result downloads only the header. Disable downloading
while the board is loading or unavailable.
```

**Paste at the bottom of `.github/instructions/tests.instructions.md`** and save:

```text
For a CSV change, assert the ordered job IDs and the full note after parsing,
including a note containing both a comma and quotation marks.
```

Select **New Chat (+)** and check that **Agent** is selected. Paste into VS Code Chat to use your saved rules.

```text
Repair the handover CSV according to our workspace instructions. Keep the same
download button, filename and API. Add regression coverage in tests/ and run the
project tests.
```

**Check before moving on.** In the second terminal, run `node --test "tests/*.test.mjs"`. Open the changed test in `tests/` and read the assertion that would detect a damaged note. Open the changed download callback and check which rows it now exports. If the repair stalls, use the [reference fix](#if-you-get-stuck) and continue here.

## 3. Teach one skill to check the real files

**In Edge**, refresh the fixed board. Repeat these steps for each row in the table.

1. Set the filters. Wait for the expected IDs and click **Download CSV** under **Shift handover**.
2. Run the command from the table in your second terminal. When it asks for the path, follow [Save an Edge download](#save-an-edge-download).

| Click status / choose Priority | IDs you should see in the table | Run in the second terminal |
| --- | --- | --- |
| Open / High | MR-101 | `Save-BoardDownload 'open-high.csv'` |
| Open / All priorities | MR-101, MR-102, MR-105, in that order | `Save-BoardDownload 'open-all.csv'` |
| Closed / Low | No matching requests | `Save-BoardDownload 'empty.csv'` |

**In VS Code**, open `.github/skills/check-handover/SKILL.md`. Its `description` tells Copilot when to use it. You will change its procedure so an operator can repeat your checks. Change the existing `4. Return` to `5. Return`. **Paste this new step immediately above it**, then save:

```text
4. Run these four commands separately from the workspace root, one tool call per command. The first download should fail. Continue after it, quote each result and mark unexecuted checks as pending.

   node .github/skills/check-handover/scripts/check-export.mjs proof/before.csv MR-101
   node .github/skills/check-handover/scripts/check-export.mjs proof/open-high.csv MR-101
   node .github/skills/check-handover/scripts/check-export.mjs proof/open-all.csv 'MR-101,MR-102,MR-105'
   node .github/skills/check-handover/scripts/check-export.mjs proof/empty.csv none
```

Select **New Chat (+)** with **Agent** selected and paste the prompt.

```text
Use the check-handover skill to verify the four saved CSV downloads. Invoke it,
execute its checks and report the original rejection, the corrected results and
anything you could not verify.
```

**Check the tool output.** The checker parses the actual file and compares its columns, row order and field values with `requests.json`. Expect these four results:

| Saved file | Result | Evidence |
| --- | --- | --- |
| `before.csv` | **FAIL** | MR-102 is an unexpected second job. This rejection is the success condition for the original file. |
| `open-high.csv` | **PASS** | Only MR-101. |
| `open-all.csv` | **PASS** | Three ordered jobs. MR-105’s entire note, including the comma and the quotes around “Sign-out cards”, survives in one field. |
| `empty.csv` | **PASS** | Five column names and zero data records. |

If the skill asks for permission, inspect the local checker command and its paths. If it cannot execute commands, run the same four lines yourself and mark the results **operator-run**. If a corrected file fails, compare the selected filters with the saved download, correct the cause and download it again.

## 4. Ask one reviewer and hand over

1. In VS Code Explorer, right-click the **proof** folder and choose **New File**. Name it **decision.md**. Paste these labels, fill in the first five lines with observations from your run, and save.

   ```text
   Original board and downloaded IDs:
   Two source functions I checked:
   Corrected board settings and IDs for each download:
   Four actual checker results and who ran them:
   Test command, pass count and assertion I inspected:
   Review verdict and file/symbol I opened:
   Receiver’s independent check and remaining uncertainty:
   ```

2. **In VS Code**, open `.github/agents/handover-reviewer.agent.md`. Keep the tools as `read` and `search`. **Paste at the bottom** and save.

   ```text
   For a handover decision, name the function that chooses the rows, distinguish saved
   file evidence from code, and say what the operator still needs to confirm.
   ```

3. Select **New Chat (+)**, choose **handover-reviewer** from the **Agent** picker, and paste the prompt.

   ```text
   Can the next shift trust this export? Read public/handover.mjs, proof/decision.md
   and the saved downloads. Cite the code that chooses the rows for Download CSV.
   Give one reason for your verdict and one remaining limitation.
   ```

4. **Open one citation yourself.** Can you follow the visible jobs into the actual **Download CSV** handler? In `proof/decision.md`, record the file and symbol you opened, whether you trust the export, and why. A partner can challenge the verdict by opening a saved file. The reviewer should identify which evidence came from your browser run.
5. **Connect this to the Urgent ticket.** If the team adds **Urgent**, which three places should the next developer check? Point to the dropdown in `public/controls.mjs`, the API values in `filters.mjs`, and the row labels in `public/queue.mjs`. Record one sentence identifying that as repository knowledge. Keep the required CSV column order in the versioned instructions. This is a source check in your local workspace; no Memory account or new feature is required.
6. **Prepare the handover folder.** In the second terminal, run the block to package your rules, skill, reviewer, evidence and sample jobs. Copy the printed folder path for the receiver check.

   ```powershell
   $pack = Join-Path $HOME 'fieldwork-session4'
   if (Test-Path -LiteralPath $pack) { $pack = Join-Path $HOME ("fieldwork-session4-" + [guid]::NewGuid()) }
   New-Item -ItemType Directory -Path $pack | Out-Null
   Copy-Item -LiteralPath .github, proof, requests.json -Destination $pack -Recurse -Force
   Write-Output "Session 4 pack: $pack"
   ```

**Receiver check.** On the computer that created the pack, have your partner open a fresh PowerShell window (on Mac, open Terminal and run `pwsh`). If you’re working alone, open it yourself. Change to the printed folder with `Set-Location -LiteralPath 'PASTE THE PRINTED PATH HERE'`. Keep the quotes and paste only the path after `Session 4 pack:`. Run the checks one line at a time. Expect the original to fail at MR-102, then run the second line to check that the corrected three-job file passes. Add the result and one remaining uncertainty to **proof/decision.md in the pack**.

```powershell
node .github/skills/check-handover/scripts/check-export.mjs proof/before.csv MR-101
node .github/skills/check-handover/scripts/check-export.mjs proof/open-all.csv 'MR-101,MR-102,MR-105'
```

**You’re finished when** the receiver can show why the original file fails and the corrected three-job file passes, and their check is recorded in the pack.

Stop your workshop server with **Ctrl+C** in its server terminal. To practise again, repeat setup from the original exercise folder.

### If you get stuck

- **If the CSV still contains all six jobs**, replay the [shift handover walkthrough](../../../walkthroughs/02-alternate-shift-handover-csv.mp4). Compare the visible row IDs with the rows passed to the CSV builder in your copy. Repeat the download and the checker in the receiver steps above.
- **Missing skill or reviewer:** Run **Chat: Open Customizations**, then look under **Skills** or **Agents** for the names in this guide. If your client cannot invoke them, run the checker yourself and ask your partner to review the source. Record who performed each action.
- **If your group finishes early:** In Edge DevTools, set the network to **Offline**, change a filter and check that **Download CSV** is disabled when **Queue unavailable** appears. Restore the network and verify the recovered selection. Add what you observed to the handoff.
