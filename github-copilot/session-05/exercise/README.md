# Exercise - Write the monthly spending update

## Business problem

Your manager is preparing the November spending update. Travel spent $4,000 more than planned and Training spent $2,500 less. The figures show how much spending changed. The manager also needs to know why it changed and who to follow up with before sharing the update.

Each team has sent a short note. Use those notes to decide which explanation the manager can include and which team still owes an answer.

## 1. Open your dashboard

If you are setting up for the first time, follow the [participant prerequisites](https://github.com/arafattehsin/bhp-training-perth/blob/main/PREREQUISITES.md).

1. Find the supplied Session 5 **exercise** folder.

   - **Windows** — Open it in File Explorer and double-click **Start Exercise.cmd**.
   - **Mac** — Open Terminal in that folder and run `pwsh -File ./Start-Exercise.ps1`.

   The launcher prints the path to your new practice folder. If it says **Copy the path above**, copy that line yourself. Otherwise the path is already on your clipboard.
2. In the **GitHub Copilot desktop app**, click **New**. Under the message box, click the repository selector (it may say **Chat**). Choose **Add local folder or repository**. On Windows, paste the path and click **Select Folder**. On Mac, press **Command+Shift+G** in the folder picker, paste the path, press **Return** and confirm the folder.
3. Choose **This computer** and **Copilot Fusion · Standard**. In the message box, send this prompt. If Copilot asks whether you trust the practice folder, approve it.

   ```text
   Open the monthly-spending canvas. I will start the workflow from its dashboard.
   ```

4. Look for **Monthly spending update** on the right. You should see **Travel**, **Training** and a **Run monthly update** button.

## 2. Run the workflow

Click **Run monthly update** once. This starts a Dynamic workflow. One agent reads the Travel note while another reads the Training note. Watch the two cards. Each agent writes its own finding. When both have finished, you should see **Workflow paused** and a question below the two cards.

Already at **Workflow paused**? Continue below.

## 3. Choose the follow-up

1. On the **Travel** card, click **View team note**. What explains the extra $4,000? Compare the note with the agent’s finding.
2. On the **Training** card, click **View team note**. Does the team explain why it spent $2,500 less?
3. Under **Which team do we need to follow up with?**, select the team whose reason is missing. Click **Resume** on the dashboard.

## 4. Read the update

Look for **Workflow complete** and **Manager update**. Check that the update mentions the two extra site visits, the lower training spend and the team you chose. The wording can vary.

**You’re finished when** you can show the completed update and point to the note that explains your choice. To see the two agent tasks and their phases in Copilot, open **Dynamic workflows** above the chat box and select **monthly-spending-update**.

**If you finish early:** If you are viewing the workflow phases, select the **Monthly spending** tab to return to the dashboard. Click **Run again** and pick the other team at the pause. Read the last sentence of the new report. Which choice would you explain to the manager, and why?

### If you get stuck

- **No dashboard?** Check the folder name under the chat. It should start with `monthly-spending-`. Use a local session in that folder and repeat the prompt from step 1.
- **Resume is grey?** Select a team under the question. Use **Resume** on the dashboard so the workflow receives your choice.
- **Closed the dashboard?** Send the same open-canvas prompt in the same chat. It shows the latest run in that session.
- **Want to start fresh?** Click **Run again** after a completed or failed run. To reset the whole exercise, repeat the Windows or Mac launch step from the original Session 5 **exercise** folder.
