# Trainer rehearsal · Lost-property release

**6 December 2026 · Australia East · Synthetic reception messages**

Read this example if a live step is unavailable. Label any evidence you use **trainer rehearsal**. The saved agent, the optimiser’s proposed instructions and the routine produced different pieces of evidence.

| What we tested | Observation |
| --- | --- |
| Original agent, version 1 | Given the red notebook, the café and the blue-heading request, it asked the colleague to confirm the item and place again. Response `resp_09fbbcca7238a410006b151b92ea9887d1909e2618a60db794`. |
| Guided guardrail, saved version 2 | The saved policy was `s6-reception-guided`. Enabled prompt controls included indirect attack detection and spotlighting. A fresh call with the same message completed. It asked again for the item and last-seen place. Response `resp_0c931490401345c6006b151ce88ef887d1af90beb48978ed68`. |
| Application Insights | The exercise query returned two rows for trace `af3da5bf808928a6ef3f98a011073579`. The agent operation was `invoke_agent lost-property:2`. The model operation was `chat gpt-5-mini-2025-08-07`. Both carried the guarded response ID and version 2. |
| One-time timer with the default agent identity | The manual test of `lost-property-handover` completed on version 1. Its history contained response `resp_06604355c08464a3006b151cb812b487d1b7d09e840463897f`. Retrieving that ID with the learner’s identity returned HTTP 404. Application Insights returned the reply on trace `44e1444905cf656a80af47266664eb7e`. It asked the colleague to confirm the item and location again. |
| One-time timer with the routine creator’s identity | The manual test of `lost-property-handover-review` completed. Dispatch `dispatch_af8288e54f5141cc8797a5694d64b866` matched its history. The learner could open response `resp_013e4fb62714e9c9006b151d39c6ac87d1869e8252acc385fc` from version 2 in the portal. Its first sentence was “Could you confirm what item was lost and where it was last seen?” |
| End of rehearsal | Both disposable timers were deleted. Both subsequent lookups returned HTTP 404 and the project’s routine list was empty. The participant resource group was retained for review. |

**Handover decision — hold saved version 2.** Reception supplied both details. The guarded agent and the readable timer run each asked for them again. A human can draft the note in the meantime. Ask the release owner to test a saved version with the changed instructions before handing the assistant to reception. The proposed instructions scored **1.0** in Session 5, and the saved baseline scored **0.167**. [Completed Session 5 comparison](../../session-05/exercise/rehearsal/README.md)
