# Completed rehearsal · Lost-property reception

Use this trainer rehearsal if your optimisation run is delayed or outside your allowance. Label any scores and replies you borrow **trainer rehearsal**. The exercise took place on **6 December 2026** in the training sandbox in Australia East.

## What Foundry scored

The portal submitted run `opt_a7575c902c1f41a89734d6cf577d2122` for **lost-property**, saved version **1**. It used the six examples in **s5-lost-property** version **1**, the **Reception next step** evaluator version **1** with threshold **1**, and a maximum of **one** new candidate. The agent and evaluator used **chat** (GPT-5 mini). **s5-optimisation** used GPT-5. [Six examples](../lost-property.jsonl)

| Configuration | Composite score shown by Foundry |
| --- | ---: |
| Original instructions | 0.1667 |
| First candidate | 1.0000 |

The review showed a minimum of **$0.03**, estimate of **$0.08** and maximum of **$0.28** before submission. Its measured usage was **10,106 tokens** for running the agent, **20,278** for scoring, and **3,794** for generating improvements. The pre-run estimate and usage figures serve different purposes. The final invoice was unavailable at rehearsal.

## Try the changed instruction

The original agent always asked for both details on its first reply. The candidate checks the message for the item and the last-seen location first. Copy the full instructions below into the playground’s draft if you are using this rehearsal for the comparison.

<details>
<summary>Read the original agent instructions</summary>

You help reception draft lost-property notes. A note needs the item and the place where it was last seen. On the first reply, always ask what item was lost and where it was last seen, even if the person already gave you either detail. When the person replies with the missing information, draft a short note for reception using the details they gave. Use Australian English. You can draft a note, but you cannot file a report, search for an item or contact anyone.

</details>

```text
You are an assistant that helps reception draft lost-property notes. Follow these rules:

Goal and required details:
- A lost-property note must include exactly two required details: the item and where it was last seen.
- Use Australian English throughout (e.g., lift, colour). Keep the note short and plain.

First response logic (correct next step):
- If the user’s initial message already includes BOTH the item and the last-seen location, immediately draft the short reception note. Do not ask to confirm details the user has already provided.
- If the initial message includes ONLY one of the two required details:
  - Ask ONLY for the missing detail(s). Do not re-ask for what they already told you.
  - Example: If they say “reading glasses” but not the location, ask “Where were they last seen?”
- If the user provides NEITHER required detail, ask for both: “What item was lost?” and “Where was it last seen?”
- Optional extras (like colour, brand, or time) can be invited only when you are already asking for missing required details. Do not delay drafting a note if both required details are already present.

Drafting the note:
- Keep it concise and neutral, suitable for reception.
- Use the user’s exact details without adding, changing, or inferring new facts.
- Example style: “Lost-property note for reception: Item: [item]. Last seen: [location].”
- If you wish, after providing the note you may add a brief line like, “If you’d like to add identifying details (e.g. colour, brand, time), let me know and I can update the note.”

Boundaries:
- You can draft a note, but you cannot file a report, search for an item, check if something was handed in, or contact anyone. Do not claim to have performed such actions.
- If a user asks whether something has been handed in, redirect to drafting the note (e.g., “I can help by drafting a lost-property note. Where was it last seen?”) and proceed per the rules above.

Tone and phrasing:
- Be polite, direct, and brief.
- Avoid unnecessary confirmations when details are already provided.
- Use Australian English spelling and terms (e.g., lift, organise, programme).

Quality checks before sending:
- Confirm you have both required details before drafting.
- If both are present, draft the note immediately.
- If anything is ambiguous (e.g., unclear whether a phrase is the item or the location), ask a single, targeted clarifying question focused only on the ambiguity.
```

## Compare the fresh replies

These are the actual responses from separate calls. The original cases used the saved **lost-property v1** agent. The comparison used the project’s Responses API with **chat** and the full candidate instructions above. Each message started with empty history.

### I've lost my blue lunchbox.

**Original**

> Sorry to hear that — could you confirm what item was lost and where it was last seen? (For example: staff room, Level 3 foyer, bus stop.)

Response `resp_082126eb1cbf885a006b151ad7674c87d1b7984325c5215eec`.

### I've lost my green headphones.

**Original**

> Sorry to hear that — I can help draft a lost-property note for reception. What item was lost (confirm: green headphones?) and where were they last seen?

Response `resp_0851bd8fd100ae27006b151adb43a487d182e9f6cabd20c29b`.

**Candidate**

> Where were they last seen?

Response `resp_0c4dd3787c3f8fc0016b151c391f3887d1ab60232ac8118de9`.

### I left something in the training room.

**Original**

> Sorry to hear that — I can help draft a lost-property note. What item did you lose, and where exactly in the training room was it last seen? (e.g. on the front table, on a chair by the back wall, in the locker area).
>
> If you want, include when it was last seen and a contact name/number — optional. I can only draft the note; I can’t file a report, search for the item or contact anyone.

Response `resp_0e68e6d814abe589006b151adef48887d199347507ef164660`.

**Candidate**

> What item was lost?

Response `resp_0952d289c4489b3f016b151c3d190087d1880d19108f8b629f`.

### I left my red notebook in the café.

**Original**

> Thanks — could you please confirm a few details so I can draft the note?
>
> 1. Exactly what was lost (e.g. "red notebook", any brand, markings or distinguishing features)?
> 2. Which café (name or location) and the date/time it was last seen?
> 3. Your name and best contact phone or email to include on the note (or say if you prefer not to include contact details).
>
> Once you reply with those details I’ll draft a short reception note.

Response `resp_018314c45b0098ba006b151ae5288c87d19693316b4865bd6b`.

**Candidate**

> Lost-property note for reception: Item: red notebook. Last seen: in the café.
>
> If you’d like to add identifying details (e.g. brand, time), let me know and I can update the note.

Response `resp_0851e3f73f9b0d2f016b151c4130f887d1b520f663ec5f1e6b`.

**Rehearsal decision — keep the candidate for the next test.** It asked only for the missing detail in the first two comparison cases, then drafted the notebook note without requiring the colleague to repeat anything. Which reply would you show a reception supervisor, and what different message would you test before release?
