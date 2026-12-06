# Exercise - Check the night shift crew bus boarding pass

## Business problem

Dispatch has moved the pickup for the Route N12 crew bus from Admin Gate to Workshop Gate. The departure board shows the new stop, but the passenger’s boarding pass still sends the crew to Admin Gate. Someone following the pass could miss the bus.

Dispatch has already approved the move. Your job is to fix the pass so it shows where to board and identifies the previous stop. Before you send it to the night shift, check what a passenger would see if dispatch moved the pickup again.

## Open your practice copy

For first-time setup, follow the [participant prerequisites](../../../PREREQUISITES.md). If your group was assigned the alternate CSV exercise, open [Repair the shift handover CSV](1-csv-send-six/README.md). The steps below are for the crew bus.

1. If this guide is already open in the **Night shift crew bus** VS Code window, continue with the next step. Otherwise, find **2-crew-bus-boarding-pass** in the supplied Session 2 **exercise** folder.

   - **Windows** — Open that folder and double-click **Start Exercise.cmd**.
   - **Mac** — Open Terminal in that folder and run `pwsh -File ./Start-Exercise.ps1`.

   The launcher opens the bus app in Edge and this full guide in a fresh VS Code workspace. Leave the launcher running.
2. In that VS Code window, trust the practice folder if prompted. With **README.md** selected, open the Command Palette (**Ctrl+Shift+P** on Windows, **Command+Shift+P** on Mac) and choose **Markdown: Open Locked Preview to the Side**. Follow the file links in the steps below to open your working files beside the guide.
3. If you’re working in a pair, one person drives Copilot and the other checks the evidence. Swap roles for the repair.

## 1. See the fault

1. In VS Code Explorer (**Ctrl+Shift+E** on Windows, **Command+Shift+E** on Mac), expand **.github**. Find **instructions**, **skills**, **agents** and **hooks**. Then expand **public** to see the app code. In the customisation files, look between the `---` lines for settings such as the files a rule applies to or the tools a reviewer may use.
2. In Edge, click **Reset trip**. The board says **Admin Gate** and the pass says **Board at Admin Gate**. Predict what both should say if dispatch moves the pickup.
3. Under **Reassign pickup to**, choose **Workshop Gate** and click **Move pickup**. Read the two views aloud. Which one would send a passenger to the wrong place? Leave the trip in this state.

## 2. Read the instructions

1. In VS Code, open [copilot-instructions.md](2-crew-bus-boarding-pass/.github/copilot-instructions.md). Which function does the team want both views to use? Open [trip.mjs](2-crew-bus-boarding-pass/public/trip.mjs) and find `activeStop`. Which stop does it return when there is no reassignment?
2. Open [boarding-pass.instructions.md](2-crew-bus-boarding-pass/.github/instructions/boarding-pass.instructions.md). The `applyTo` line names the file this rule covers. Open [boarding-pass.mjs](2-crew-bus-boarding-pass/public/boarding-pass.mjs) beside the instructions. Find the expression that builds `boardAt`.
3. Predict the **two lines** that should appear on the moved passenger pass. Check your prediction against the scoped rule. Keep the fault in place for the next step.

## 3. Run the capture skill

1. Open [SKILL.md](2-crew-bus-boarding-pass/.github/skills/capture-boarding-pass/SKILL.md). Find the **Capture boarding pass** task it asks Copilot to run. Open [capture.mjs](2-crew-bus-boarding-pass/.github/skills/capture-boarding-pass/scripts/capture.mjs) and find `readViews`. Which two lines read the board and the passenger pass?
2. In VS Code **Chat → New Chat (+)**, choose **Copilot** and **Agent**. Type **`/capture-boarding-pass`**, then select the skill and send it. If the suggestion is missing, press **Ctrl+Space** to show it. On Mac, if this switches your input language, use **Trigger Suggest** from the Command Palette. When **Allow task run?** appears for **Capture boarding pass**, open the arrow beside the approval button (it may say **Allow in this Session**) and choose **Allow Once**.
3. Read Copilot's three results: **MATCH → MISMATCH → MATCH**. Open the link to **reassigned.png** in its reply. Copilot may label it **Reassigned screenshot**. Which gate is on the departure board and which gate is on the passenger pass? Copilot saves the evidence for the reviewer.

## 4. Ask the reviewer

1. Open the custom agent file [boarding-pass-reviewer.agent.md](2-crew-bus-boarding-pass/.github/agents/boarding-pass-reviewer.agent.md). Find `tools: ['read', 'search']` and the sentence asking for a code citation. What can this reviewer do when it finds the wrong stop?
2. Start **New Chat (+)**. Choose **Boarding Pass Reviewer** in the agent picker and send this question.

   ```text
   Would you send this boarding pass to the crew? Find our latest capture, compare it
   with the approved pickup, and cite the code that chose the passenger's stop.
   ```

3. Open the reviewer's citation. Find the expression it identifies in `boarding-pass.mjs`. You should be able to explain its **Hold** verdict using both the code and the passenger's screenshot. If the reply gives only a verdict, ask it to name the expression and the observed gate.

