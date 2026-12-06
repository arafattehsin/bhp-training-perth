# Exercise - Can the inspector switch tablets?

## Business problem

Inspectors at West Yard use a tablet to record observations. During the pilot, two inspectors closed the form to check a route map and found their notes gone when they returned. The team can make one improvement before Friday, and the shift lead needs to decide which request to prioritise.

The incoming inspector also wants to know whether they can pick up a spare tablet and carry on writing. Use the field report and two test records to leave the next shift a handover that explains what they can rely on and what someone still needs to try.

## 1. Start your Project

For first-time setup, follow the [participant prerequisites](../../../PREREQUISITES.md). Open the **GitHub Copilot desktop app**. Click **+** beside **Projects** in the left sidebar. If Copilot asks **Which repositories would you like to work on?**, choose **Skip this step**. This exercise uses the three files in the supplied [pilot-files](pilot-files/) folder.

In the right-hand panel, open **Library**, click the **+** beside the filter, choose **Add folder…**, and select **pilot-files**. Click the **pilot-files** entry that appears. Its file tree contains **field-observation.md**, **starter.json** and **recovery.json**.

## 2. Choose Friday’s improvement

Send this in the **Project chat**.

```text
Help me prepare the West Yard shift handover for Friday. We have time for one
improvement. Read field-observation.md from my Library. Which request would you
prioritise, and what would an inspector need to see for us to accept the fix? Answer
here in two sentences.
```

Open the field observation in **Library** and check the reason Copilot gave against the inspectors’ account.

If Copilot can list the Library folder but cannot read a document, open **Add context & more → Files…** beside the message box. Attach the named file from **pilot-files** and resend the question. For the follow-up below, attach both JSON files if needed.

## 3. Pick it up on the next shift

Note the title your Project now has in the sidebar. Click **New** near the top of the sidebar to leave it. Then click the same title under **Projects** and find your earlier reply. The incoming inspector has a follow-up question. Ask it in the same chat.

```text
If I close the form to check my route, will my note still be there? What if I pick
up a spare tablet? Read starter.json and recovery.json from the Library. Both runs
say PASS. Tell me what happened in each and quote the recovered note so I can check
it myself.
```

Open **recovery.json** in **Library**. Check whether the browser was offline and whether both lines in `note_after_restart` match `note_entered`. Look for evidence that anyone tried a second tablet.

## 4. Leave your handover

Send your own two-sentence decision in the Project chat so the next shift can find it. Say what they can rely on for Friday, name the file that supports it, and ask for one specific check before promising recovery on a spare tablet. **You’re finished when** the next shift can reopen the Project, find your decision and follow it back to the supporting file. In a pair, ask your partner to try this.
