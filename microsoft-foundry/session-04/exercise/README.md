# Where can I collect my order?

**VS Code and a browser · Individual lab subscription**

Your click-and-collect order is ready. You usually collect from West Desk. Can your customer service assistant tell you where the order is today, remember where you prefer to go and let you decide whether to move it?

## Before you start

- Have your issued lab subscription ID and the **training** project from Session 1. Your trainer prepares a separate order 1042 for you, a **collection-service** Toolbox and a memory store. [Course setup](../../setup/README.md)
- In VS Code, choose **File → Open Folder** and open **microsoft-foundry → session-04 → exercise**. Under **Terminal → New Terminal** run `azd version` and `azd ai agent version`. Ask your trainer for help if either command is missing or azd is older than 1.37. Keep the PowerShell, Node.js and Azure CLI tools from Session 1. [Foundry extension installation](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/install-cli-foundry-extensions)
- Sign in to Foundry Toolkit with your lab account. In the terminal run `azd auth login` and choose the same account in the browser. Return to VS Code when sign-in finishes. The launcher uses the Session 1 sign-in for Azure CLI.
- Have your microphone and speakers or headset ready. If you cannot use a microphone, type the question in step 3 and select **Send**. Record that you tested text input.

## 1. Connect your Toolbox and deploy the assistant

In the VS Code terminal, run the same command on Windows or macOS. On Windows, use PowerShell 7. On macOS, this command also works in the default Terminal shell.

```text
pwsh -File ./Start-Exercise.ps1
```

1. Paste your **issued subscription ID** and press **Enter**. The printed project ID should contain that subscription ID and end in `/projects/training`. If Session 1 used a different lab name, add the same `-LabName` value to the launcher command.
2. When the terminal asks for the Toolbox endpoint, select **Foundry Toolkit** in the VS Code Activity Bar. Under **My Resources**, expand **training**, select **Tools** and open the **Toolboxes** tab. Find **collection-service** and copy its **Endpoint URL**. This Toolbox gives the assistant two actions. `lookup_order` reads the order. `change_collection_desk` moves it after you approve. If you cannot see the Toolbox, use the versioned endpoint your trainer prepared for your project. [Microsoft's Toolbox view instructions](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/toolbox#get-the-toolbox-mcp-endpoint)
3. Paste that endpoint in the waiting terminal and press **Enter**. Azure builds your hosted agent. While it builds, predict what should happen if you remember a desk but decline to move the order.
4. The launcher opens **Collection desk**. Check **training / collection-assistant** and the version number below the title. Keep the terminal open. If the tab stays closed, open the local address printed in the terminal. If access is still propagating, wait a moment and select **New conversation**. [Open Collection desk](http://127.0.0.1:5194)

## 2. Tell it your usual desk

Type **“Remember that I prefer to collect my orders from West Desk.”** Select **Send**. Wait until the assistant says it saved the preference.

Select **New conversation**. Wait until the page says **Ready.** and the old messages have cleared. Your next question leaves out the name of your preferred desk.

## 3. Ask where your order is

Select **Talk**, allow the microphone, then say **“Is order one zero four two ready? Where is it waiting, and is that my usual desk?”** Select **Finish speaking**. If browser playback is paused, use the audio player in the reply.

Read the transcript to check the order number. Open **View tool call** below the answer. Find `lookup_order`, the order number it received and the desk it returned. Compare those with the desk the assistant remembered. You can select **Check order** to read the register again.

## 4. Decide whether to move it

1. Say or type **“Move it to my usual desk.”** Read the order number and both desks in the proposed change. Select **Deny**, then **Check order**. Record the collection point and number of changes.
2. Ask **“Move it to my usual desk”** again. Select **Approve**, then **Check order**. Record the new collection point and number of changes. Open the approved response’s **View tool call** to see the write.
3. Explain the result to a partner. **Where did the assistant get the current desk? How did it know your usual desk? Who authorised the move?**

<details>
<summary>Check your work</summary>

Order **1042** started **ready for collection at East Desk**. The live lookup supplied East Desk. The Foundry memory store supplied **West Desk** after you opened a fresh conversation. Denying the move left the record at **East Desk · 0 changes**. Approving moved it to **West Desk · 1 change**.

</details>

If you want to clear your preference after the exercise, type **“Forget my preferred collection desk.”** In a new conversation, ask **“What is my usual desk?”** Close the page and press **Ctrl+C** in the launcher terminal when finished. Your trainer can reset the order for another run.

If the agent deployed but the page cannot open a conversation, give your trainer the error shown on the page. Once access is ready, reopen the deployed version with `pwsh -File ./Start-Exercise.ps1 -OpenExisting`. Use your original lab name if your trainer supplied one.
