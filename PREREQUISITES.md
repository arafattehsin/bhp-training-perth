# Participant prerequisites

For Microsoft Foundry, follow the [laptop and Azure subscription setup guide](microsoft-foundry/setup/README.md). You can install the tools now and return to the sign-in and provisioning steps when your lab allocation arrives. If you are taking both tracks, use Node.js 22.x at version 22.12 or later for both.

## GitHub Copilot

Use the GitHub account your organisation has enabled for Copilot. Windows users can start below. Mac users can go straight to [Set up your Mac](#set-up-your-mac). If your organisation manages software through a company portal, use its approved installers.

### 1. Get the training files

Clone this repository, or choose **Code → Download ZIP** on GitHub and extract it. Open the folder containing this file in VS Code. If you download the materials before your trainer releases the exercises, run `git pull` in your clone or download a fresh ZIP once they are available. Each Copilot guide will be under **github-copilot → session-XX → exercise → README.md**.

### 2. Install the software

| Software | What to do on Windows |
| --- | --- |
| Windows PowerShell | Open **Start**, type **Windows PowerShell** and launch it. The course launchers use the Windows PowerShell included with Windows. |
| Git | Install **Git for Windows** and allow Git to be used from the command line. The launchers and the Copilot desktop app use it to work with local folders. [Git for Windows installer](https://git-scm.com/install/windows) |
| Node.js and npm | Choose a supported **LTS** Windows installer, version **22 or later**. Keep **npm** and **Add to PATH** selected. Node runs the local exercises and tests. npm installs the crew-bus browser package. [Node.js downloads](https://nodejs.org/en/download) |
| Microsoft Edge | Open **Microsoft Edge** from Start. If it is missing, install the Windows version. The crew-bus capture uses this installed browser. [Microsoft Edge download](https://www.microsoft.com/en-us/edge/download) |
| Visual Studio Code | Install VS Code for Windows with **Add to PATH** selected. The course uses the `code` command to open the correct practice folder. [VS Code for Windows](https://code.visualstudio.com/docs/setup/windows) |
| GitHub Copilot desktop app | Follow the Windows download link in GitHub’s quickstart, run the installer, open **GitHub Copilot**, and select **Sign in to GitHub**. Use your training account. You will use this app for Sessions 3, 5 and 6. [GitHub Copilot app installation and sign-in](https://docs.github.com/en/copilot/get-started/quickstart-copilot-app) |
| GitHub Copilot CLI | For the live hook in the Session 2 crew-bus exercise, install the Windows executable. In PowerShell, run `winget install --id GitHub.Copilot --exact`. Open a new PowerShell window, run `copilot`, type `/login` and complete the GitHub sign-in if prompted. If your account cannot use the CLI, the exercise includes a recorded hook result. [GitHub Copilot CLI quickstart](https://docs.github.com/en/copilot/get-started/cli-quickstart) |

After installing software, close and reopen PowerShell and VS Code so they pick up the new commands. Run these checks in **PowerShell**, one line at a time.

```powershell
git --version
node --version
npm.cmd --version
code.cmd --version
```

Each command should print a version. The first number after the `v` in the Node.js result must be **22 or higher**. If a command is missing in the new window, revisit that installer’s command-line or PATH option. For the live hook, also run `copilot.exe --version` before opening the crew-bus launcher. The launcher looks for that executable when it creates your VS Code terminal profile.

On Windows, compare your output with this example. The exact versions can differ. VS Code prints its version on the first line, followed by a commit ID and your CPU architecture.

![Windows PowerShell returning versions for Git, Node.js, npm and VS Code](docs/images/windows/copilot-tool-checks.png)

### Set up your Mac

1. If you downloaded a ZIP, double-click it in Finder to extract it. Keep the repository together, for example in Documents.
2. Install the tools for your exercises from the table below. Choose the installer for your Mac if offered a choice. **Apple menu → About This Mac** shows whether you have an Apple chip or an Intel processor.

| Software | What to do on Mac |
| --- | --- |
| Git | Run `git --version` in Terminal. If macOS offers to install the Command Line Tools, complete the install and run the check again. [Git for Mac](https://git-scm.com/downloads/mac) |
| Node.js and npm | Install a supported macOS LTS release of Node.js, version **22 or later**. The installer includes npm. [Node.js downloads](https://nodejs.org/en/download) |
| PowerShell 7 | The crew-bus, CSV, inspection-photo and monthly-spending exercises use PowerShell for setup. Install Microsoft's stable macOS package. Its command in Terminal is `pwsh`. Check Microsoft's list of supported macOS versions for your Mac. [PowerShell for macOS](https://learn.microsoft.com/en-us/powershell/scripting/install/install-powershell-on-macos) |
| Microsoft Edge | For Session 2, install **Microsoft Edge Stable** in **Applications**. The crew-bus capture opens this installed browser. [Microsoft Edge download](https://www.microsoft.com/en-us/edge/download) |
| Visual Studio Code | Put VS Code in **Applications** and open it. Press **Command+Shift+P**, type **Shell Command**, and choose the option that installs `code` in PATH. Open a new Terminal window afterwards. [VS Code on macOS](https://code.visualstudio.com/docs/setup/mac#_launch-vs-code-from-the-command-line) |
| GitHub Copilot desktop app | Sessions 3, 5 and 6 use the desktop app. Download the **Mac (Apple Silicon)** or **Mac (Intel)** build, open it and sign in with your training account. [GitHub Copilot app downloads](https://github.com/github/app#download) |
| GitHub Copilot CLI | For the **live hook** in Session 2, install the CLI separately. If you use Homebrew, run `brew install --cask copilot-cli`, or follow GitHub's other installation options. Run `copilot`, sign in if prompted and exit the CLI before launching the exercise. The guide also includes the recorded hook result. [Copilot CLI installation](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli) |

3. In a new **Terminal** window, run the checks for the tools you installed. Each prints a version. For the live hook, also run `copilot --version`.

```sh
git --version
node --version
npm --version
code --version
pwsh --version
```

4. When a guide says to **open Terminal in a folder**, select that folder in Finder, Control-click it and choose **New Terminal at Folder** (it may be under **Services**). You can also open Terminal, type `cd` followed by a space, drag the folder into the window and press **Return**. To stop a running exercise server, press **Control+C**.

### 3. Sign in to Copilot in VS Code

1. Open **VS Code**. Press **Ctrl+Shift+P** on Windows or **Command+Shift+P** on Mac, choose **GitHub Copilot: Sign in** and complete the browser sign-in with your training account. If VS Code offers **Use AI Features** or **Set up Copilot**, select it first. [Set up GitHub Copilot in VS Code](https://code.visualstudio.com/docs/setup/copilot)
   On Windows, you can also open **Chat** with **Ctrl+Alt+I**. If the sign-in prompt appears above the message box, choose **Sign In** and use your training GitHub account.

   ![VS Code Chat on Windows with the Sign In button above the message box](docs/images/windows/copilot-sign-in.png)

2. Open **Chat** and start a **New Chat**. Check that you can select the **Copilot** session target and **Agent**. Open the model picker and check for **Copilot Fusion** or your organisation’s approved model.
3. Open the **GitHub Copilot desktop app** separately. Confirm that you are signed in there too. Look for **Projects**, **Automations** and the option to add a local folder under **New**. On a managed account, your training contact can confirm access if a feature is missing.

### 4. Check what your exercise uses

| Exercise | What to have ready |
| --- | --- |
| 1 · Maintenance queue handover | VS Code with Copilot Chat, Node.js and a browser that can open a private window. The server and tests run directly with Node. |
| 2 · Crew bus boarding pass | VS Code, Git, Node.js, npm and Edge. The launcher runs `npm.cmd ci` on Windows or `npm ci` on Mac in a new practice folder and installs the locked `playwright-core` package. The capture uses Edge already on your computer. Your network needs access to the npm registry used by the lockfile (`registry.npmjs.org`). Use the signed-in Copilot CLI for the live hook. |
| 2 · Alternate CSV handover | PowerShell, Git, VS Code with Copilot Chat, Node.js and Edge. Check you can download a file in Edge and find it in **Downloads** (**Ctrl+J** on Windows, **Command+Option+L** on Mac). The exercise supplies its checker. |
| 3 · Inspection tablet handover | In the Copilot desktop app, check that **Projects** is available. You’ll add the supplied **pilot-files** folder to a Project’s **Library**. |
| 4 · Inspection photo upload | VS Code with local Copilot Chat, Node.js and a browser. The practice folder defines two remote Model Context Protocol (MCP) connections. GitHub asks you to sign in to read the workshop issue. Microsoft Learn supplies the upload documentation. If a connection is blocked, the guide identifies the supplied source you can use. The upload itself runs on your laptop. [Workshop issue](https://github.com/arafattehsin/inspection-photo-workshop/issues/1) |
| 5 · Monthly spending update | Git and the Copilot desktop app with **This computer**, local canvas extensions and **Dynamic workflows** available. The launcher creates a local repository with the spending dashboard, workflow and team notes. [GitHub’s Dynamic workflows guide](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/dynamic-workflows) |
| 6 · ARB agenda | VS Code to edit the decision register and the Copilot desktop app with local **Automations**. If your account cannot create an automation, the guide explains how to practise the same two runs in a local chat. [GitHub’s desktop automations guide](https://docs.github.com/en/copilot/how-tos/github-copilot-app/using-automations) |

The crew-bus launcher handles the only exercise-level npm install. For the other exercises, start with the files supplied in the session folder.
