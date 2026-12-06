# Find a meeting room and read a parcel card

**Browser only**

A colleague needs a room for a presentation. Can you recommend one and show the organiser what you checked? Later, you’ll help reception read a parcel collection card. The two activities use different files and can be completed independently.

## Before you start

- Sign in with your issued lab account. Have the Search service name and Foundry resource name from your trainer handy. You’ll use the **training** project in Microsoft Foundry and the **Parcel collection** project in Content Understanding Studio.
- You’ll upload two PDFs. If you have the exercise folder on your laptop, open **files** to find them. If you’re reading on GitHub, open each link and select **Download raw file**. [Meeting room guide](files/meeting-room-guide.pdf) · [AV guide](files/av-guide.pdf)
- Open a place to take notes. You’ll keep one message for the organiser and two values from the parcel card.

## Part 1 · Which room works for 12 people?

You have 12 people coming on Tuesday 8 December at 10 am. They need a presentation screen. The facilities team keeps the room capacities in one guide and the screen details in another.

### Give the assistant the two guides

1. Open **Microsoft Foundry**. Use the project selector to choose **training** in your lab subscription. If you see **New Foundry**, turn it on. Select **Build → Knowledge** and choose the existing Search service your trainer named. If the **Connect** prompt appears, change **Auth Type** from **API Key** to **Project Managed Identity**, then select **Connect**. [Open Microsoft Foundry](https://ai.azure.com/)
2. On **Knowledge bases**, select **Create a knowledge base**. Replace the suggested name with `meeting-rooms`. A knowledge base gives the assistant material it can search.
3. Under **Knowledge sources**, select **Upload files**. Choose **meeting-room-guide.pdf** and **av-guide.pdf** together. In **Create a knowledge source**, replace the suggested name with `room-guides`, choose **room-embedding** for the embedding model and expand **Advanced settings**. Check that **Content extraction mode** says **Minimal**, then select **Create**.
4. Back on the knowledge base, expand **Improve retrieval**. Choose the deployment **chat** under **Chat completions model** and leave **Retrieval reasoning effort** at **Minimal**. Select **Save knowledge base**. Open **room-guides** from the saved base to check that both files say **Ready**. You can work on Part 2 while you wait.
5. Go to **Build → Agents → room-assistant**. In the **Knowledge** section, select **Add → Connect to Foundry IQ**. Choose the trainer’s Search connection and the **meeting-rooms** knowledge base, then select **Connect**. Select **Save** at the top and wait for the version number to change. On the **Chat** tab, select **New chat**.

### Ask three questions

Send these one at a time. If a reply stays blank for several minutes, select **Stop → New chat** and resend just that question. For each room fact, open its numbered citation and read the line for that room. If the citation shows a Search address or filename, open the matching PDF under **Before you start** and find the line yourself. If a room fact has no source, ask “Which guide and line support that?”

| Send this question | What to check |
| --- | --- |
| **How many people does Banksia seat?** | Find Banksia’s line in the room guide. Does the number match the answer? |
| **Which room can seat 12 people and has a presentation screen?** | Find one line about capacity and another about the screen. Do both lines name the same room? Copy each line and its filename into your notes. |
| **Is Banksia free at 10 am on Tuesday 8 December?** | Look for a booking for that time. If the assistant says the room is free or busy, ask which record shows that. What would you check before confirming the meeting? |

Write the organiser a one-sentence recommendation above your two quotes. Say which room works, why it works, and what still needs checking.

## Part 2 · When must I collect my parcel?

Reception wants to tell a colleague where to collect a parcel and the last day to pick it up. Open the card and jot down the place and deadline you would give them. [View the parcel card](files/parcel-collection-card.png)

1. Open **Content Understanding Studio** in a second tab. Use the same lab account, select your lab Foundry resource and open the prepared **Parcel collection** project. Select **parcel-collection-card.png** from its samples. [Open Content Understanding Studio](https://contentunderstanding.ai.azure.com/)
2. Open **Schema**. The existing **CollectionPoint** field reads the place beside *Collect from*. Leave it in place. Select **Add new field**, type `CollectBy` in the empty name box, then click **Enter field description** on the same row and paste the description below. Keep **String** for the value type and **Generate** for the method.

   | Name | Type | Description to paste |
   | --- | --- | --- |
   | `CollectBy` | String | Copy the date printed beside ‘Collect by’. |

3. Select **Save fields**. With **parcel-collection-card.png** selected on the left, open **Test** and select **Run analysis**. When it finishes, read **CollectionPoint** and **CollectBy** on the **Fields** tab. If Studio says a newly created model deployment does not exist, show the message to your trainer. Once they confirm the named deployment is ready, select **Close** and retry **Run analysis**.
4. Compare both values with your prediction and the printed labels. Write down the collection point and deadline you can confirm. If the returned date belongs to *Attempted delivery*, record the mismatch and use the *Collect by* line for your answer.

## Check your work

Open each answer after you’ve tried the activity.

<details>
<summary>Which room can I recommend?</summary>

“Banksia seats 12 and has a presentation screen, so I’ll check the booking calendar before confirming Tuesday at 10 am.”

- **meeting-room-guide.pdf** says “Banksia seats 12 people.”
- **av-guide.pdf** says “Banksia has a presentation screen.”

Wattle seats 16 but has no presentation screen. Acacia has a screen and seats six. Neither guide lists individual bookings.

</details>

<details>
<summary>What should I tell the parcel recipient?</summary>

“Collect the parcel from West Reception by 11 December.” The card also says **7 December** beside **Attempted delivery**. That is when the courier visited.

</details>
