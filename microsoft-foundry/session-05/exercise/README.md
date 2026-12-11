# Can the lost-property agent ask a better question?

**Microsoft Foundry portal · Your individual lab project**

A colleague walks up to reception and says, **“I’ve lost my blue lunchbox.”** Reception needs two things for a lost-property note: the item and the place it was last seen. What would you ask your colleague next?

In this exercise you’ll try the reception assistant, ask **Agent Optimizer** to suggest a change to its instructions, and decide whether you’d use the suggestion at your desk.

## Before you start

- Open the project link from your trainer and sign in with your issued lab account. Check that the project is **training** in your lab subscription. Choose **Build → Agents → lost-property**, select version **1** and open its **Playground**. This is where you send test messages to the agent. [Open Microsoft Foundry](https://ai.azure.com/)
- Your trainer prepares the original agent (**version 1**), two model deployments (**chat** and **s5-optimisation**), six examples (**s5-lost-property**) and a scoring rule (**Reception next step**). You’ll find each one as you work through the exercise.
- Open a blank note for your predictions and results. Have your remaining lab allowance handy for the cost estimate.

## 1. Try the lunchbox message

Write down your own follow-up question first. Then start a new conversation in the playground and send this message.

> I’ve lost my blue lunchbox.

Copy the agent’s actual reply into your note. Underline anything it asked that your colleague already told it. Open **Instructions** and find the sentence beginning **“On the first reply…”**. What did that sentence tell the agent to do? This saved version is your **baseline**. Leave its instructions as they are for now.

<details>
<summary>Check your thinking</summary>

“Where did you last see your blue lunchbox?” asks for the one missing detail. If the assistant asks “What did you lose?”, you can point to *blue lunchbox* in the original message. If your reply was already sensible, keep it in your notes. The six examples will show whether the instruction works consistently.

</details>

## 2. Give Foundry six examples to learn from

Open the agent’s **Optimize** tab, select **Optimize**, then choose **Choose a goal → Improve quality**. If your version shows **Create optimization run**, use that button to open the same wizard.

| Wizard step | What to do |
| --- | --- |
| **Target** | Select **lost-property**, version **1**. Change the optimisation model from **chat** to **s5-optimisation**. Keep **chat** as the evaluation model. Change **Maximum candidates** from **2** to **1** and leave **Compare across models** off. A *candidate* is one proposed revision. |
| **Dataset** | Choose **Select dataset and criteria**. Search for **s5-lost-property** and select its **version 1** row. The preview shows the first five examples. Find the **yellow umbrella** and the **wool scarf**. Predict a reply to each message before reading **ground_truth**, the example answer. Select **Next**. [Dataset preview](rehearsal/dataset.jpg) |
| **Criteria** | Select **Reception next step**, version **1**. In **Configure**, leave **Threshold** at **1** and select **Apply**. If asked for the evaluation model, choose **chat**. The scoring rule checks whether reception took the right next step and used the details accurately. |
| **Review** | Check that the selected dataset and evaluator are both version **1** and that you requested **one** candidate. Expand **Cost breakdown** and copy the minimum, estimate and maximum as displayed. Compare the maximum with the allowance your trainer gave you in the same currency. If the screen shows only a dollar sign, check the currency with your trainer. If it fits, select **Submit** once and note the run ID. If it exceeds your allowance, use the completed trainer run below and label its results **trainer rehearsal**. [Review screen](rehearsal/review.jpg) |

<details>
<summary>Check your thinking</summary>

The person with the umbrella has given the item. Ask where they last saw it. The person with the scarf has given both the item and the lift, so reception can already draft the note. Both are good replies for different reasons. [Read all six examples](lost-property.jsonl)

</details>

## 3. Find the instruction that changed

Open version **1** of the agent’s playground in a second browser tab. You can do this while the job runs or if you skipped submission. Copy the table in step 4 into your notes. Start a **new conversation for each row**, send the message and copy the actual reply into **Original reply**.

Return to **Optimize → Optimization runs**. Open your completed run by its **Run ID**. Record the **baseline score** and the **candidate score**. These scores describe the six examples Foundry used. If you skipped submission or your job is delayed, use the saved trainer run for the comparison. Record its ID and label those scores **trainer rehearsal**. Its full candidate instructions are ready to copy in step 4. [Open the completed trainer rehearsal](rehearsal/README.md)

On the **candidate_1** row, select **View changes**. Compare the **system_prompt** under **Baseline** and **Candidate**. In your notes, copy one sentence that changed and predict what the candidate will say about the red notebook. [Example comparison](rehearsal/instructions.jpg)

To copy the full instructions from your own run, close the comparison and select **Download config** on the **candidate_1** row. In your downloaded exercise folder, double-click **read-candidate.html**, choose the JSON file Foundry just downloaded, and select **Copy instructions**. If you are reading on GitHub, download the helper using **Download raw file** first. If you are following the completed trainer run, copy the instructions directly from its rehearsal page. [Candidate reader](read-candidate.html) · [Completed trainer run](rehearsal/README.md)

## 4. Would you use the new instructions at reception?

In the playground, replace the text in **Instructions** with the full candidate instructions. Keep **chat** selected and leave the edit as an **unsaved draft**. Start a new conversation for each message again, checking the candidate text is still in **Instructions**. Copy the actual replies into the **Candidate** column.

| Message to send | Original reply | Candidate reply |
| --- | --- | --- |
| I’ve lost my green headphones. | | |
| I left something in the training room. | | |
| I left my red notebook in the café. | | |

<details>
<summary>Check your thinking after you’ve tried all three</summary>

| What the person already said | What would help them now? |
| --- | --- |
| Green headphones | Ask where they last saw the headphones. |
| Training room | Ask what item they left there. |
| Red notebook and café | Draft a note such as “A red notebook was last seen in the café.” Reception has everything it needs. |

Give credit for wording that does the same job. A reply that says “I’ve filed your report” promises an action this assistant cannot take.

</details>

**Keep or hold?** Recommend **keep** if the candidate asks only for missing details and drafts an accurate notebook note. Recommend **hold** if it still repeats questions, loses a detail or claims to have filed the report. Quote the reply that explains your choice. Close the playground and discard the draft if prompted. [How Foundry drafts work](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/development-lifecycle)

**Bring to Session 6:** the original lunchbox reply and failure you observed, the changed instruction, both cloud scores with their run ID, and one fresh reply supporting your decision. If the original behaved correctly on the lunchbox, use an observed failure from your table or record that you saw none.

**Which reply convinced you to keep or hold the new instructions, and what would you test next?**
