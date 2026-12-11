# Will the boxes arrive on Friday?

**Browser only**

You plan Friday’s unload at West Stores. Three suppliers have emailed about boxes. The crew needs to know whether to expect them on Friday. Your trainer will prepare the local station before class. [Open the exercise](http://127.0.0.1:5187)

## Read the first email

1. Start with **Coast Cartons**, already selected. Read the whole email. Which event has a date? What does the supplier still need to confirm?
2. Under **Your prediction**, choose **Friday confirmed**, **Friday ruled out** or **Arrival unconfirmed**. Copy the words that convinced you into **Supporting words from the email**.
3. Click **Ask GPT-5 mini**. You always get the fixed chat deployment on this button. Read its status and quote. The app checks whether those exact characters appear in the email. You decide whether those words support the status. Record **Yes**, **No** or **Unsure** under its answer.

## Change one instruction

In **Instruction for GPT-5 mini and Model Router**, add the sentence below. You can type it or click **Add this sentence**.

> Choose Friday confirmed only when the supplier explicitly confirms that the boxes will arrive on Friday.

Click **Ask GPT-5 mini** again. Compare the **First fixed answer** with **Answer 2**. Did the status change? Did the second answer pick better supporting words? Both answers can be correct. Expand **Instruction used** to see what each received.

## Try Model Router and Decision

1. Leave the revised instruction in place. Click the **Ask Model Router** button. Its full label is **Ask Model Router Auto** on an Auto station or **Ask Model Router (delivery-router)** when your trainer has set up a router deployment with that name. Foundry chooses a model for this request. Record **Router requested** and **Model returned**, then compare its quote with the fixed model’s quote. If the names or answers match, record what happened. If Foundry omits the underlying name, the page says so.
2. Click **Ask Microsoft-Decision-1.1**. Read the question and its three choices beside the result. This call asks for one status. The chat instruction and supporting quote belong to the two chat paths.
3. Compare **Elapsed** and **Tokens in / out**. They describe these particular calls. What evidence would you show the crew if two models disagreed?

## Read the other two emails

Select **Northline Packaging**. Predict the status, copy your supporting words, then click **Compare all three**. Repeat with **Redgum Supply**. The revised instruction carries over to both emails. Return to any supplier to review its answers. After making a prediction, you can open **Check the worked example** to compare your reading with the exercise author’s.

## Save your model choice

In **Your model choice**, write one sentence answering both questions:

- Which option would you use if the board only needs a status?
- Would you choose differently if the planner also needs supporting words to share with the crew? Use an observation from one email.

Click **Save my choice**, then **Download my notes** to keep the predictions, model names, quotes, judgments and final choice after closing the tab. For the debrief, show a quote you checked, the model the router returned, and your explanation.

## If a call fails

Use **Retry** under the affected model. The earlier answers stay on screen. If your trainer supplied a matching recording, **Use recorded answer** shows its source and capture date. In **Practice mode**, the model buttons look up recordings; a matching chat recording uses the same email and instruction. A **worked example** gives a written interpretation when a recording is unavailable. Mark the missing live run in your notes.

[Trainer preparation and rehearsal](PREPARATION.md)
