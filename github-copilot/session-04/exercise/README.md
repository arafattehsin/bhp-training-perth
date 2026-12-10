# Exercise - Show the correct inspection photo upload status

## Business problem

A technician takes a photo of a damaged conveyor guard and attaches it to an inspection report. The tablet displays **Photo saved**, so the technician closes it. At shift handover, the supervisor opens the report and finds that the photo is missing. The upload had not finished when the technician closed the tablet.

Your team looks after the inspection app. Find out what the supervisor wants technicians to see while a photo is uploading and what the service sends back when it has saved the whole file. Fix the message and show when a technician can safely close the tablet.

## 1. See what the technician saw

For first-time setup, follow the [participant prerequisites](../../../PREREQUISITES.md). You can work on your own or with a partner.

1. If the launcher has opened this guide in a fresh VS Code window, continue with step 2. Otherwise, find the supplied Session 4 **exercise** folder.

   - **Windows** — Open that folder in File Explorer. Type `powershell` in its address bar, press **Enter** and run `.\Start-InspectionPhoto.ps1`.
   - **Mac** — Open Terminal in that folder and run `pwsh -File ./Start-InspectionPhoto.ps1`.

   The launcher opens a practice copy of the app and this full guide together in VS Code.
2. Trust the exercise folder. Open **Terminal → New Terminal** in that window and run `node server.mjs`. Open the local link printed in the terminal. Keep the terminal running. If the port is busy, run `node server.mjs 0` and open the link it prints.
3. Leave **Final response** set to **201 Created**. Click **Replay inspection upload** once. Read the message and the **Service response** underneath. The [replay responses](inspection-photo/replay/responses.json) contain the values the app uses for this check. Pause here. What would you do if this were your tablet?
4. In the same VS Code window, open Copilot Chat. Select the **Copilot** session target, a **local** session, and **Copilot Fusion** (or your organisation’s approved model). Keep this chat for steps 2–4. The replay uses supplied responses on your laptop. You won’t need an Azure subscription or a photo of your own.

## 2. Read the technician’s report

You’ll use two connections that let Copilot look up evidence. The GitHub connection opens the technician’s report and the supervisor’s reply. The Microsoft Learn connection looks up what each upload response means. Both are listed in the workspace’s `.mcp.json`. Send this in Copilot Chat. If asked to start or trust **inspection-github**, approve it and sign in to GitHub. The issue is public.

```text
Use inspection-github. Call get_me and show my GitHub login. Read issue 1 and its
comments in arafattehsin/inspection-photo-workshop. What happened to the technician?
Quote both messages the supervisor wants on the tablet, and link directly to that
comment. Leave the code alone for now.
```

Expand the GitHub tool call in chat and open the comment. Check that Copilot has quoted both messages correctly. Tell Copilot what the browser showed after your first click and ask it to record that observation and the GitHub link in `decision.md`.

## 3. Find out what the service confirmed

In the same Copilot chat, ask what the service sends back while an upload is in progress and when it is complete.

```text
Use inspection-learn to search Microsoft Learn for Microsoft Graph driveItem upload
sessions. Open the article you find. For a file sent in parts with automatic
completion, how do we recognise a response asking for more bytes? What are the two
possible final response codes, and what does their body contain? Show the article
link and add the rule and source to decision.md.
```

Open the article from the tool result. Compare **examples 2 and 3** with the response still visible in your browser. If the article opens at the top, jump to [Example 2, Upload bytes to the upload session](https://learn.microsoft.com/en-us/graph/api/driveitem-createuploadsession?view=graph-rest-1.0#example-2-upload-bytes-to-the-upload-session). Explain to your partner, or in one sentence to yourself, what the service has confirmed so far.

If either server needs attention, open the Command Palette (**Ctrl+Shift+P** on Windows, **Command+Shift+P** on Mac), choose **MCP: List Servers**, select the named server, and start it or authenticate if prompted. Microsoft Learn requires no sign-in. If your organisation blocks a server, open the [supplied sources](inspection-photo/supplied/sources.md). Use the section for that server and tell Copilot which supplied source you read.

## 4. Prove the problem, then fix the message

Send the first prompt. Wait to see the failing assertion before sending the second.

```text
Find the function that chooses the tablet message. Add one regression test for the
first-part response from replay/responses.json, using the supervisor’s exact wording.
Run node --test. Show me the expected and actual messages and record the failing
result in decision.md. Stop before editing the app.
```

```text
Fix the status function so it follows the upload rule we found and uses the
supervisor’s wording. Keep the service-error behaviour. Use the check-photo skill to
run the tests and record the result. Show me the change and link to decision.md.
```

Refresh the browser. Click **Replay inspection upload**, read the message, and then click **Show final response**. Read the message again. Tell Copilot what you actually saw for the first part and the final `201` so it can add both observations to `decision.md`.

## 5. Review the second way an upload can finish

1. Open a new Copilot chat in the same workspace. Below the chat input, open the **Agent** picker and select **photo-reviewer**. Send the prompt below.

   ```text
   Read decision.md, the implementation and the tests. We checked a final 201. What
   evidence do we have for a final 200? Identify anything still missing and cite the
   code or test you checked.
   ```

2. In the browser, change **Final response** to **200 OK**. Select **Replay inspection upload**, then **Show final response**. Compare the last message with the one you saw for `201`.
3. Return to your original editing chat. Share your observation and the reviewer’s finding. Ask Copilot to add a test for the `200` case if one is missing, run the tests again and update `decision.md`.
4. Write the last two sentences in [your decision record](inspection-photo/decision.md) yourself. Say whether the technician can trust the message in the cases you tried, and name the evidence that led you to that decision.

**You’re finished when** your decision names what appeared during the upload, what appeared after each final response and why those observations support your answer.

**Finish or reset.** Press **Ctrl+C** in the server terminal when you finish. To repeat the exercise from the beginning, run the launcher again from the training materials. Your first copy and its decision are kept.
