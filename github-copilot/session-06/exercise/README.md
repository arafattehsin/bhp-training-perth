# Exercise - Prepare the ARB agenda

## Business problem

The Architecture Review Board (ARB) meets on Monday to settle design questions for a field inspection app. The team keeps a register of the questions, the person responsible for each one and any decisions the board has already made. The board needs an agenda showing who should speak and the choice they need to make.

Prepare a weekly agenda from the register. Then record one decision as approved and run the same job again. A board member reading the new agenda should see only the question that still needs a decision.

## 1. Open your practice folder

For first-time setup, follow the [participant prerequisites](../../../PREREQUISITES.md).

1. In File Explorer on Windows or Finder on Mac, copy the supplied [arb-practice](arb-practice/) folder to your Documents folder. In VS Code, choose **File → Open File** and open `design-decisions.md` from the copy in Documents. Which two decisions still need the board?
2. In the **GitHub Copilot desktop app**, click **New**. Under the message box, open the repository selector (it may say **Chat** or show your last folder). Choose **Add local folder or repository**, select the **arb-practice** folder you just copied, and confirm with **Select Folder** or **Open**.
3. Look for **arb-practice** under the message box. This makes the folder available in the automation form. You can go straight to **Automations** in the sidebar.

## 2. Give Copilot its weekly job

1. In **Automations**, click **New automation** (called **Create automation** in some versions), then **Create manually**. Enter **Prepare the ARB agenda** as the name. If you see a previous run when you open Automations, click **Personal** above it to find **New automation**.
2. Set **Trigger** to **Weekly**, **Day of week** to **Monday**, and **Time of day** to **9:00 AM**. Leave **Run in the cloud** switched off.
3. Paste this into the **Prompt** field (labelled **Instructions for each run** in some versions). In VS Code, right-click the open **design-decisions.md** tab and choose **Copy Path**. Replace `[full path to design-decisions.md]` with the copied path. This tells the automation exactly which local file it may read.

   ```text
   Read the local decision register at "[full path to design-decisions.md]".
   Your final message is the agenda that the Architecture Review Board will read.
   For each entry whose status is 'Awaiting ARB', print one bullet in this format:
   Full name of owner — Should we [first option] or [second option]?
   Use the actual names and options from the file. Output the bullets themselves.
   Skip approved entries, recommendations and summaries of your work.
   If nothing is awaiting ARB, reply 'No decisions awaiting ARB.'
   ```

4. Under the prompt, select **Copilot Fusion · Standard** and choose your copy of **arb-practice** from the repository picker. If several copies appear, use the parent folder shown in the picker to match the register you opened in VS Code. Open the arrow beside **Create** and choose **Create and run**. This tests the job immediately.

## 3. Check the first agenda

Open **Prepare the ARB agenda** under **Runs**. Read the questions in the run conversation. Copilot may add a short completion message below them. Check the owners and options against the register. The wording can vary.

| Owner | Question the board should see |
| --- | --- |
| Priya Shah | Should the app save inspections on the device and sync later, or require a connection before crews can submit? |
| Alex Chen | Should photos be stored with the inspection records or kept in separate file storage and linked to each inspection? |

Morgan Lee’s staff sign-in decision was already approved. It should be absent from the agenda.

## 4. Record the board’s decision and run it again

1. In VS Code, find **Offline inspections** in your practice copy. Change its status from `Awaiting ARB` to `Approved`. Replace its `Pending.` outcome with `The board approved saving inspections on the device and syncing them later.` Save the file.
2. Return to the same automation in Copilot and click **Run automation** (the play button). Open the new run. **Only Alex Chen’s photo-storage question should remain.**
3. In the run view, open **More automation actions (…) → Disable** to pause the Monday schedule. The automation details should now say **Disabled**.

**You’re finished when** you can point to the register edit that took Priya’s question off the agenda.

### If you get stuck

- **Folder missing from the automation picker?** Open it once using **New → Add local folder or repository** as in step 1. Select the copy you’re editing in VS Code.
- **Only see a completion message?** Open the run and look just above that message for the agenda bullets. If the questions are missing, check that the saved prompt includes the bullet format from step 2, then run it again.
- **Both questions appeared again?** In the latest run, check the path Copilot read. Open that file, check the status under **Offline inspections**, save it, and run the automation again.
- **Copilot says it couldn’t read the register?** Open **Edit** on your automation. Check that the prompt contains the full path to your own copy, including `design-decisions.md`. Copy it again from the file tab if needed, save the automation, and run it again.
- **Local Automations unavailable on your account?** Use **New** in the desktop app, select your practice folder on **This computer**, and send the same prompt, including your file path, in Chat. Make the register edit and send the prompt again. This is manual prompt practice.
- **Want to start again?** Replace the edited register in your practice folder with a fresh copy of the supplied file.

[GitHub guide to desktop automations](https://docs.github.com/en/copilot/how-tos/github-copilot-app/using-automations)