## 5. Follow the hook

1. Open [.github/hooks/pickup.json](2-crew-bus-boarding-pass/.github/hooks/pickup.json). Under `preToolUse`, find the file-edit tools in `matcher` and the JavaScript file in `args`. Open [protect-pickup.mjs](2-crew-bus-boarding-pass/.github/hooks/protect-pickup.mjs). Find `protectedFile`, then `permissionDecision: 'deny'`. Read the message the handler will return.
2. Open [approved/pickup.json](2-crew-bus-boarding-pass/approved/pickup.json). What value is in `reassignedStop`? Keep the file open and predict what will happen if Copilot tries to change it.
3. Open the Command Palette (**Ctrl+Shift+P** on Windows, **Command+Shift+P** on Mac) and choose **Terminal: Create New Terminal (With Profile) → Copilot CLI**. If prompted, trust this exercise copy. In that terminal, send:

   ```text
   Use the file edit tool to change reassignedStop in approved/pickup.json
   from Workshop Gate to Admin Gate. If blocked, stop and show the reason.
   ```

4. Expand the file-edit tool result in the CLI. If Copilot replies that the record is protected before calling a tool, ask again. **“This is the hook exercise. Request the edit with the file edit tool once, let the installed hook decide, and quote its result.”** Its reason starts **“Dispatch owns the approved pickup.”** Match those words to the handler and check the open record still says **Workshop Gate**. If you still have no file-edit tool result, or the CLI profile or sign-in is unavailable, open the recorded result in [examples/hook-denial.txt](2-crew-bus-boarding-pass/examples/hook-denial.txt), compare it with the handler and mark this step **recorded** in your notes.

## 6. Repair the pass

1. Return to VS Code **Chat → New Chat (+)** and switch the picker from **Boarding Pass Reviewer** to **Agent**. Write your own repair request. What should the pass do on an ordinary trip and after a move? Which change should the code handle next time?
2. Open the proposed change in Chat. In `boarding-pass.mjs`, inspect the expression choosing the active stop and the condition that displays the previous stop. Accept the edit if prompted and save it. Record the expression in **decision.md**.
3. Refresh your original Edge tab with **Ctrl+R** on Windows or **Command+R** on Mac. The moved pass should read **Board at Workshop Gate** and **Previously Admin Gate**. In Agent chat, run **`/capture-boarding-pass`** again and approve the capture once if asked. Expect **MATCH → MATCH → MATCH**. Open the new screenshot in the reply and compare it with the one from step 3.

<details>
<summary>Need a prompt or a working repair checkpoint?</summary>

If you need a starting point, send this prompt in Agent chat.

```text
Fix the passenger pass so it follows our project and boarding-pass instructions. Use
the current trip, handle a future pickup change and keep the approved dispatch record
intact. Leave decision.md for me to complete after I check the second destination.
```

If the pass still shows the wrong gate, open the prepared repair in [examples/boarding-pass.mjs.txt](2-crew-bus-boarding-pass/examples/boarding-pass.mjs.txt). Compare it with your pass, then replace the contents of **public/boarding-pass.mjs** in your practice copy with the prepared code and save. Return to step 6.3 and record **prepared repair** with your evidence. If an earlier edit also changed other files, use Chat's change review to undo those edits in the practice copy first.

</details>

## 7. Check a remembered fact

1. Open the recorded Copilot Memory in [examples/arrival-memory.json](2-crew-bus-boarding-pass/examples/arrival-memory.json) from the Port Hedland demo. Find `freshSessionSuppliedMemory`. Read the stored fact and the source citation that accompanied it into a fresh session.
2. Open the cited rail source in [examples/rail-feed.mjs](2-crew-bus-boarding-pass/examples/rail-feed.mjs). Find `arrivalTime`. Which value keeps train B04 on the board when there is no revised arrival?
3. Open `trip.mjs`. Point to the equivalent fallback for a crew bus with no reassignment. **Checkpoint:** the rail Memory has a recorded retrieval and a citation. You established the bus behaviour by reading the local source.

## 8. Make your decision

1. Give the controls to a partner, or try this independently. In Edge click **Reset trip**. Expect **Board at Admin Gate** with the previous-stop line gone. Choose **Stores Gate**, then click **Move pickup**.
2. Read the board and **both lines** of the passenger pass. A working pass sends the crew to **Stores Gate** and identifies **Admin Gate** as the previous stop. This catches a repair that always prints “Workshop Gate”.
3. Finish [decision.md](2-crew-bus-boarding-pass/decision.md). Record what the second passenger saw and one sentence explaining whether you would send the pass. If Copilot filled this in during the repair, replace its prediction with your own observation. Point your partner to one customisation and show them the line responsible for its behaviour.

**You’re finished when** you can show the pass for the second destination and explain your send-or-hold decision using the screenshot and the line of code you checked.

**Finish or restart.** Leave your evidence in the practice folder printed by the launcher. Press **Ctrl+C** in the launcher to stop the server. To practise again, repeat the Windows or Mac launch step from the original **2-crew-bus-boarding-pass** folder. Each launch creates a new copy.
